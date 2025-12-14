import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!currentUser) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { noticeId } = req.query;

    if (!noticeId) {
      return res.status(400).json({ error: 'Notice ID is required' });
    }

    // Check if user has dismissed this notice
    const existingAlert = await db.userAlert.findFirst({
      where: {
        userId: currentUser.id,
        type: noticeId,
      },
    });

    return res.status(200).json({
      dismissed: existingAlert?.dismissed || false,
      noticeId,
    });
  } catch (error) {
    console.error('Error checking notification:', error);
    return res.status(500).json({ error: 'Failed to check notification' });
  }
}
