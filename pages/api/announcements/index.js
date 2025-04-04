import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    const { currentUser } = await serverAuth(req, res);

    if (req.method === 'GET') {
      const announcements = await db.announcement.findMany({
        where: {
          userId: currentUser.id,
          active: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.status(200).json(announcements);
    }

    if (req.method === 'POST') {
      const { content } = req.body;

      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: 'Invalid content' });
      }

      const announcement = await db.announcement.create({
        data: {
          content,
          userId: currentUser.id
        }
      });

      return res.status(201).json(announcement);
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Announcements API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 