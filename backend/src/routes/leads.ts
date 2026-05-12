import express, { Router, Request, Response } from 'express';
import { getAsync, allAsync, runAsync } from '../db';

const router = Router();

// Get all leads with optional status filter and search
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, search } = req.query;
    let sql = `
      SELECT 
        l.*,
        (SELECT note FROM discussions WHERE leadId = l.id ORDER BY createdAt DESC LIMIT 1) as lastNote,
        (SELECT createdAt FROM discussions WHERE leadId = l.id ORDER BY createdAt DESC LIMIT 1) as lastDiscussionTime
      FROM leads l
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status) {
      sql += ' AND l.status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (l.name LIKE ? OR l.company LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY l.followUpDate IS NOT NULL DESC, l.followUpDate ASC, l.updatedAt DESC';

    const leads = await allAsync(sql, params);
    res.json(leads);
  } catch (error: any) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads', message: error.message });
  }
});

// Get single lead
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const lead = await getAsync('SELECT * FROM leads WHERE id = ?', [id]);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(lead);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch lead', message: error.message });
  }
});

// Create new lead
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, company, phone, status = 'New' } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required' });
    }

    const result = await runAsync(
      `INSERT INTO leads (name, company, phone, status) VALUES (?, ?, ?, ?)`,
      [name.trim(), company?.trim() || null, phone?.trim() || null, status]
    );

    const lead = await getAsync('SELECT * FROM leads WHERE id = ?', [result.id]);
    res.status(201).json(lead);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create lead', message: error.message });
  }
});

// Update lead
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, company, phone, status, followUpDate } = req.body;

    const lead = await getAsync('SELECT * FROM leads WHERE id = ?', [id]);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }
    if (company !== undefined) {
      updates.push('company = ?');
      params.push(company);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      params.push(phone);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }
    if (followUpDate !== undefined) {
      updates.push('followUpDate = ?');
      params.push(followUpDate);
    }

    if (updates.length === 0) {
      return res.json(lead);
    }

    updates.push('updatedAt = CURRENT_TIMESTAMP');
    params.push(id);

    await runAsync(
      `UPDATE leads SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const updatedLead = await getAsync('SELECT * FROM leads WHERE id = ?', [id]);
    res.json(updatedLead);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update lead', message: error.message });
  }
});

// Delete lead
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const lead = await getAsync('SELECT * FROM leads WHERE id = ?', [id]);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    await runAsync('DELETE FROM leads WHERE id = ?', [id]);
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete lead', message: error.message });
  }
});

export default router;
