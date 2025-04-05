import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;
    const { suspended, reason } = req.body;

    // If suspending, require a reason
    if (suspended && !reason?.trim()) {
      return res
        .status(400)
        .json({ message: 'A reason is required for suspension' });
    }

    // Update user's suspension status
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        isSuspended: suspended,
        // If unsuspending, clear any pending alerts
        ...(suspended === false && {
          alerts: {
            updateMany: {
              where: { dismissed: false },
              data: { dismissed: true },
            },
          },
        }),
      },
      include: {
        alerts: true,
      },
    });

    // If suspending, create a suspension alert with the reason
    if (suspended) {
      await db.userAlert.create({
        data: {
          userId: id,
          type: 'violation',
          message: `Your account has been suspended.\n\nReason: ${reason}\n\nYou can submit an appeal to have your account reviewed.`,
          createdAt: new Date(),
          dismissed: false,
        },
      });
    }

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error updating suspension status:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
