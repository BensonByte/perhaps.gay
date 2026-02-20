import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Permissions each role grants (cumulative — ADMIN has everything)
const ROLE_PERMISSIONS = {
  SUPPORT: [
    'view_users',
    'view_reports',
    'send_email',
    'view_notes',
    'create_notes',
  ],
  MODERATOR: [
    'view_users',
    'edit_users',
    'suspend_users',
    'delete_content',
    'view_reports',
    'resolve_reports',
    'send_email',
    'send_alerts',
    'view_notes',
    'create_notes',
    'manage_gift_codes',
    'manage_broadcast',
  ],
  ADMIN: [
    'view_users',
    'edit_users',
    'suspend_users',
    'delete_content',
    'view_reports',
    'resolve_reports',
    'send_email',
    'send_alerts',
    'view_notes',
    'create_notes',
    'manage_gift_codes',
    'manage_broadcast',
    'manage_staff',
    'manage_roles',
    'manage_changelogs',
    'manage_blog',
    'manage_marketing',
    'view_audit_log',
  ],
};

export function getPermissions(staffRole) {
  if (!staffRole) return [];
  return ROLE_PERMISSIONS[staffRole] || [];
}

export function hasPermission(staffRole, permission) {
  return getPermissions(staffRole).includes(permission);
}

export async function isUserAdmin(userId) {
  if (!userId) return false;

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true, staffRole: true, isStaff: true },
    });

    // Staff role check takes priority
    if (user?.staffRole) return true;

    // Legacy email whitelist fallback
    return user?.email && ADMIN_EMAILS.includes(user.email);
  } catch (error) {
    console.error('Admin verification error:', error);
    return false;
  }
}

export async function getStaffUser(userId) {
  if (!userId) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, handle: true, staffRole: true, isStaff: true },
    });

    if (!user) return null;

    // If they have a staffRole, return it
    if (user.staffRole) return user;

    // Legacy: email-whitelisted admins get ADMIN role implicitly
    if (user.email && ADMIN_EMAILS.includes(user.email)) {
      return { ...user, staffRole: 'ADMIN' };
    }

    return null;
  } catch (error) {
    console.error('Staff user lookup error:', error);
    return null;
  }
}

export async function verifyAdminAuth(req, res, requiredPermission = null) {
  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return {
        success: false,
        status: 401,
        message: 'Not authenticated',
        session: null,
        isAdmin: false,
        staffRole: null,
      };
    }

    const staffUser = await getStaffUser(session.user.id);
    if (!staffUser) {
      return {
        success: false,
        status: 403,
        message: 'Not authorized',
        session,
        isAdmin: false,
        staffRole: null,
      };
    }

    // Check specific permission if required
    if (requiredPermission && !hasPermission(staffUser.staffRole, requiredPermission)) {
      return {
        success: false,
        status: 403,
        message: `Insufficient permissions: requires ${requiredPermission}`,
        session,
        isAdmin: true,
        staffRole: staffUser.staffRole,
      };
    }

    return {
      success: true,
      status: 200,
      message: 'Authorized',
      session,
      isAdmin: true,
      staffRole: staffUser.staffRole,
      staffUser,
    };
  } catch (error) {
    console.error('Admin auth verification error:', error);
    return {
      success: false,
      status: 500,
      message: 'Server error during authentication',
      session: null,
      isAdmin: false,
      staffRole: null,
    };
  }
}

export async function logModerationAction(moderatorId, action, targetType, targetId, details = null) {
  try {
    await db.moderationAction.create({
      data: {
        moderatorId,
        action,
        targetType,
        targetId,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (error) {
    console.error('Failed to log moderation action:', error);
  }
}
