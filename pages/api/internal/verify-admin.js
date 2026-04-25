import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await verifyAdminAuth(req, res);

    return res.status(200).json({
      isAdmin: auth.isAdmin,
      success: auth.success,
      message: auth.message,
      staffRole: auth.staffRole || null,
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
