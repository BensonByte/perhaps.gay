import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { id } = req.query;

    // Delete all links and clear bio in a transaction
    const updatedUser = await db.$transaction(async (tx) => {
      // Delete all links for the user
      await tx.link.deleteMany({
        where: { userId: id },
      });

      // Clear the user's bio
      return tx.user.update({
        where: { id },
        data: {
          bio: '', // Clear bio to remove links
        },
      });
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Remove links error:', error);
    return res.status(500).json({ error: 'Failed to remove links' });
  }
}
