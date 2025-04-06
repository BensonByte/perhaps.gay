import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).end();
    }

    const { currentUser } = await serverAuth(req, res);
    const { id } = req.query;
    const { action } = req.body;

    if (!id || !action || !['like', 'unlike'].includes(action)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const shout = await db.shout.findUnique({
      where: { id },
    });

    if (!shout) {
      return res.status(404).json({ error: 'Shout not found' });
    }

    if (action === 'like') {
      // Check if already liked
      const existingLike = await db.shoutLike.findFirst({
        where: {
          userId: currentUser.id,
          shoutId: id,
        },
      });

      if (existingLike) {
        return res.status(400).json({ error: 'Already liked' });
      }

      // Create like and increment count
      await db.$transaction([
        db.shoutLike.create({
          data: {
            userId: currentUser.id,
            shoutId: id,
          },
        }),
        db.shout.update({
          where: { id },
          data: { likes: { increment: 1 } },
        }),
      ]);
    } else {
      // Check if like exists
      const existingLike = await db.shoutLike.findFirst({
        where: {
          userId: currentUser.id,
          shoutId: id,
        },
      });

      if (!existingLike) {
        return res.status(400).json({ error: 'Not liked yet' });
      }

      // Remove like and decrement count
      await db.$transaction([
        db.shoutLike.delete({
          where: { id: existingLike.id },
        }),
        db.shout.update({
          where: { id },
          data: { likes: { decrement: 1 } },
        }),
      ]);
    }

    // Return updated shout with like status
    const updatedShout = await db.shout.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            handle: true,
            headingFont: true,
            bodyFont: true,
            profilePictureShape: true,
          },
        },
        likedBy: {
          where: { userId: currentUser.id },
        },
      },
    });

    return res.status(200).json({
      ...updatedShout,
      hasLiked: updatedShout.likedBy.length > 0,
    });
  } catch (error) {
    console.error('Like API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
