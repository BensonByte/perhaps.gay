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
import { uploadRawFile, getLatestExport, isR2Configured } from '@/lib/r2';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized - Please sign in' });
    }

    const rateCheck = checkRateLimit(`data-export:${session.user.id}`, 3, 3600000);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: 'Too many data export requests. Please try again later.',
        retryAfter: Math.ceil(rateCheck.retryAfter / 1000),
      });
    }

    const userId = session.user.id;
    const forceRegenerate = req.query.force === 'true';

    // Check for a cached export unless forced
    if (isR2Configured() && !forceRegenerate) {
      try {
        const cached = await getLatestExport(userId);
        if (cached) {
          return res.status(200).json({
            downloadUrl: cached.url,
            cached: true,
            generatedAt: new Date(cached.timestamp).toISOString(),
            expiresAt: new Date(cached.timestamp + 30 * 24 * 60 * 60 * 1000).toISOString(),
          });
        }
      } catch (e) {
        console.error('Failed to check cached export:', e.message);
      }
    }

    const supportAgent = getNextSupportMember();

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        contactInfo: true,
        links: { orderBy: { order: 'asc' } },
        socialLinks: true,
        shouts: {
          include: {
            user: {
              select: { id: true, name: true, image: true, handle: true },
            },
            _count: { select: { likedBy: true } },
          },
        },
        accounts: {
          select: { id: true, type: true, provider: true, providerAccountId: true },
        },
        announcements: true,
        alerts: true,
        likedShouts: true,
        comments: true,
        pageViews: true,
        createdGiftCodes: {
          select: { id: true, code: true, createdAt: true, isRedeemed: true, redeemedAt: true },
        },
        redeemedGiftCodes: {
          select: { id: true, code: true, createdAt: true, redeemedAt: true },
        },
      },
    });

    let activityLogs = [];
    try {
      activityLogs = await db.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, action: true, category: true, description: true,
          metadata: true, device: true, browser: true, country: true, createdAt: true,
        },
      });
    } catch (e) {
      console.log('Activity logs table not available:', e.message);
    }

    try {
      await logActivity(userId, ACTIVITY_ACTIONS.DATA_EXPORT_REQUESTED, ACTIVITY_CATEGORIES.SECURITY, { req });
    } catch (e) {}

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = {
      exportMetadata: {
        generatedAt: new Date().toISOString(),
        userId: user.id,
        handle: user.handle,
      },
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

    const jsonString = JSON.stringify(userData, null, 2);

    if (isR2Configured()) {
      try {
        const timestamp = Date.now();
        const key = `users/${userId}/exports/export-${timestamp}.json`;
        const buffer = Buffer.from(jsonString, 'utf-8');

        const { url } = await uploadRawFile(buffer, key, 'application/json');

        return res.status(200).json({
          downloadUrl: url,
          cached: false,
          generatedAt: new Date(timestamp).toISOString(),
          expiresAt: new Date(timestamp + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
      } catch (uploadError) {
        console.error('R2 upload failed, falling back to direct response:', uploadError.message);
      }
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${user.handle}-data-export.json"`);
    return res.status(200).json(userData);
  } catch (error) {
    console.error('Error in data export:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
