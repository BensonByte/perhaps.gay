import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    const { currentUser } = await serverAuth(req, res);
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid ID' });
    }

    if (req.method === 'DELETE') {
      const announcement = await db.announcement.findUnique({
        where: {
          id: id
        }
      });

      if (!announcement) {
        return res.status(404).json({ error: 'Announcement not found' });
      }

      if (announcement.userId !== currentUser.id) {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      await db.announcement.delete({
        where: {
          id: id
        }
      });

      return res.status(204).end();
    }

    if (req.method === 'PATCH') {
      const { content, active } = req.body;

      const announcement = await db.announcement.findUnique({
        where: {
          id: id
        }
      });

      if (!announcement) {
        return res.status(404).json({ error: 'Announcement not found' });
      }

      if (announcement.userId !== currentUser.id) {
        return res.status(403).json({ error: 'Unauthorized' });
      }

      const updatedAnnouncement = await db.announcement.update({
        where: {
          id: id
        },
        data: {
          content: content !== undefined ? content : announcement.content,
          active: active !== undefined ? active : announcement.active
        }
      });

      return res.status(200).json(updatedAnnouncement);
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Announcement API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 