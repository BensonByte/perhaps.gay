import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;

    // Get current user
    const user = await db.user.findUnique({
      where: { id },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove links from bio using regex
    const bioWithoutLinks = user.bio.replace(
      /https?:\/\/[^\s]+/g,
      '[link removed]'
    );

    // Update user
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        bio: bioWithoutLinks,
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error removing links:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
