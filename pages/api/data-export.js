/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:40:40 C6T
 */
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getNextSupportMember } from '@/utils/support-team';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';
import { checkRateLimit } from '@/lib/validation';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get the current session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized - Please sign in' });
    }

    // Rate limit: 3 data exports per user per hour to prevent abuse
    const rateCheck = checkRateLimit(`data-export:${session.user.id}`, 3, 3600000);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: 'Too many data export requests. Please try again later.',
        retryAfter: Math.ceil(rateCheck.retryAfter / 1000),
      });
    }

    // Get a support agent for this export
    const supportAgent = getNextSupportMember();

    // Find user by session ID with all related data
    const user = await db.user.findUnique({
      where: {
        id: session.user.id,
      },
      include: {
        contactInfo: true,
        links: {
          orderBy: { order: 'asc' },
        },
        socialLinks: true,
        shouts: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                handle: true,
              },
            },
            _count: {
              select: {
                likedBy: true,
              },
            },
          },
        },
        accounts: {
          select: {
            id: true,
            type: true,
            provider: true,
            providerAccountId: true,
          },
        },
        announcements: true,
        alerts: true,
        likedShouts: true,
        comments: true,
        pageViews: true,
        createdGiftCodes: {
          select: {
            id: true,
            code: true,
            createdAt: true,
            isRedeemed: true,
            redeemedAt: true,
          },
        },
        redeemedGiftCodes: {
          select: {
            id: true,
            code: true,
            createdAt: true,
            redeemedAt: true,
          },
        },
      },
    });

    // Try to fetch activity logs separately (table might not exist yet)
    let activityLogs = [];
    try {
      activityLogs = await db.activityLog.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          action: true,
          category: true,
          description: true,
          metadata: true,
          device: true,
          browser: true,
          country: true,
          createdAt: true,
        },
      });
    } catch (e) {
      // Table might not exist yet - that's ok
      console.log('Activity logs table not available:', e.message);
    }

    // Log this data export request (will silently fail if table doesn't exist)
    try {
      await logActivity(
        session.user.id,
        ACTIVITY_ACTIONS.DATA_EXPORT_REQUESTED,
        ACTIVITY_CATEGORIES.SECURITY,
        { req }
      );
    } catch (e) {
      // Ignore if activity logging fails
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Format the data
    const userData = {
      profile: {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        username: user.username,
        handle: user.handle,
        bio: user.bio,
        pronouns: user.pronouns,
        image: user.image,
        isAdultContent: user.isAdultContent,
        isVerified: user.isVerified,
        isPro: user.isPro,
        hasPurchasedPro: user.hasPurchasedPro,
        isCompany: user.isCompany,
        companyName: user.companyName,
        isStaff: user.isStaff,
        isPartner: user.isPartner,
        isEarlySupporter: user.isEarlySupporter,
        isSuspended: user.isSuspended,
        themePalette: user.themePalette,
        buttonStyle: user.buttonStyle,
        linksLocation: user.linksLocation,
        linksLayout: user.linksLayout,
        totalViews: user.totalViews,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        backgroundImage: user.backgroundImage,
        musicUrl: user.musicUrl,
        profilePictureShape: user.profilePictureShape,
        headingFont: user.headingFont,
        bodyFont: user.bodyFont,
        redirectUrl: user.redirectUrl,
      },
      contactInfo: user.contactInfo,
      links: user.links,
      socialLinks: user.socialLinks,
      shouts: user.shouts.map((shout) => ({
        ...shout,
        likes: shout._count.likedBy,
      })),
      accounts: user.accounts.map((account) => ({
        id: account.id,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
      })),
      announcements: user.announcements,
      alerts: user.alerts,
      likedShouts: user.likedShouts,
      comments: user.comments,
      analytics: {
        totalViews: user.pageViews.length,
        views: user.pageViews.map((view) => ({
          timestamp: view.timestamp,
          // Remove IP and user agent for privacy
        })),
      },
      giftCodes: {
        created: user.createdGiftCodes,
        redeemed: user.redeemedGiftCodes,
      },
      activityHistory: activityLogs.map((log) => ({
        action: log.action,
        category: log.category,
        description: log.description,
        metadata: log.metadata ? JSON.parse(log.metadata) : null,
        device: log.device,
        browser: log.browser,
        country: log.country,
        timestamp: log.createdAt,
      })),
      supportAgent: {
        name: supportAgent.name,
        email: supportAgent.email,
      },
    };

    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${user.handle}-data-export.json"`
    );

    return res.status(200).json(userData);
  } catch (error) {
    console.error('Error in data export:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
