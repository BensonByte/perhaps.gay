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
      // Verify the announcement belongs to the user
      const announcement = await db.announcement.findUnique({
        where: { id },
        select: { userId: true },
      });

      if (!announcement) {
        return res.status(404).json({ error: 'Announcement not found' });
      }

      if (announcement.userId !== token.sub) {
        return res
          .status(403)
          .json({ error: 'Not authorized to delete this announcement' });
      }

      // Delete the announcement
      await db.announcement.delete({
        where: { id },
      });

      return res
        .status(200)
        .json({ message: 'Announcement deleted successfully' });
    } catch (error) {
      console.error('Failed to delete announcement:', error);
      return res.status(500).json({ error: 'Failed to delete announcement' });
    }
  }

  if (req.method === 'PATCH') {
    const { content, active } = req.body;

    const announcement = await db.announcement.findUnique({
      where: {
        id: id,
      },
    });

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    if (announcement.userId !== token.sub) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedAnnouncement = await db.announcement.update({
      where: {
        id: id,
      },
      data: {
        content: content !== undefined ? content : announcement.content,
        active: active !== undefined ? active : announcement.active,
      },
    });

    return res.status(200).json(updatedAnnouncement);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
