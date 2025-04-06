import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    const { currentUser } = await serverAuth(req, res);
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'Shout ID is required' });
    }

    // GET: Fetch comments for a shout
    if (req.method === 'GET') {
      const comments = await db.shoutComment.findMany({
        where: { shoutId: id },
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
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json(comments);
    }

    // POST: Create a new comment
    if (req.method === 'POST') {
      const { content } = req.body;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: 'Comment content is required' });
      }

      if (content.length > 280) {
        return res
          .status(400)
          .json({ error: 'Comment cannot exceed 280 characters' });
      }

      // Create comment and increment count in a transaction
      const [comment] = await db.$transaction([
        db.shoutComment.create({
          data: {
            content,
            userId: currentUser.id,
            shoutId: id,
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
        }),
        db.shout.update({
          where: { id },
          data: { comments: { increment: 1 } },
        }),
      ]);

      return res.status(201).json(comment);
    }

    // DELETE: Delete a comment
    if (req.method === 'DELETE') {
      const { commentId } = req.body;

      if (!commentId) {
        return res.status(400).json({ error: 'Comment ID is required' });
      }

      const comment = await db.shoutComment.findUnique({
        where: { id: commentId },
      });

      if (!comment) {
        return res.status(404).json({ error: 'Comment not found' });
      }

      // Only allow comment owner or shout owner to delete
      const shout = await db.shout.findUnique({
        where: { id },
      });

      if (
        comment.userId !== currentUser.id &&
        shout.userId !== currentUser.id
      ) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      // Delete comment and decrement count in a transaction
      await db.$transaction([
        db.shoutComment.delete({
          where: { id: commentId },
        }),
        db.shout.update({
          where: { id },
          data: { comments: { decrement: 1 } },
        }),
      ]);

      return res.status(200).json({ message: 'Comment deleted' });
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Comments API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
