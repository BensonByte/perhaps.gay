import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin session
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { id } = req.query;

    // Delete all links and clear bio in a transaction
    const updatedUser = await db.$transaction(async (tx) => {
      // Delete all links for the user
      await tx.link.deleteMany({
        where: { userId: id }
      });

      // Clear the user's bio
      return tx.user.update({
        where: { id },
        data: {
          bio: '',  // Clear bio to remove links
        },
      });
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Remove links error:', error);
    return res.status(500).json({ error: 'Failed to remove links' });
  }
}
