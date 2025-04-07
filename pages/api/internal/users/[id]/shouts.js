import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { id } = req.query;

    // Get user's shouts
    const shouts = await db.shout.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        likes: true,
      },
    });

    return res.status(200).json(shouts);
  } catch (error) {
    console.error('Get shouts error:', error);
    return res.status(500).json({ error: 'Failed to fetch shouts' });
  }
}
