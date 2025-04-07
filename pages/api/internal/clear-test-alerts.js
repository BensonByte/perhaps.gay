import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '@/lib/prisma';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is in the admin emails list
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Clear all alerts with the message "test"
    const result = await prisma.userAlert.updateMany({
      where: {
        message: 'test',
        dismissed: false,
      },
      data: {
        dismissed: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: `Cleared ${result.count} test alerts`,
      count: result.count,
    });
  } catch (error) {
    console.error('Error clearing test alerts:', error);
    return res.status(500).json({ error: 'Failed to clear test alerts' });
  }
}
