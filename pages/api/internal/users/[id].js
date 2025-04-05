import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  const { id } = req.query;

  try {
    if (req.method === 'GET') {
      const user = await db.user.findUnique({
        where: { id },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json(user);
    }

    if (req.method === 'PATCH') {
      const {
        name,
        handle,
        bio,
        isPro,
        isVerified,
        isStaff,
        isPartner,
        isEarlySupporter,
        isCompany,
        isSuspended,
      } = req.body;

      const updatedUser = await db.user.update({
        where: { id },
        data: {
          name,
          handle,
          bio,
          isPro,
          isVerified,
          isStaff,
          isPartner,
          isEarlySupporter,
          isCompany,
          isSuspended,
        },
      });

      return res.status(200).json(updatedUser);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error in internal user API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
