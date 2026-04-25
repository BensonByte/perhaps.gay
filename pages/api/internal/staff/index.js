import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';
import { ADMIN_EMAILS } from '@/utils/constants';

const VALID_ROLES = ['ADMIN', 'MODERATOR', 'SUPPORT'];

export default async function handler(req, res) {
  const auth = await verifyAdminAuth(req, res, 'manage_staff');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method === 'GET') {
    try {
      const staffByRole = await db.user.findMany({
        where: {
          OR: [
            { staffRole: { not: null } },
            { isStaff: true },
            { email: { in: ADMIN_EMAILS } },
          ],
        },
        select: {
          id: true,
          name: true,
          handle: true,
          email: true,
          staffRole: true,
          isStaff: true,
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      return res.status(200).json(staffByRole);
    } catch (error) {
      console.error('Error fetching staff members:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const { userId, staffRole } = req.body;

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      if (staffRole !== null && !VALID_ROLES.includes(staffRole)) {
        return res.status(400).json({ error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}, or null` });
      }

      if (auth.staffRole !== 'ADMIN') {
        return res.status(403).json({ error: 'Only ADMINs can manage staff roles' });
      }

      if (userId === auth.staffUser.id) {
        return res.status(400).json({ error: 'You cannot change your own role' });
      }

      const targetUser = await db.user.findUnique({
        where: { id: userId },
        select: { id: true, staffRole: true, handle: true },
      });

      if (!targetUser) {
        return res.status(404).json({ error: 'User not found' });
      }

      const previousRole = targetUser.staffRole;

      const updated = await db.user.update({
        where: { id: userId },
        data: {
          staffRole: staffRole,
          isStaff: staffRole !== null,
        },
        select: {
          id: true,
          name: true,
          handle: true,
          email: true,
          staffRole: true,
          isStaff: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });

      await logModerationAction(
        auth.staffUser.id,
        staffRole ? 'ASSIGN_STAFF_ROLE' : 'REMOVE_STAFF_ROLE',
        'USER',
        userId,
        { previousRole, newRole: staffRole, handle: targetUser.handle }
      );

      return res.status(200).json(updated);
    } catch (error) {
      console.error('Error updating staff role:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).end();
}
