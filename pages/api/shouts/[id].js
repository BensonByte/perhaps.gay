import { getToken } from 'next-auth/jwt';
import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { themes } from '@/utils/themes';

export default async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'DELETE') {
    const token = await getToken({ req });

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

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
    try {
      const session = await getServerSession(req, res, authOptions);

      if (!session?.user?.id) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const { content } = req.body;

      if (!content?.trim()) {
        return res.status(400).json({ message: 'Content is required' });
      }

      if (content.length > 500) {
        return res
          .status(400)
          .json({ message: 'Content cannot exceed 500 characters' });
      }

      // Find the shout and check ownership
      const shout = await db.shout.findUnique({
        where: { id },
        include: { user: true },
      });

      if (!shout) {
        return res.status(404).json({ message: 'Shout not found' });
      }

      if (shout.userId !== session.user.id) {
        return res
          .status(403)
          .json({ message: 'Not authorized to edit this shout' });
      }

      // Update the shout
      const updatedShout = await db.shout.update({
        where: { id },
        data: { content },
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
          _count: {
            select: { likedBy: true },
          },
        },
      });

      return res.status(200).json({
        ...updatedShout,
        likes: updatedShout._count.likedBy,
      });
    } catch (error) {
      console.error('Edit shout error:', error);
      return res.status(500).json({ message: 'Something went wrong' });
    }
  }

  if (req.method === 'GET') {
    try {
      const shout = await db.shout.findUnique({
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
              themePalette: true,
              backgroundImage: true,
              musicUrl: true,
              buttonStyle: true,
              linksLayout: true,
            },
          },
          _count: {
            select: { likedBy: true },
          },
        },
      });

      if (!shout) {
        return res.status(404).json({ error: 'Shout not found' });
      }

      // Parse the themePalette JSON string
      const user = {
        ...shout.user,
        themePalette: JSON.parse(shout.user.themePalette),
      };

      return res.status(200).json({
        ...shout,
        likes: shout._count.likedBy,
        user,
      });
    } catch (error) {
      console.error('Get shout error:', error);
      return res.status(500).json({ error: 'Failed to fetch shout' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
