/**
 * GET /api/collaborators/invite-details
 * Get details of an invitation by token (public)
 */
import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const invite = await db.collaboratorInvite.findUnique({
      where: { token },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            handle: true,
            image: true,
          },
        },
      },
    });

    if (!invite) {
      return res.status(404).json({ error: 'Invitation not found' });
    }

    if (invite.status !== 'pending') {
      return res.status(400).json({ error: `This invitation has already been ${invite.status}` });
    }

    if (invite.expiresAt < new Date()) {
      return res.status(400).json({ error: 'This invitation has expired' });
    }

    return res.status(200).json({
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      sender: invite.sender,
    });
  } catch (error) {
    console.error('Error fetching invite details:', error);
    return res.status(500).json({ error: 'Failed to fetch invitation' });
  }
}



