// fixed 4/7/2025

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    // Get all undismissed alerts for the user
    const alerts = await db.userAlert.findMany({
      where: {
        userId: session.user.id,
        dismissed: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        type: true,
        message: true,
        createdAt: true,
        dismissed: true,
      },
    });

    return res.status(200).json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
