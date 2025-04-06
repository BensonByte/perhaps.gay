import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.query;
    const { action } = req.body;

    if (!id || !action || (action !== 'like' && action !== 'unlike')) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    const shout = await db.shout.findUnique({
      where: { id },
      include: {
        likedBy: {
          where: { userId: session.user.id },
        },
      },
    });

    if (!shout) {
      return res.status(404).json({ message: 'Shout not found' });
    }

    if (action === 'like' && shout.likedBy.length === 0) {
      await db.shoutLike.create({
        data: {
          userId: session.user.id,
          shoutId: id,
        },
      });
    } else if (action === 'unlike' && shout.likedBy.length > 0) {
      await db.shoutLike.delete({
        where: {
          userId_shoutId: {
            userId: session.user.id,
            shoutId: id,
          },
        },
      });
    }

    // Get updated like count
    const updatedShout = await db.shout.findUnique({
      where: { id },
      include: {
        _count: {
          select: { likedBy: true },
        },
      },
    });

    return res.status(200).json({
      likes: updatedShout._count.likedBy,
      hasLiked: action === 'like',
    });
  } catch (error) {
    console.error('Like error:', error);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
