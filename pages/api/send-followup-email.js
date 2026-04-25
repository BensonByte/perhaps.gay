import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { founderWelcomeEmail, founderWelcomeEmailText } from '@/lib/email-templates';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = req.headers['x-internal-key'];
  if (!process.env.INTERNAL_API_KEY || apiKey !== process.env.INTERNAL_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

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

    if (user.welcomeEmailSent) {
      return res.status(200).json({ message: 'Welcome email already sent' });
    }

    // skip if the account is older than 10 min (they're not new anymore)
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const tenMinutes = 10 * 60 * 1000;
    if (accountAge > tenMinutes) {
      return res.status(200).json({ message: 'Account too old for welcome email' });
    }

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
