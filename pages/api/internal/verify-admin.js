import { verifyAdminAuth } from '@/utils/admin-auth';

/**
 * API endpoint for client-side admin verification
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Use the verifyAdminAuth utility
    const auth = await verifyAdminAuth(req, res);

    return res.status(auth.success ? 200 : 403).json({
      isAdmin: auth.isAdmin,
      success: auth.success,
      message: auth.message,
    });
  } catch (error) {
    console.error('Admin verification error:', error);
    return res.status(500).json({
      isAdmin: false,
      success: false,
      error: 'Server error during verification',
    });
  }
}
