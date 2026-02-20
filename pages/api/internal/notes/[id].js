import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    res.setHeader('Allow', 'DELETE');
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  const auth = await verifyAdminAuth(req, res, 'create_notes');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  const { id } = req.query;

  try {
    const note = await db.internalNote.findUnique({ where: { id } });
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const isAuthor = note.authorId === auth.staffUser.id;
    const isAdmin = auth.staffRole === 'ADMIN';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ error: 'Only the author or an admin can delete this note' });
    }

    await db.internalNote.delete({ where: { id } });

    await logModerationAction(auth.staffUser.id, 'delete_note', 'note', id, {
      userId: note.userId,
      contentPreview: note.content.substring(0, 100),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Failed to delete note:', error);
    return res.status(500).json({ error: 'Failed to delete note' });
  }
}
