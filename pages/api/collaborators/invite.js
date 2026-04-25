/**
 * POST /api/collaborators/invite
 * Send an invitation to collaborate on a page
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { sendEmail, collaboratorInviteEmail } from '@/lib/email';
import { nanoid } from 'nanoid';
import { isValidEmail } from '@/lib/validation';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { email, role = 'editor' } = req.body;

    // Validate email
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    // Validate role
    if (!['editor', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Role must be "editor" or "admin"' });
    }

    // Get the inviter's details
    const inviter = await db.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        name: true, 
        handle: true, 
        email: true,
        isPro: true,
      },
    });

    if (!inviter) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user has a handle (completed onboarding)
    if (!inviter.handle) {
      return res.status(400).json({ error: 'You need to complete your profile setup before inviting collaborators' });
    }

    // PRO feature check (optional - remove if you want it free)
    // if (!inviter.isPro) {
    //   return res.status(403).json({ error: 'Collaborators is a PRO feature' });
    // }

    // Can't invite yourself
    if (email.toLowerCase() === inviter.email?.toLowerCase()) {
      return res.status(400).json({ error: "You can't invite yourself" });
    }

    // Check if the email belongs to an existing user
    const existingUser = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, name: true },
    });

    // Check if they're already a collaborator
    if (existingUser) {
      const existingCollaborator = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: inviter.id,
            collaboratorId: existingUser.id,
          },
        },
      });

      if (existingCollaborator) {
        return res.status(400).json({ error: 'This person is already a collaborator' });
      }
    }

    // Check for existing pending invite
    const existingInvite = await db.collaboratorInvite.findFirst({
      where: {
        senderId: inviter.id,
        email: email.toLowerCase(),
        status: 'pending',
        expiresAt: { gt: new Date() },
      },
    });

    if (existingInvite) {
      return res.status(400).json({ error: 'An invitation is already pending for this email' });
    }

    // Create invitation token
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // Create the invite
    const invite = await db.collaboratorInvite.create({
      data: {
        senderId: inviter.id,
        recipientId: existingUser?.id || null,
        email: email.toLowerCase(),
        role,
        token,
        expiresAt,
      },
    });

    // Send invitation email
    const domain = process.env.NEXT_PUBLIC_DOMAIN || 'vibez.lol';
    const acceptUrl = `https://${domain}/invite/${token}`;

    const emailHtml = collaboratorInviteEmail({
      inviterName: inviter.name,
      inviterHandle: inviter.handle,
      recipientName: existingUser?.name,
      role,
      acceptUrl,
      domain,
    });

    await sendEmail({
      to: email,
      subject: `${inviter.name || inviter.handle} invited you to collaborate on Vibez`,
      html: emailHtml,
    });

    return res.status(200).json({
      success: true,
      message: 'Invitation sent',
      invite: {
        id: invite.id,
        email: invite.email,
        role: invite.role,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (error) {
    console.error('Error sending collaborator invite:', error);
    return res.status(500).json({ error: 'Failed to send invitation' });
  }
}



