// fixed 4/7/2025
import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { type, message } = req.body;

    // console.log('Received broadcast request:', { type, message });

    if (!type || !message) {
      return res.status(400).json({ error: 'Type and message are required' });
    }

    // Validate alert type
    if (!['warning', 'info', 'violation', 'success'].includes(type)) {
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
    await Promise.all(
      users.map((user) =>
        db.userAlert.create({
          data: {
            userId: user.id,
            type: type,
            message: message,
            dismissed: false,
          },
        })
      )
    );

    //  console.log('Broadcast completed successfully');

    return res.status(200).json({
      success: true,
      message: `Alert sent to ${users.length} users`,
    });
  } catch (error) {
    console.error('Broadcast error:', error);
    return res.status(500).json({ error: 'Failed to send broadcast' });
  }
}
