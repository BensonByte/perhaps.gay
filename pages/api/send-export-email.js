import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { sendEmail, dataExportEmail } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { email, downloadUrl, expiresAt } = req.body;

    if (!email || !downloadUrl) {
      return res.status(400).json({ error: 'Email and download URL are required' });
    }

    const expiresIn = expiresAt
      ? `${Math.ceil((new Date(expiresAt) - Date.now()) / (1000 * 60 * 60 * 24))} days`
      : '30 days';

    const html = dataExportEmail({ downloadUrl, expiresIn });

    await sendEmail({
      to: email,
      subject: 'Your Data Export is Ready',
      html,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Send export email error:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
