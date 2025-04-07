// fixed 4/7/2025

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;
    const { type, message } = req.body;

    console.log('Received alert request:', {
      userId: id,
      type,
      message,
      body: req.body,
    });

    // Validate alert type
    if (!['warning', 'info', 'violation'].includes(type)) {
    //   console.log('Invalid alert type:', type);
      return res.status(400).json({ message: 'Invalid alert type' });
    }

    // Validate user exists
    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
      },
    });

    if (!user) {
    //   console.log('User not found:', id);
      return res.status(404).json({ message: 'User not found' });
    }

    // Create alert in database
    const alert = await db.userAlert.create({
      data: {
        userId: id,
        type: type,
        message: message || '',
        createdAt: new Date(),
        updatedAt: new Date(),
        dismissed: false,
      },
      select: {
        id: true,
        type: true,
        message: true,
        createdAt: true,
        dismissed: true,
      },
    });

   //  console.log('Alert created successfully:', alert);
    return res.status(200).json(alert);
  } catch (error) {
    console.error('Detailed error in alert creation:', {
      error: error.message,
      code: error.code,
      stack: error.stack,
    });
    return res.status(500).json({
      message: 'Internal server error',
      details: error.message,
    });
  }
}
