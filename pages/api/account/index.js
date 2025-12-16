import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      // Get user with accounts
      const user = await db.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          emailVerified: true,
          createdAt: true,
          accounts: {
            select: {
              id: true,
              provider: true,
              type: true,
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({
        email: user.email,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        connectedAccounts: user.accounts.map((acc) => ({
          id: acc.id,
          provider: acc.provider,
          type: acc.type,
        })),
      });
    } catch (error) {
      console.error('Error fetching account:', error);
      return res.status(500).json({ error: 'Failed to fetch account' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}



