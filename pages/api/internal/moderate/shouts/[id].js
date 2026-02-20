import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await verifyAdminAuth(req, res, 'delete_content');
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { id } = req.query;

    const shout = await db.shout.findUnique({
      where: { id },
      select: { id: true, userId: true, content: true },
    });

    if (!shout) {
      return res.status(404).json({ error: 'Shout not found' });
    }

    await db.shout.delete({ where: { id } });

    await logModerationAction(auth.session.user.id, 'delete_shout', 'shout', id, {
      userId: shout.userId,
      contentPreview: shout.content?.substring(0, 100),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete shout error:', error);
    return res.status(500).json({ error: 'Failed to delete shout' });
  }
}
