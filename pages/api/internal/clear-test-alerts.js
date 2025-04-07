import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Clear all alerts with the message "test"
    const result = await db.userAlert.updateMany({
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
