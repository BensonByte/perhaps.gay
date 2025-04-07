// fixed 4/7/2025
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin session
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { type, message } = req.body;

    // console.log('Received broadcast request:', { type, message });

    if (!type || !message) {
      return res.status(400).json({ error: 'Type and message are required' });
    }

    // Validate alert type
    if (!['warning', 'info', 'violation'].includes(type)) {
      return res.status(400).json({ error: 'Invalid alert type' });
    }

    // Get all active users
    const users = await db.user.findMany({
      where: {
        isSuspended: false,
      },
      select: {
        id: true,
      },
    });

     //console.log(`Creating alerts for ${users.length} users`);

    // Create alerts for all users
    await Promise.all(users.map(user => 
      db.userAlert.create({
        data: {
          userId: user.id,
          type: type,
          message: message,
          createdAt: new Date(),
          dismissed: false,
        },
      })
    ));

   //  console.log('Broadcast completed successfully');

    return res.status(200).json({
      success: true,
      message: `Alert sent to ${users.length} users`,
    });
  } catch (error) {
    console.error('Detailed broadcast error:', {
      error: error.message,
      code: error.code,
      stack: error.stack,
    });
    return res.status(500).json({ error: 'Failed to send broadcast' });
  }
}
