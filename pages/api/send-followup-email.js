/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 17:32:33 C2T
 */
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { founderWelcomeEmail, founderWelcomeEmailText } from '@/lib/email-templates';

/**
 * API endpoint to send the founder welcome email
 * Called internally 5 minutes after account creation
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verify internal API key (simple security measure)
  const apiKey = req.headers['x-internal-key'];
  if (!process.env.INTERNAL_API_KEY || apiKey !== process.env.INTERNAL_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Get user details
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        handle: true,
        createdAt: true,
        welcomeEmailSent: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if welcome email was already sent
    if (user.welcomeEmailSent) {
      return res.status(200).json({ message: 'Welcome email already sent' });
    }

    // Check if account was created more than 10 minutes ago (skip if too old)
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const tenMinutes = 10 * 60 * 1000;
    if (accountAge > tenMinutes) {
      return res.status(200).json({ message: 'Account too old for welcome email' });
    }

    // Generate and send the email
    const html = founderWelcomeEmail({
      name: user.name,
      handle: user.handle,
    });

    const text = founderWelcomeEmailText({
      name: user.name,
      handle: user.handle,
    });

    await sendEmail({
      to: user.email,
      subject: `Welcome to Vibez, ${user.name || user.handle}! 👋`,
      html,
      text,
      sender: 'Ben Trimmer <ben@vibez.lol>',
    });

    // Mark welcome email as sent
    await db.user.update({
      where: { id: userId },
      data: { welcomeEmailSent: true },
    });

    console.log(`Founder welcome email sent to ${user.email}`);

    return res.status(200).json({ success: true, message: 'Welcome email sent' });
  } catch (error) {
    console.error('Error sending founder welcome email:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
