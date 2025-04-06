import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/prisma';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin token
    const token = await getToken({ req });
    if (!token?.email || !ADMIN_EMAILS.includes(token.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { id } = req.query;

    // Get user's shouts
    const shouts = await prisma.shout.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        content: true,
        createdAt: true,
        likes: true,
      },
    });

    return res.status(200).json(shouts);
  } catch (error) {
    console.error('Get shouts error:', error);
    return res.status(500).json({ error: 'Failed to fetch shouts' });
  }
}
