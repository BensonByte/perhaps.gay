import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';
import { ObjectId } from 'mongodb';

const isValidObjectId = (id) => {
  try {
    return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
  } catch (e) {
    return false;
  }
};

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Check if userId is provided in query params (for public profile viewing)
      const { userId } = req.query;

      if (userId) {
        // Validate userId is a valid ObjectId
        if (!isValidObjectId(userId)) {
          return res.status(400).json({ error: 'Invalid user ID format' });
        }

        // Public request - get shouts for a specific user
        const shouts = await db.shout.findMany({
          where: {
            userId: userId,
          },
          orderBy: {
            createdAt: 'desc',
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                handle: true,
              },
            },
            likedBy: {
              where: {
                userId,
              },
            },
          },
        });

        return res.status(200).json(
          shouts.map((shout) => ({
            ...shout,
            hasLiked: shout.likedBy.length > 0,
          }))
        );
      } else {
        // Private request - get current user's shouts
        try {
          const { currentUser } = await serverAuth(req, res);

          if (!isValidObjectId(currentUser.id)) {
            return res.status(400).json({ error: 'Invalid user ID format' });
          }

          const shouts = await db.shout.findMany({
            where: {
              userId: currentUser.id,
            },
            orderBy: {
              createdAt: 'desc',
            },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  handle: true,
                },
              },
              likedBy: {
                where: {
                  userId: currentUser.id,
                },
              },
            },
          });

          return res.status(200).json(
            shouts.map((shout) => ({
              ...shout,
              hasLiked: shout.likedBy.length > 0,
            }))
          );
        } catch (authError) {
          return res.status(401).json({ error: 'Unauthorized' });
        }
      }
    }

    // For POST requests, require authentication
    if (req.method === 'POST') {
      const { currentUser } = await serverAuth(req, res);
      const { content } = req.body;

      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: 'Invalid content' });
      }

      if (!isValidObjectId(currentUser.id)) {
        return res.status(400).json({ error: 'Invalid user ID format' });
      }

      // Check if a shout with the same content already exists
      const existingShout = await db.shout.findFirst({
        where: {
          userId: currentUser.id,
          content: content,
        },
      });

      if (existingShout) {
        return res
          .status(400)
          .json({ error: 'You already have a shout with this content' });
      }

      const shout = await db.shout.create({
        data: {
          content,
          userId: currentUser.id,
          likes: 0,
          comments: 0,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              handle: true,
            },
          },
        },
      });

      return res.status(201).json({
        ...shout,
        hasLiked: false,
      });
    }

    // For DELETE requests, require authentication
    if (req.method === 'DELETE') {
      const { currentUser } = await serverAuth(req, res);
      const { id } = req.query;

      if (!id || !isValidObjectId(id)) {
        return res.status(400).json({ error: 'Invalid shout ID' });
      }

      // Find the shout
      const shout = await db.shout.findUnique({
        where: { id },
      });

      if (!shout) {
        return res.status(404).json({ error: 'Shout not found' });
      }

      // Check if user owns the shout or is staff
      if (shout.userId !== currentUser.id && !currentUser.isStaff) {
        return res
          .status(403)
          .json({ error: 'Not authorized to delete this shout' });
      }

      // Delete the shout
      await db.shout.delete({
        where: { id },
      });

      return res.status(200).json({ message: 'Shout deleted successfully' });
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Shouts API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
