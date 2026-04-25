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

    const link = await db.link.findUnique({
      where: { id },
      select: { id: true, userId: true, title: true, url: true },
    });

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    await db.link.delete({ where: { id } });

    await logModerationAction(auth.session.user.id, 'delete_link', 'link', id, {
      userId: link.userId,
      title: link.title,
      url: link.url,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete link error:', error);
    return res.status(500).json({ error: 'Failed to delete link' });
  }
}
