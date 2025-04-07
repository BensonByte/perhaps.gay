import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin session
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Get the domain from the request headers
    const domain = req.headers.host || 'localhost:3000';

    return res.status(200).json({ domain });
  } catch (error) {
    console.error('Domain error:', error);
    return res.status(500).json({ error: 'Failed to get domain' });
  }
} 