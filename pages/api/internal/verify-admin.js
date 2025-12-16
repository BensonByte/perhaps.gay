/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 04:49:29 C8T
 */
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

    // Always return 200 - let isAdmin field indicate admin status
    // This prevents axios from throwing errors for non-admin users
    return res.status(200).json({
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
