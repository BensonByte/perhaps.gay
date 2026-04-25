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

    const { userId, newEmail } = req.body;

    if (!userId || !newEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Check if email is already in use
    const existingUser = await db.user.findUnique({
      where: { email: newEmail },
    });

    if (existingUser && existingUser.id !== userId) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    // Update the user's email
    const updatedUser = await db.user.update({
      where: { id: userId },
      data: {
        email: newEmail,
        emailVerified: null, // Reset email verification since email changed
      },
      select: {
        id: true,
        name: true,
        email: true,
        handle: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Email updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Error changing email:', error);
    return res.status(500).json({ error: 'Failed to change email' });
  }
}
