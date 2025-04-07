// fixed 4/7/2025

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;

    // Verify the alert belongs to the user
    const alert = await db.userAlert.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Mark the alert as dismissed
    await db.userAlert.update({
      where: { id },
      data: { 
        dismissed: true
      },
    });

    return res.status(200).json({ message: 'Alert dismissed' });
  } catch (error) {
    console.error('Error dismissing alert:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
