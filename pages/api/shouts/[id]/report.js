// fixed 4/7/2025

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

    // Find the shout
    const shout = await db.shout.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        user: {
          select: {
            id: true,
            handle: true,
          },
        },
      },
    });

    if (!shout) {
      return res.status(404).json({ message: 'Shout not found' });
    }

    // Don't allow users to report their own shouts
    if (shout.userId === session.user.id) {
      return res.status(400).json({ message: 'Cannot report your own shout' });
    }

    // Create the report
    await db.shoutReport.create({
      data: {
        shoutId: id,
        reporterId: session.user.id,
        reason: reason,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return res.status(200).json({ message: 'Report submitted successfully' });
  } catch (error) {
    console.error('Report shout error:', error);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
