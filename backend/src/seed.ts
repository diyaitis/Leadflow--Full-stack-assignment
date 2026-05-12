import { initializeDatabase, runAsync, allAsync } from './db';

async function seed() {
  try {
    await initializeDatabase();
    console.log('Database initialized');

    // Clear existing data
    await runAsync('DELETE FROM discussions');
    await runAsync('DELETE FROM leads');

    // Sample leads data
    const leads = [
      {
        name: 'John Smith',
        company: 'Acme Corp',
        phone: '+1-555-0101',
        status: 'Qualified',
        followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        name: 'Sarah Johnson',
        company: 'TechStart Inc',
        phone: '+1-555-0102',
        status: 'Contacted',
        followUpDate: null,
      },
      {
        name: 'Michael Chen',
        company: 'Global Solutions',
        phone: '+1-555-0103',
        status: 'Proposal Sent',
        followUpDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // overdue
      },
      {
        name: 'Emily Davis',
        company: 'Innovation Labs',
        phone: '+1-555-0104',
        status: 'New',
        followUpDate: null,
      },
      {
        name: 'Robert Wilson',
        company: null,
        phone: '+1-555-0105',
        status: 'Won',
        followUpDate: null,
      },
      {
        name: 'Lisa Anderson',
        company: 'Future Ventures',
        phone: null,
        status: 'Lost',
        followUpDate: null,
      },
    ];

    const leadIds: number[] = [];

    // Insert leads
    for (const lead of leads) {
      const result = await runAsync(
        `INSERT INTO leads (name, company, phone, status, followUpDate) VALUES (?, ?, ?, ?, ?)`,
        [lead.name, lead.company, lead.phone, lead.status, lead.followUpDate]
      );
      leadIds.push(result.id);
    }

    console.log(`Created ${leads.length} leads`);

    // Sample discussions
    const discussions = [
      {
        leadId: leadIds[0],
        note: 'Initial contact call - very interested in our solution',
        followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        leadId: leadIds[0],
        note: 'Sent proposal for 3-year enterprise package',
        followUpDate: null,
      },
      {
        leadId: leadIds[1],
        note: 'Left voicemail, waiting for callback',
        followUpDate: null,
      },
      {
        leadId: leadIds[1],
        note: 'Email follow-up sent with product demo link',
        followUpDate: null,
      },
      {
        leadId: leadIds[2],
        note: 'Customer reviewed proposal, has minor concerns',
        followUpDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        leadId: leadIds[2],
        note: 'Address pricing concerns and prepare revised proposal',
        followUpDate: null,
      },
      {
        leadId: leadIds[3],
        note: 'LinkedIn research - potential fit for enterprise tier',
        followUpDate: null,
      },
      {
        leadId: leadIds[4],
        note: 'Contract signed! Onboarding scheduled for next week',
        followUpDate: null,
      },
      {
        leadId: leadIds[5],
        note: 'Not a good fit - competing solution already in place',
        followUpDate: null,
      },
    ];

    // Insert discussions
    for (const discussion of discussions) {
      await runAsync(
        `INSERT INTO discussions (leadId, note, followUpDate) VALUES (?, ?, ?)`,
        [discussion.leadId, discussion.note, discussion.followUpDate]
      );
    }

    console.log(`Created ${discussions.length} discussions`);
    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
