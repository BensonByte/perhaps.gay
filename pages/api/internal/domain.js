import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    // Get the domain from the request headers
    const domain = req.headers.host || 'localhost:3000';

    return res.status(200).json({ domain });
  } catch (error) {
    console.error('Domain error:', error);
    return res.status(500).json({ error: 'Failed to get domain' });
  }
}
