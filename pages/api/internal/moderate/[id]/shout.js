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

  if (req.method !== 'DELETE') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;

    // Delete user's shout
    await db.shout.deleteMany({
      where: { userId: id },
    });

    return res.status(200).json({ message: 'Shout deleted successfully' });
  } catch (error) {
    console.error('Error deleting shout:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
