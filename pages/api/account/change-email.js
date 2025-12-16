/**
 * @Author: BensonByte
 * @Date:   12/14/25 18:42:54 C2T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 19:34:32 C0T
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { sendEmail, verificationCodeEmail } from '@/lib/email';
import { nanoid } from 'nanoid';
import { logActivity, ACTIVITY_ACTIONS, ACTIVITY_CATEGORIES } from '@/lib/activity-logger';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { newEmail } = req.body;

    if (!newEmail || typeof newEmail !== 'string') {
      return res.status(400).json({ error: 'New email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Get current user
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if email is the same
    if (user.email.toLowerCase() === newEmail.toLowerCase()) {
      return res.status(400).json({ error: 'New email is the same as current email' });
    }

    // Check if email is already in use
    const existingUser = await db.user.findUnique({
      where: { email: newEmail.toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email is already in use' });
    }

    // Generate verification token
    const verificationCode = nanoid(6).toUpperCase();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Store the pending email change
    // We'll use a simple approach - store in user metadata or a separate table
    // For now, we'll just update the email directly after verification
    // Store verification token
    await db.verificationToken.create({
      data: {
        identifier: `email-change:${session.user.id}:${newEmail}`,
        token: verificationCode,
        expires: expiresAt,
      },
    });

    // Send verification email to new address
    const emailHtml = verificationCodeEmail({
      code: verificationCode,
      purpose: 'verify your new email address',
    });

    await sendEmail({
      to: newEmail,
      subject: 'Verify your new email address',
      html: emailHtml,
      text: `Your verification code is: ${verificationCode}\n\nThis code expires in 30 minutes.\n\nIf you didn't request this change, you can safely ignore this email.`,
    });

    // Log the activity
    await logActivity(session.user.id, ACTIVITY_ACTIONS.PROFILE_UPDATE, ACTIVITY_CATEGORIES.SECURITY, {
      description: 'Email change verification sent',
      metadata: { newEmail: newEmail.substring(0, 3) + '***' },
      req,
    });

    return res.status(200).json({
      message: 'Verification code sent to new email',
      expiresAt,
    });
  } catch (error) {
    console.error('Error requesting email change:', error);
    return res.status(500).json({ error: 'Failed to request email change' });
  }
}
