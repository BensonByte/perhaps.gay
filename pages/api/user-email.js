import { db } from '@/lib/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

/**
 * Secure API endpoint to get a user's email without including it in the session JWT
 * This helps keep JWT sizes small while still allowing access to the email when needed
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get user session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Lookup the user's email from their ID
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user?.email) {
      return res.status(404).json({ error: 'User email not found' });
    }

    // Return the email
    return res.status(200).json({ email: user.email });
  } catch (error) {
    console.error('Error fetching user email:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
