import { db } from '@/lib/db';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user?.email) {
      return res.status(404).json({ error: 'User email not found' });
    }

    return res.status(200).json({ email: user.email });
  } catch (error) {
    console.error('Error fetching user email:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
