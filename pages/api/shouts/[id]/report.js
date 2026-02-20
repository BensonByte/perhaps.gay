import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.query;
    const { reason } = req.body;

    if (!reason?.trim()) {
      return res.status(400).json({ message: 'Report reason is required' });
    }

    const shout = await db.shout.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!shout) {
      return res.status(404).json({ message: 'Shout not found' });
    }

    if (shout.userId === session.user.id) {
      return res.status(400).json({ message: 'Cannot report your own shout' });
    }

    // Prevent duplicate reports from the same user
    const existing = await db.shoutReport.findFirst({
      where: { shoutId: id, reporterId: session.user.id, status: 'PENDING' },
    });

    if (existing) {
      return res.status(409).json({ message: 'You have already reported this shout' });
    }

    await db.shoutReport.create({
      data: {
        shoutId: id,
        reporterId: session.user.id,
        reason: reason.trim(),
      },
    });

    return res.status(200).json({ message: 'Report submitted successfully' });
  } catch (error) {
    console.error('Report shout error:', error);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
