import { getToken } from 'next-auth/jwt';
import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  const token = await getToken({ req });

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { id } = req.query;

  if (req.method === 'DELETE') {
    try {
      // Verify the shout belongs to the user
      const shout = await db.shout.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (!shout) {
        return res.status(404).json({ error: 'Shout not found' });
      }

      if (shout.userId !== token.sub) {
        return res
          .status(403)
          .json({ error: 'Not authorized to delete this shout' });
      }

      // Delete the shout
      await db.shout.delete({
        where: { id },
      });

      return res.status(200).json({ message: 'Shout deleted successfully' });
    } catch (error) {
      console.error('Failed to delete shout:', error);
      return res.status(500).json({ error: 'Failed to delete shout' });
    }
  }

  if (req.method === 'PATCH') {
    const { content, active } = req.body;

    const shout = await db.shout.findUnique({
      where: {
        id: id,
      },
    });

    if (!shout) {
      return res.status(404).json({ error: 'Shout not found' });
    }

    if (shout.userId !== token.sub) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedShout = await db.shout.update({
      where: {
        id: id,
      },
      data: {
        content: content !== undefined ? content : shout.content,
        active: active !== undefined ? active : shout.active,
      },
    });

    return res.status(200).json(updatedShout);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
