import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/prisma';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin token
    const token = await getToken({ req });
    if (!token?.email || !ADMIN_EMAILS.includes(token.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { type, message } = req.body;

    if (!type || !message) {
      return res.status(400).json({ error: 'Type and message are required' });
    }

    // Validate alert type
    if (!['warning', 'info', 'violation'].includes(type)) {
      return res.status(400).json({ error: 'Invalid alert type' });
    }

    // Get all active users
    const users = await prisma.user.findMany({
      where: {
        isSuspended: false,
      },
      select: {
        id: true,
      },
    });

    // Create alerts for all users
    await prisma.userAlert.createMany({
      data: users.map((user) => ({
        userId: user.id,
        type: type,
        message: message,
        createdAt: new Date(),
        dismissed: false,
      })),
    });

    return res.status(200).json({
      success: true,
      message: `Alert sent to ${users.length} users`,
    });
  } catch (error) {
    console.error('Broadcast error:', error);
    return res.status(500).json({ error: 'Failed to send broadcast' });
  }
}
