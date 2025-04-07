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

  const { id } = req.query;
  const { suspended, reason } = req.body;

  if (typeof suspended !== 'boolean') {
    return res
      .status(400)
      .json({ error: 'Suspended status must be a boolean' });
  }

  // When suspending, a reason is required
  if (suspended && (!reason || !reason.trim())) {
    return res.status(400).json({ error: 'Reason is required for suspension' });
  }

  try {
    // Update user suspension status
    const updatedUser = await db.user.update({
      where: { id },
      data: { isSuspended: suspended },
    });

    // If suspending, create a suspension record with reason
    if (suspended) {
      await db.userAlert.create({
        data: {
          userId: id,
          type: 'violation',
          message: `Your account has been suspended. Reason: ${reason}`,
          dismissed: false,
        },
      });
    }
    // If unsuspending, create a notification
    else {
      await db.userAlert.create({
        data: {
          userId: id,
          type: 'info',
          message: 'Your account has been unsuspended and is now active.',
          dismissed: false,
        },
      });
    }

    return res.status(200).json({
      success: true,
      suspended,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Suspension error:', error);
    return res
      .status(500)
      .json({ error: 'Failed to update suspension status' });
  }
}
