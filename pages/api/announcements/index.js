// fixed 4/7/2025

import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Check if userId is provided in query params (for public profile viewing)
      const { userId } = req.query;

      if (userId) {
        // Public request - get announcements for a specific user
        const announcements = await db.announcement.findMany({
          where: {
            userId: userId,
            active: true
          },
          orderBy: {
            createdAt: 'desc'
          },
          select: {
            id: true,
            content: true,
            active: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        return res.status(200).json(announcements);
      } else {
        // Private request - get current user's announcements
        try {
          const { currentUser } = await serverAuth(req, res);
          const announcements = await db.announcement.findMany({
            where: {
              userId: currentUser.id,
              active: true
            },
            orderBy: {
              createdAt: 'desc'
            },
            select: {
              id: true,
              content: true,
              active: true,
              createdAt: true,
              updatedAt: true,
            },
          });

          return res.status(200).json(announcements);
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

      const announcement = await db.announcement.create({
        data: {
          content,
          userId: currentUser.id,
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        select: {
          id: true,
          content: true,
          active: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return res.status(201).json(announcement);
    }

    return res.status(405).end();
  } catch (error) {
    console.error('Announcements API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 