import { db } from '@/lib/db';

/**
 * Check if a user with the given email exists
 * Used to prevent account creation via login page
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true },
    });

    return res.status(200).json({ exists: !!user });
  } catch (error) {
    console.error('User exists check error:', error);
    return res.status(500).json({ error: 'Failed to check user' });
  }
}

