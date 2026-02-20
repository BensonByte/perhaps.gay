import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const auth = await verifyAdminAuth(req, res, 'view_notes');
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    try {
      const notes = await db.internalNote.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { name: true, handle: true },
          },
        },
      });

      return res.status(200).json(notes);
    } catch (error) {
      console.error('Failed to fetch notes:', error);
      return res.status(500).json({ error: 'Failed to fetch notes' });
    }
  }

  if (req.method === 'POST') {
    const auth = await verifyAdminAuth(req, res, 'create_notes');
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { userId, content } = req.body;
    if (!userId || !content?.trim()) {
      return res.status(400).json({ error: 'userId and content are required' });
    }

    try {
      const note = await db.internalNote.create({
        data: {
          authorId: auth.staffUser.id,
          userId,
          content: content.trim(),
        },
        include: {
          author: {
            select: { name: true, handle: true },
          },
        },
      });

      await logModerationAction(auth.staffUser.id, 'create_note', 'note', note.id, {
        userId,
        contentPreview: content.trim().substring(0, 100),
      });

      return res.status(201).json(note);
    } catch (error) {
      console.error('Failed to create note:', error);
      return res.status(500).json({ error: 'Failed to create note' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
