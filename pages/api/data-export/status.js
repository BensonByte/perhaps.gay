import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getLatestExport, isR2Configured } from '@/lib/r2';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!isR2Configured()) {
      return res.status(200).json({ downloadUrl: null });
    }

    const cached = await getLatestExport(session.user.id);
    if (!cached) {
      return res.status(200).json({ downloadUrl: null });
    }

    return res.status(200).json({
      downloadUrl: cached.url,
      generatedAt: new Date(cached.timestamp).toISOString(),
      expiresAt: new Date(cached.timestamp + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Export status check error:', error);
    return res.status(200).json({ downloadUrl: null });
  }
}
