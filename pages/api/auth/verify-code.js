import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { code, email } = req.body;

    if (!code || !email) {
      return res.status(400).json({ message: 'Missing code or email' });
    }

    // Find the token in the database
    const token = await db.verificationToken.findFirst({
      where: {
        identifier: email,
        token: code,
        expires: {
          gt: new Date(),
        },
      },
    });

    if (!token) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }

    // Delete the used token
    await db.verificationToken.delete({
      where: {
        id: token.id,
      },
    });

    return res.status(200).json({ message: 'Code verified successfully' });
  } catch (error) {
    console.error('Verification error:', error);
    return res.status(500).json({ message: 'Error verifying code' });
  }
} 