/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:12:49 C9T
 */
import serverAuth from '@/lib/serverAuth';
import { db } from '@/lib/db';
import { isAdultContentUrl } from '@/utils/helpers';
import { isValidUrl, sanitizeString, isValidId } from '@/lib/validation';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET' && req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (req.method === 'POST') {
      const { currentUser } = await serverAuth(req, res);
      const { title, url, isSocial, targetUserId } = req.body;

      // Determine if editing own page or collaborator's page
      let effectiveUserId = currentUser.id;
      let targetUser = currentUser;

      if (targetUserId && targetUserId !== currentUser.id) {
        // Check if user is a collaborator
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
        targetUser = await db.user.findUnique({
          where: { id: targetUserId },
          select: { id: true, hasPurchasedPro: true, isAdultContent: true },
        });
      }

      // Validate required fields
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'URL is required' });
      }

      // Validate URL format
      if (!isValidUrl(url)) {
        return res.status(400).json({ error: 'Invalid URL format' });
      }

      // Sanitize title
      const sanitizedTitle = title ? sanitizeString(title, 200) : '';

      // Check if URL is from an adult content domain
      if (isAdultContentUrl(url)) {
        // Update user's adult content setting if not already set
        if (!targetUser.isAdultContent) {
          await db.user.update({
            where: { id: effectiveUserId },
            data: { isAdultContent: true },
          });
        }
      }

      // Check links limit for free users
      if (!targetUser.hasPurchasedPro) {
        const linksCount = await db.link.count({
          where: {
            userId: effectiveUserId,
            isSocial: Boolean(isSocial),
            archived: false,
          },
        });

        if (linksCount >= 5) {
          const linkType = isSocial ? 'social' : 'regular';
          return res.status(200).json({
            status: 'LIMIT_REACHED',
            message: `Free users can only have up to 5 ${linkType} links. Upgrade to PRO for unlimited links!`,
          });
        }
      }

      // Get the current highest order number
      const lastLink = await db.link.findFirst({
        where: { userId: effectiveUserId },
        orderBy: { order: 'desc' },
      });

      const order = lastLink ? lastLink.order + 1 : 0;

      const link = await db.link.create({
        data: {
          title: sanitizedTitle,
          url,
          order,
          userId: effectiveUserId,
          isSocial: Boolean(isSocial),
        },
      });

      // Log activity
      await logActivity(effectiveUserId, ACTIVITY_ACTIONS.LINK_CREATED, ACTIVITY_CATEGORIES.LINKS, {
        description: `Added link "${sanitizedTitle || url}"${targetUserId ? ' (by collaborator)' : ''}`,
        metadata: { linkId: link.id, title: sanitizedTitle, isSocial: Boolean(isSocial), collaboratorId: targetUserId ? currentUser.id : null },
        req,
      });

      return res.status(200).json({
        status: 'SUCCESS',
        data: link,
        isAdultContent: isAdultContentUrl(url),
      });
    }

    if (req.method === 'GET') {
      const { userId } = req.query;

      // Validate userId if provided
      if (userId) {
        if (typeof userId !== 'string' || !isValidId(userId)) {
          return res.status(400).json({ error: 'Invalid user ID format' });
        }

        // Verify the user exists and get their links
        // Only return non-archived links for public queries
        const user = await db.user.findUnique({
          where: { id: userId },
          select: { id: true, isSuspended: true },
        });

        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }

        // Don't return links for suspended users
        if (user.isSuspended) {
          return res.status(403).json({ error: 'User is suspended' });
        }

        const links = await db.link.findMany({
          where: {
            userId,
            archived: false, // Only return non-archived links publicly
          },
          select: {
            id: true,
            title: true,
            url: true,
            order: true,
            isSocial: true,
            clicks: true,
            // Don't include sensitive fields for public queries
          },
          orderBy: {
            order: 'asc',
          },
        });

        return res.status(200).json(links);
      }

      // If no userId, require authentication and return current user's links
      try {
        const { currentUser } = await serverAuth(req, res);
        
        const links = await db.link.findMany({
          where: {
            userId: currentUser.id,
          },
          orderBy: {
            order: 'asc',
          },
        });

        return res.status(200).json(links);
      } catch {
        return res.status(401).json({ error: 'Authentication required' });
      }
    }

    if (req.method === 'PUT') {
      const { currentUser } = await serverAuth(req, res);
      const { links, targetUserId } = req.body;

      // Determine if editing own page or collaborator's page
      let effectiveUserId = currentUser.id;

      if (targetUserId && targetUserId !== currentUser.id) {
        // Check if user is a collaborator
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
      }

      // Validate the links array
      if (!Array.isArray(links)) {
        return res.status(400).json({ error: 'Links must be an array' });
      }

      // Validate each link in the array
      for (const link of links) {
        if (!link.id || typeof link.id !== 'string' || !isValidId(link.id)) {
          return res.status(400).json({ error: 'Invalid link ID' });
        }
        if (typeof link.order !== 'number' || link.order < 0) {
          return res.status(400).json({ error: 'Invalid link order' });
        }
      }

      // Verify all links belong to the effective user before updating
      const linkIds = links.map((l) => l.id);
      const existingLinks = await db.link.findMany({
        where: {
          id: { in: linkIds },
          userId: effectiveUserId,
        },
        select: { id: true },
      });

      if (existingLinks.length !== linkIds.length) {
        return res.status(403).json({ 
          error: 'Cannot update links that do not belong to this page' 
        });
      }

      // Update each link's order in a transaction
      await db.$transaction(
        links.map(({ id, order }) =>
          db.link.update({
            where: {
              id,
              userId: effectiveUserId,
            },
            data: { order },
          })
        )
      );

      // Log activity
      await logActivity(effectiveUserId, ACTIVITY_ACTIONS.LINKS_REORDERED, ACTIVITY_CATEGORIES.LINKS, {
        metadata: { count: links.length, collaboratorId: targetUserId ? currentUser.id : null },
        req,
      });

      return res.status(200).json({ 
        message: 'Links order updated successfully' 
      });
    }
  } catch (error) {
    console.error('Links API error:', error);
    
    if (error.message === 'Not signed in') {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    return res.status(500).json({ error: 'Internal server error' });
  }
}
