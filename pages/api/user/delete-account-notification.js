/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 19:45:00 C0T
 */
import { sendEmail, accountDeletionEmail } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Immediately respond to the client
  res.status(202).json({
    success: true,
    message: 'Account deletion notification scheduled',
  });

  try {
    const { email, userName } = req.body;

    if (!email || !userName) {
      console.error(
        'Missing required fields for account deletion notification'
      );
      return;
    }

    // Wait for 10 seconds before sending the notification email
    await new Promise((resolve) => setTimeout(resolve, 10000));

    const emailHtml = accountDeletionEmail({ name: userName });
    const emailText = `Hi ${userName || 'there'},

Your Vibez account has been deleted. All your data — profile, links, analytics, and personal information — has been permanently removed from our systems.

I'm genuinely sorry to see you go. If there's anything we could have done better, I'd really appreciate hearing about it.

If you ever decide to come back, you're always welcome. Just reply to this email if you have any questions or want to share your thoughts.

Take care,
Benson

---
Vibez · vibez.lol`;

    await sendEmail({
      to: email,
      subject: 'Your Vibez account has been deleted',
      html: emailHtml,
      text: emailText,
      sender: 'Ben Trimmer <ben@vibez.lol>',
    });

    console.log('Account deletion notification sent successfully');
  } catch (error) {
    console.error('Error sending account deletion notification:', error);
  }
}
