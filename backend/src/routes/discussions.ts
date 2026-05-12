import express, { Router, Request, Response } from 'express';
import { getAsync, allAsync, runAsync } from '../db';

const router = Router();

// Get discussions for a lead
router.get('/lead/:leadId', async (req: Request, res: Response) => {
  try {
    const { leadId } = req.params;
    const discussions = await allAsync(
      'SELECT * FROM discussions WHERE leadId = ? ORDER BY createdAt DESC',
      [leadId]
    );
    res.json(discussions);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch discussions', message: error.message });
  }
});

// Get single discussion
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const discussion = await getAsync('SELECT * FROM discussions WHERE id = ?', [id]);
    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }
    res.json(discussion);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch discussion', message: error.message });
  }
});

// Create new discussion
router.post('/', async (req: Request, res: Response) => {
  try {
    const { leadId, note, followUpDate } = req.body;

    if (!leadId || !note || note.trim() === '') {
      return res.status(400).json({ error: 'leadId and note are required' });
    }

    // Verify lead exists
    const lead = await getAsync('SELECT * FROM leads WHERE id = ?', [leadId]);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Create discussion
    const result = await runAsync(
      `INSERT INTO discussions (leadId, note, followUpDate) VALUES (?, ?, ?)`,
      [leadId, note.trim(), followUpDate || null]
    );

    // Update lead's followUpDate if provided
    if (followUpDate) {
      await runAsync(
        'UPDATE leads SET followUpDate = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
        [followUpDate, leadId]
      );
    }

    const discussion = await getAsync('SELECT * FROM discussions WHERE id = ?', [result.id]);
    res.status(201).json(discussion);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create discussion', message: error.message });
  }
});

// Update discussion
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { note, followUpDate } = req.body;

    const discussion = await getAsync('SELECT * FROM discussions WHERE id = ?', [id]);
    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (note !== undefined) {
      updates.push('note = ?');
      params.push(note);
    }
    if (followUpDate !== undefined) {
      updates.push('followUpDate = ?');
      params.push(followUpDate);
    }

    if (updates.length === 0) {
      return res.json(discussion);
    }

    params.push(id);
    await runAsync(
      `UPDATE discussions SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    // Update lead's followUpDate if discussion's followUpDate changed
    if (followUpDate !== undefined) {
      await runAsync(
        'UPDATE leads SET updateDat = CURRENT_TIMESTAMP WHERE id = ?',
        [discussion.leadId]
      );
    }

    const updatedDiscussion = await getAsync('SELECT * FROM discussions WHERE id = ?', [id]);
    res.json(updatedDiscussion);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update discussion', message: error.message });
  }
});

// Delete discussion
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const discussion = await getAsync('SELECT * FROM discussions WHERE id = ?', [id]);
    if (!discussion) {
      return res.status(404).json({ error: 'Discussion not found' });
    }

    await runAsync('DELETE FROM discussions WHERE id = ?', [id]);
    res.json({ success: true, message: 'Discussion deleted' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete discussion', message: error.message });
  }
});

export default router;
