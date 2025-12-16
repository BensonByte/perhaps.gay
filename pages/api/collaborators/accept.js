/**
 * POST /api/collaborators/accept
 * Accept an invitation to collaborate on a page
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { sendEmail, collaboratorAddedEmail } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized - Please sign in first' });
    }

    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Invitation token is required' });
    }

    // Find the invite
    const invite = await db.collaboratorInvite.findUnique({
      where: { token },
      include: {
        sender: {
          select: { id: true, name: true, handle: true, email: true },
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
      // Mark as expired
      await db.collaboratorInvite.update({
        where: { id: invite.id },
        data: { status: 'expired' },
      });
      return res.status(400).json({ error: 'This invitation has expired' });
    }

    // Get current user's email
    const currentUser = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true },
    });

    // Verify the invite is for this user (by email)
    if (currentUser.email?.toLowerCase() !== invite.email.toLowerCase()) {
      return res.status(403).json({ 
        error: 'This invitation was sent to a different email address',
        inviteEmail: invite.email,
      });
    }

    // Can't be a collaborator on your own page
    if (invite.senderId === session.user.id) {
      return res.status(400).json({ error: "You can't collaborate on your own page" });
    }

    // Check if already a collaborator
    const existingCollaborator = await db.collaborator.findUnique({
      where: {
        pageOwnerId_collaboratorId: {
          pageOwnerId: invite.senderId,
          collaboratorId: session.user.id,
        },
      },
    });

    if (existingCollaborator) {
      // Update invite status anyway
      await db.collaboratorInvite.update({
        where: { id: invite.id },
        data: { status: 'accepted', recipientId: session.user.id },
      });
      return res.status(400).json({ error: 'You are already a collaborator on this page' });
    }

    // Create the collaboration
    const collaborator = await db.collaborator.create({
      data: {
        pageOwnerId: invite.senderId,
        collaboratorId: session.user.id,
        role: invite.role,
      },
    });

    // Update invite status
    await db.collaboratorInvite.update({
      where: { id: invite.id },
      data: { 
        status: 'accepted',
        recipientId: session.user.id,
      },
    });

    // Notify the page owner
    if (invite.sender.email) {
      const domain = process.env.NEXT_PUBLIC_DOMAIN || 'vibez.lol';
      const emailHtml = collaboratorAddedEmail({
        ownerName: invite.sender.name,
        collaboratorName: currentUser.name,
        collaboratorEmail: currentUser.email,
        role: invite.role,
        domain,
      });

      await sendEmail({
        to: invite.sender.email,
        subject: `${currentUser.name || currentUser.email} is now a collaborator on your page`,
        html: emailHtml,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'You are now a collaborator',
      collaborator: {
        id: collaborator.id,
        pageOwner: {
          id: invite.sender.id,
          name: invite.sender.name,
          handle: invite.sender.handle,
        },
        role: collaborator.role,
      },
    });
  } catch (error) {
    console.error('Error accepting collaborator invite:', error);
    return res.status(500).json({ error: 'Failed to accept invitation' });
  }
}



