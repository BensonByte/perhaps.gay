import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getNextSupportMember } from '@/utils/support-team';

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
