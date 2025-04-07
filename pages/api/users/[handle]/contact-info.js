import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;

    if (!handle || typeof handle !== 'string') {
      return res.status(404).json({ message: 'Invalid handle' });
    }

    // First find the user by handle
    const user = await db.user.findFirst({
      where: {
        handle: handle.toLowerCase(),
      },
      select: {
        id: true,
        contactInfo: {
          select: {
            id: true,
            email: true,
            phone: true,
            location: true,
            website: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user.contactInfo || {});
  } catch (error) {
    console.error('Contact Info API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 