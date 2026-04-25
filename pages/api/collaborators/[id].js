/**
 * DELETE /api/collaborators/[id] - Remove a collaborator or leave a page
 * PATCH /api/collaborators/[id] - Update collaborator role
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { sendEmail, collaboratorRemovedEmail } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'DELETE' && req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Handle PATCH - Update role
  if (req.method === 'PATCH') {
    try {
      const session = await getServerSession(req, res, authOptions);
      if (!session?.user?.id) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { id } = req.query;
      const { role } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Collaborator ID is required' });
      }

      if (!role || !['editor', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Role must be "editor" or "admin"' });
      }

      // Find the collaboration
      const collaboration = await db.collaborator.findUnique({
        where: { id },
      });

      if (!collaboration) {
        return res.status(404).json({ error: 'Collaboration not found' });
      }

      // Only page owner can change roles
      if (collaboration.pageOwnerId !== session.user.id) {
        return res.status(403).json({ error: 'Only the page owner can change roles' });
      }

      // Update the role
      const updated = await db.collaborator.update({
        where: { id },
        data: { role },
      });

      return res.status(200).json({
        success: true,
        collaborator: updated,
      });
    } catch (error) {
      console.error('Error updating collaborator role:', error);
      return res.status(500).json({ error: 'Failed to update role' });
    }
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'Collaborator ID is required' });
    }

    // Find the collaboration
    const collaboration = await db.collaborator.findUnique({
      where: { id },
      include: {
        pageOwner: {
          select: { id: true, name: true, handle: true, email: true },
        },
        collaborator: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!collaboration) {
      return res.status(404).json({ error: 'Collaboration not found' });
    }

    // Check permissions:
    // - Page owner can remove any collaborator
    // - Collaborator can remove themselves (leave)
    const isPageOwner = collaboration.pageOwnerId === session.user.id;
    const isCollaborator = collaboration.collaboratorId === session.user.id;

    if (!isPageOwner && !isCollaborator) {
      return res.status(403).json({ error: 'You do not have permission to remove this collaborator' });
    }

    // Delete the collaboration
    await db.collaborator.delete({
      where: { id },
    });

    // Send notification email
    const domain = process.env.NEXT_PUBLIC_DOMAIN || 'vibez.lol';

    if (isPageOwner && collaboration.collaborator.email) {
      // Owner removed collaborator - notify the collaborator
      const emailHtml = collaboratorRemovedEmail({
        collaboratorName: collaboration.collaborator.name,
        ownerName: collaboration.pageOwner.name,
        ownerHandle: collaboration.pageOwner.handle,
        domain,
      });

      await sendEmail({
        to: collaboration.collaborator.email,
        subject: `You've been removed as a collaborator`,
        html: emailHtml,
      });
    }
    // If collaborator left on their own, we don't send an email (they know they left)

    return res.status(200).json({
      success: true,
      message: isPageOwner ? 'Collaborator removed' : 'You have left this page',
    });
  } catch (error) {
    console.error('Error removing collaborator:', error);
    return res.status(500).json({ error: 'Failed to remove collaborator' });
  }
}



