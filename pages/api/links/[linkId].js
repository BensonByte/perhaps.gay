/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 03:30:00 C0T
 */
import { db } from '@/lib/db';
import { isAdultContentUrl } from '@/utils/helpers';
import serverAuth from '@/lib/serverAuth';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';

// Input validation helpers
const validateString = (value, fieldName, minLength = 1, maxLength = 500) => {
  if (typeof value !== 'string') {
    throw new Error(`${fieldName} must be a string`);
  }
  if (value.length < minLength || value.length > maxLength) {
    throw new Error(
      `${fieldName} must be between ${minLength} and ${maxLength} characters`
    );
  }
  return value.trim();
};

const validateUrl = (url) => {
  try {
    const parsed = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Invalid URL protocol');
    }
    return url;
  } catch {
    throw new Error('Invalid URL format');
  }
};

const validateBoolean = (value, fieldName) => {
  if (typeof value !== 'boolean') {
    throw new Error(`${fieldName} must be a boolean`);
  }
  return value;
};

export default async function handler(req, res) {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Authenticate user first
    const { currentUser } = await serverAuth(req, res);

    const { linkId } = req.query;
    const { targetUserId } = req.body || {};

    // Validate linkId format (should be a CUID)
    if (
      !linkId ||
      typeof linkId !== 'string' ||
      linkId.length < 20 ||
      linkId.length > 30
    ) {
      return res.status(400).json({ error: 'Invalid link ID format' });
    }

    // Fetch the link and verify ownership
    const existingLink = await db.link.findUnique({
      where: { id: linkId },
      select: { id: true, userId: true },
    });

    if (!existingLink) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Determine if acting as collaborator
    let effectiveUserId = currentUser.id;
    let isCollaborator = false;

    if (targetUserId && targetUserId !== currentUser.id) {
      // Check if user is a collaborator on the target page
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: currentUser.id,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'You are not a collaborator on this page' });
      }

      effectiveUserId = targetUserId;
      isCollaborator = true;
    }

    // CRITICAL: Verify the user owns this link OR is a collaborator
    if (existingLink.userId !== effectiveUserId) {
      // Log potential attack attempt
      console.warn(
        `[SECURITY] User ${currentUser.id} attempted to modify link ${linkId} owned by ${existingLink.userId}`
      );
      return res
        .status(403)
        .json({ error: 'You do not have permission to modify this link' });
    }

    if (req.method === 'PATCH') {
      const { newTitle, newUrl, archived, isFeatured, scheduledStart, scheduledEnd } = req.body;

      // Build update data object with validation
      const updateData = {};

      if (newTitle !== undefined) {
        updateData.title = validateString(newTitle, 'Title', 1, 100);
      }

      if (newUrl !== undefined) {
        updateData.url = validateUrl(newUrl);

        // Check if URL is from an adult content domain
        if (isAdultContentUrl(newUrl)) {
          const targetUser = await db.user.findUnique({
            where: { id: effectiveUserId },
            select: { isAdultContent: true },
          });
          if (!targetUser?.isAdultContent) {
            await db.user.update({
              where: { id: effectiveUserId },
              data: { isAdultContent: true },
            });
          }
        }
      }

      if (archived !== undefined) {
        updateData.archived = validateBoolean(archived, 'archived');
      }

      if (isFeatured !== undefined) {
        updateData.isFeatured = validateBoolean(isFeatured, 'isFeatured');
      }

      // Handle scheduling (PRO feature)
      if (scheduledStart !== undefined || scheduledEnd !== undefined) {
        // Check if user is PRO
        const targetUser = await db.user.findUnique({
          where: { id: effectiveUserId },
          select: { hasPurchasedPro: true },
        });
        
        if (!targetUser?.hasPurchasedPro) {
          return res.status(403).json({ error: 'Link scheduling is a PRO feature' });
        }

        if (scheduledStart !== undefined) {
          updateData.scheduledStart = scheduledStart ? new Date(scheduledStart) : null;
        }
        if (scheduledEnd !== undefined) {
          updateData.scheduledEnd = scheduledEnd ? new Date(scheduledEnd) : null;
        }

        // Validate date range
        if (updateData.scheduledStart && updateData.scheduledEnd) {
          if (updateData.scheduledStart >= updateData.scheduledEnd) {
            return res.status(400).json({ error: 'End date must be after start date' });
          }
        }
      }

      // Only update if there's something to update
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      const updatedLink = await db.link.update({
        where: { id: linkId },
        data: updateData,
        select: {
          id: true,
          title: true,
          url: true,
          archived: true,
          isFeatured: true,
          clicks: true,
          order: true,
          isSocial: true,
          scheduledStart: true,
          scheduledEnd: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Log activity based on what was updated
      const collaboratorNote = isCollaborator ? ' (by collaborator)' : '';
      if (archived !== undefined) {
        await logActivity(
          effectiveUserId,
          archived ? ACTIVITY_ACTIONS.LINK_ARCHIVED : ACTIVITY_ACTIONS.LINK_UNARCHIVED,
          ACTIVITY_CATEGORIES.LINKS,
          {
            description: `${archived ? 'Archived' : 'Unarchived'} link "${updatedLink.title || updatedLink.url}"${collaboratorNote}`,
            metadata: { linkId, title: updatedLink.title, collaboratorId: isCollaborator ? currentUser.id : null },
            req,
          }
        );
      } else {
        await logActivity(effectiveUserId, ACTIVITY_ACTIONS.LINK_UPDATED, ACTIVITY_CATEGORIES.LINKS, {
          description: `Updated link "${updatedLink.title || updatedLink.url}"${collaboratorNote}`,
          metadata: { linkId, title: updatedLink.title, collaboratorId: isCollaborator ? currentUser.id : null },
          req,
        });
      }

      return res.status(200).json({
        ...updatedLink,
        isAdultContent: newUrl ? isAdultContentUrl(newUrl) : false,
      });
    }

    if (req.method === 'DELETE') {
      // Get link info before deleting for logging
      const linkToDelete = await db.link.findUnique({
        where: { id: linkId },
        select: { title: true, url: true },
      });

      await db.link.delete({
        where: { id: linkId },
      });

      // Log activity
      const collaboratorNote = isCollaborator ? ' (by collaborator)' : '';
      await logActivity(effectiveUserId, ACTIVITY_ACTIONS.LINK_DELETED, ACTIVITY_CATEGORIES.LINKS, {
        description: `Deleted link "${linkToDelete?.title || linkToDelete?.url}"${collaboratorNote}`,
        metadata: { linkId, title: linkToDelete?.title, collaboratorId: isCollaborator ? currentUser.id : null },
        req,
      });

      return res.status(200).json({ success: true, message: 'Link deleted' });
    }
  } catch (error) {
    console.error('[API Error] links/[linkId]:', error.message);

    // Don't expose internal errors to client
    if (error.message === 'Not signed in') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Return validation errors
    if (
      error.message.includes('must be') ||
      error.message.includes('Invalid')
    ) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(500).json({ error: 'An error occurred' });
  }
}
