import { getToken } from 'next-auth/jwt';
import { db } from '@/lib/db';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, handle, reason, additionalInfo } = req.body;

    // Validate required fields
    if (!email || !handle || !reason) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if user has already appealed (via cookie)
    const hasAppealed = req.cookies['last_appeal'];
    if (hasAppealed) {
      return res.status(429).json({
        error:
          'You have already submitted an appeal in the last 90 days. Please wait before submitting another appeal.',
        rateLimitReached: true,
      });
    }

    // Get user token if logged in
    const token = await getToken({ req });
    const userId = token?.sub;

    // If logged in, verify the email matches and check suspension status
    if (userId) {
      const user = await db.user.findUnique({
        where: { id: userId },
        select: {
          email: true,
          isSuspended: true,
        },
      });

      if (!user || user.email !== email) {
        return res
          .status(403)
          .json({ error: 'Email does not match logged in user' });
      }

      // Check if user is actually suspended
      if (!user.isSuspended) {
        return res.status(400).json({ error: 'Your account is not suspended' });
      }
    } else {
      // For non-logged in users, verify the handle exists and is suspended
      const targetUser = await db.user.findUnique({
        where: { handle },
        select: { isSuspended: true },
      });

      if (!targetUser) {
        return res.status(404).json({ error: 'Account not found' });
      }

      if (!targetUser.isSuspended) {
        return res.status(400).json({ error: 'This account is not suspended' });
      }
    }

    // Set cookie to track appeal submission (90 days)
    const ninetyDaysInSeconds = 90 * 24 * 60 * 60;
    res.setHeader(
      'Set-Cookie',
      serialize('last_appeal', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: ninetyDaysInSeconds,
        path: '/',
      })
    );

    // Send email notification to admin (you can implement this later)
    // await sendAdminNotification({ type: 'new_appeal', data: { email, handle, reason }});

    return res.status(200).json({ message: 'Appeal submitted successfully' });
  } catch (error) {
    console.error('Appeal submission error:', error);
    return res.status(500).json({ error: 'Failed to submit appeal' });
  }
}
