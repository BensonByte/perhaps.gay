/**
 * DELETE /api/collaborators/invites/[id]
 * Cancel a pending invitation
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'Invite ID is required' });
    }

    // Find the invite
    const invite = await db.collaboratorInvite.findUnique({
      where: { id },
    });

    if (!invite) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    // Only the sender can cancel an invite
    if (invite.senderId !== session.user.id) {
      return res.status(403).json({ error: 'You can only cancel invitations you sent' });
    }

    if (invite.status !== 'pending') {
      return res.status(400).json({ error: `This invitation is already ${invite.status}` });
    }

    // Delete the invite
    await db.collaboratorInvite.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: 'Invitation cancelled',
    });
  } catch (error) {
    console.error('Error cancelling invite:', error);
    return res.status(500).json({ error: 'Failed to cancel invitation' });
  }
}



