import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/prisma';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin token
    const token = await getToken({ req });
    if (!token?.email || !ADMIN_EMAILS.includes(token.email)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { id } = req.query;

    // Delete the shout
    await prisma.shout.delete({
      where: { id },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete shout error:', error);
    return res.status(500).json({ error: 'Failed to delete shout' });
  }
}
