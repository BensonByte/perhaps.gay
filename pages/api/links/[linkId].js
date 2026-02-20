import { db } from '@/lib/db';
import { isAdultContentUrl } from '@/utils/helpers';
import serverAuth from '@/lib/serverAuth';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';
import { apiError } from '@/lib/api-response';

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
    const { currentUser } = await serverAuth(req, res);

    const { linkId } = req.query;
    const { targetUserId } = req.body || {};

    if (
      !linkId ||
      typeof linkId !== 'string' ||
      linkId.length < 20 ||
      linkId.length > 30
    ) {
      return res.status(400).json({ error: 'Invalid link ID format' });
    }

    const existingLink = await db.link.findUnique({
      where: { id: linkId },
      select: { id: true, userId: true },
    });

    if (!existingLink) {
      return res.status(404).json({ error: 'Link not found' });
    }

    let effectiveUserId = currentUser.id;
    let isCollaborator = false;

    if (targetUserId && targetUserId !== currentUser.id) {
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

    // ownership/collaborator check — don't let users modify others' links
    if (existingLink.userId !== effectiveUserId) {
      // possible unauthorized access attempt
      console.warn(
        `[SECURITY] User ${currentUser.id} attempted to modify link ${linkId} owned by ${existingLink.userId}`
      );
      return res
        .status(403)
        .json({ error: 'You do not have permission to modify this link' });
    }

    if (req.method === 'PATCH') {
      const { newTitle, newUrl, archived, isFeatured, scheduledStart, scheduledEnd } = req.body;

      const updateData = {};

      if (newTitle !== undefined) {
        updateData.title = validateString(newTitle, 'Title', 1, 100);
      }

      if (newUrl !== undefined) {
        updateData.url = validateUrl(newUrl);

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

      if (scheduledStart !== undefined || scheduledEnd !== undefined) {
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

        if (updateData.scheduledStart && updateData.scheduledEnd) {
          if (updateData.scheduledStart >= updateData.scheduledEnd) {
            return res.status(400).json({ error: 'End date must be after start date' });
          }
        }
      }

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
      const linkToDelete = await db.link.findUnique({
        where: { id: linkId },
        select: { title: true, url: true },
      });

      await db.link.delete({
        where: { id: linkId },
      });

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

    // don't leak internal details to the client
    if (error.message === 'Not signed in') {
      return apiError(res, 401, 'Unauthorized', { code: 'UNAUTHORIZED' });
    }

    if (
      error.message.includes('must be') ||
      error.message.includes('Invalid')
    ) {
      return apiError(res, 400, error.message, { code: 'VALIDATION_ERROR' });
    }

    return apiError(res, 500, 'An error occurred', { code: 'INTERNAL_ERROR' });
  }
}
