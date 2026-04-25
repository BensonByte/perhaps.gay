import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { sendEmail, emailChangedEmail } from '@/lib/email';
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
    const { code, newEmail } = req.body;

    if (!code || !newEmail) {
      return res.status(400).json({ error: 'Code and new email are required' });
    }

    // Find the verification token
    const identifier = `email-change:${session.user.id}:${newEmail}`;
    const verificationToken = await db.verificationToken.findFirst({
      where: {
        identifier,
        token: code.toUpperCase(),
        expires: { gt: new Date() },
      },
    });

    if (!verificationToken) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }

    // Get current user email for notification
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, name: true },
    });

    const oldEmail = user.email;

    // Update user email
    await db.user.update({
      where: { id: session.user.id },
      data: {
        email: newEmail.toLowerCase(),
        emailVerified: new Date(),
      },
    });

    // Delete the verification token
    await db.verificationToken.delete({
      where: { identifier_token: { identifier, token: code.toUpperCase() } },
    });

    // Send notification to old email
    const notificationHtml = emailChangedEmail({
      oldEmail,
      newEmail,
    });

    await sendEmail({
      to: oldEmail,
      subject: 'Your email address has been changed',
      html: notificationHtml,
      text: `Your email address has been changed.\n\nNew email: ${newEmail}\n\nIf you made this change, no action is needed.\n\nIf you didn't make this change, your account may be compromised. Contact support immediately at https://vibez.lol/support`,
    });

    // Log the activity
    await logActivity(session.user.id, ACTIVITY_ACTIONS.PROFILE_UPDATE, ACTIVITY_CATEGORIES.SECURITY, {
      description: 'Email address changed',
      metadata: { oldEmail: oldEmail.substring(0, 3) + '***', newEmail: newEmail.substring(0, 3) + '***' },
      req,
    });

    return res.status(200).json({
      message: 'Email changed successfully',
      email: newEmail,
    });
  } catch (error) {
    console.error('Error verifying email change:', error);
    return res.status(500).json({ error: 'Failed to verify email change' });
  }
}



