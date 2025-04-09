import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    const shout = await db.shout.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            handle: true,
            image: true,
            headingFont: true,
            bodyFont: true,
            themePalette: true,
            backgroundImage: true,
            profilePictureShape: true,
            musicUrl: true,
          },
        },
      },
    });

    if (!shout) {
      return res.status(404).json({ error: 'Shout not found' });
    }

    return res.status(200).json(shout);
  } catch (error) {
    console.error('Fetch shout error:', error);
    return res.status(500).json({ error: 'Something went wrong' });
  }
}
