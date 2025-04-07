import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

/**
 * Helper function to verify if a user is an admin by their user ID
 */
export async function isUserAdmin(userId) {
  if (!userId) return false;

  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    return user?.email && ADMIN_EMAILS.includes(user.email);
  } catch (error) {
    console.error('Admin verification error:', error);
    return false;
  }
}

/**
 * Middleware function to verify admin authentication in API routes
 * Returns { success, status, message, session, isAdmin }
 */
export async function verifyAdminAuth(req, res) {
  try {
    // Get the session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user?.id) {
      return {
        success: false,
        status: 401,
        message: 'Not authenticated',
        session: null,
        isAdmin: false,
      };
    }

    // Verify admin status
    const isAdmin = await isUserAdmin(session.user.id);
    if (!isAdmin) {
      return {
        success: false,
        status: 403,
        message: 'Not authorized',
        session,
        isAdmin: false,
      };
    }

    // User is authenticated and is an admin
    return {
      success: true,
      status: 200,
      message: 'Authorized',
      session,
      isAdmin: true,
    };
  } catch (error) {
    console.error('Admin auth verification error:', error);
    return {
      success: false,
      status: 500,
      message: 'Server error during authentication',
      session: null,
      isAdmin: false,
    };
  }
}
