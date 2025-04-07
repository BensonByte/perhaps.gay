// fixed 4/7/2025

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin session
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { id } = req.query;

    // Delete the user's shout
    await db.user.update({
      where: { id },
      data: {
        shout: null,
        shoutUpdatedAt: null,
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete shout error:', error);
    return res.status(500).json({ error: 'Failed to delete shout' });
  }
}
