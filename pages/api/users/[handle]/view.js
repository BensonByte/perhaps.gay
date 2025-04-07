import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { handle } = req.query;

    if (!handle) {
      return res.status(400).json({ error: 'Handle is required' });
    }

    // Find the user with case-insensitive handle using LOWER() function
    const user = await db.user.findFirst({
      where: {
        handle: handle.toLowerCase()
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Then increment their views using their exact ID
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        totalViews: {
          increment: 1,
        },
        updatedAt: new Date(), // Update the timestamp
      },
      select: {
        totalViews: true,
      },
    });

    return res.status(200).json({ totalViews: updatedUser.totalViews });
  } catch (error) {
    console.error('View increment error:', error);
    return res.status(500).json({ 
      error: 'Failed to increment view count',
      details: error.message
    });
  }
}
