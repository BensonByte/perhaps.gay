// fixed 4/7/2025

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
  const { type, message } = req.body;

  if (!type || !['info', 'warning', 'success', 'violation'].includes(type)) {
    return res.status(400).json({ error: 'Invalid alert type' });
  }

  if (!message || typeof message !== 'string' || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // First check if the user exists
    const user = await db.user.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create the alert
    const alert = await db.userAlert.create({
      data: {
        userId: id,
        type,
        message,
        dismissed: false,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Alert sent successfully',
      alert,
    });
  } catch (error) {
    console.error('Error sending alert:', error);
    return res.status(500).json({
      error: 'Failed to send alert',
      details: error.message,
    });
  }
}
