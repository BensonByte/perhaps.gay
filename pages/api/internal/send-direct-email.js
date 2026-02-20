import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';
import { sendEmail, generateEmailTemplate } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  const auth = await verifyAdminAuth(req, res, 'send_email');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  const { userId, subject, message } = req.body;

  if (!userId || !subject?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'userId, subject, and message are required' });
  }

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, handle: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.email) {
      return res.status(400).json({ error: 'User has no email address on file' });
    }

    const html = generateEmailTemplate({
      title: subject.trim(),
      message: message.trim().replace(/\n/g, '<br>'),
      footer: 'This email was sent by a member of the KiteHouse Labs, LLC support team. If you did not expect this message, you can safely ignore it.',
    });

    await sendEmail({
      to: user.email,
      subject: subject.trim(),
      html,
    });

    await logModerationAction(auth.staffUser.id, 'send_direct_email', 'user', userId, {
      recipientEmail: user.email,
      recipientHandle: user.handle,
      subject: subject.trim(),
    });

    return res.status(200).json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('Failed to send direct email:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
