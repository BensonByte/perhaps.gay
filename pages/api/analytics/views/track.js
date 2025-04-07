import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.body;

    if (!handle || typeof handle !== 'string') {
      return res.status(400).json({ error: 'Handle is required' });
    }

    // Find the user and increment their total views
    const user = await db.user.update({
      where: {
        handle: handle.toLowerCase(),
      },
      data: {
        totalViews: {
          increment: 1,
        },
        updatedAt: new Date(),
      },
      select: {
        id: true,
        totalViews: true,
        updatedAt: true,
      },
    });

    // Create a view record for analytics
    await db.pageView.create({
      data: {
        userId: user.id,
        timestamp: new Date(),
        userAgent: req.headers['user-agent'] || '',
        ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error tracking view:', error);
    return res.status(500).json({ error: 'Failed to track view' });
  }
} 