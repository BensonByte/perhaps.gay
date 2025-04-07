import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { linkId } = req.query;

    if (!linkId) {
      return res.status(400).json({ error: 'Link ID is required' });
    }

    // Update the link's click count
    const updatedLink = await db.link.update({
      where: {
        id: linkId
      },
      data: {
        clicks: {
          increment: 1
        },
        updatedAt: new Date(),
      },
      select: {
        id: true,
        clicks: true,
        updatedAt: true,
      },
    });

    return res.status(200).json(updatedLink);
  } catch (error) {
    console.error('Error registering click:', error);
    return res.status(500).json({ error: 'Failed to register click' });
  }
} 