import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  // GET request - get user details
  if (req.method === 'GET') {
    try {
      const user = await db.user.findUnique({
        where: { id },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Add hasLifetimeAccess to the response based on hasPurchasedPro
      return res.status(200).json({
        ...user,
        hasLifetimeAccess: user.hasPurchasedPro || false,
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  // PATCH request - update user
  if (req.method === 'PATCH') {
    try {
      const updateData = req.body;

      // Special handling for hasLifetimeAccess
      if ('hasLifetimeAccess' in updateData) {
        // Map hasLifetimeAccess to hasPurchasedPro in database
        updateData.hasPurchasedPro = updateData.hasLifetimeAccess;

        // If enabling lifetime access, also ensure user has Pro enabled
        if (updateData.hasLifetimeAccess) {
          updateData.isPro = true;
        }

        // Remove hasLifetimeAccess from updateData as it's not a database field
        delete updateData.hasLifetimeAccess;
      }

      const updatedUser = await db.user.update({
        where: { id },
        data: updateData,
      });

      // Return with hasLifetimeAccess mapped from hasPurchasedPro
      return res.status(200).json({
        ...updatedUser,
        hasLifetimeAccess: updatedUser.hasPurchasedPro || false,
      });
    } catch (error) {
      console.error('Error updating user:', error);
      return res.status(500).json({ error: 'Failed to update user' });
    }
  }

  // DELETE request - delete user
  if (req.method === 'DELETE') {
    try {
      await db.user.delete({
        where: { id },
      });

      return res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Error deleting user:', error);
      return res.status(500).json({ error: 'Failed to delete user' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
