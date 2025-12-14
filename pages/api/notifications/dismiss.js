import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!currentUser) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { noticeId } = req.body;

    if (!noticeId) {
      return res.status(400).json({ error: 'Notice ID is required' });
    }

    // Check if alert already exists
    const existingAlert = await db.userAlert.findFirst({
      where: {
        userId: currentUser.id,
        type: noticeId,
      },
    });

    if (existingAlert) {
      // Update existing alert to dismissed
      await db.userAlert.update({
        where: { id: existingAlert.id },
        data: { dismissed: true },
      });
    } else {
      // Create new dismissed alert
      await db.userAlert.create({
        data: {
          userId: currentUser.id,
          type: noticeId,
          message: `User dismissed notice: ${noticeId}`,
          dismissed: true,
        },
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error dismissing notification:', error);
    return res.status(500).json({ error: 'Failed to dismiss notification' });
  }
}
