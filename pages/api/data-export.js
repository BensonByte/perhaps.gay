import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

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

    // Find user by session ID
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
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get analytics data
    const views = await db.pageView.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        timestamp: 'desc',
      },
    });

    // Format the data
    const userData = {
      profile: {
        id: user.id,
        name: user.name,
        email: user.email,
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
        totalViews: user.totalViews,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      contactInfo: user.contactInfo,
      links: user.links,
      socialLinks: user.socialLinks,
      shouts: user.shouts.map((shout) => ({
        ...shout,
        likes: shout._count.likedBy,
      })),
      analytics: {
        totalViews: views.length,
        views: views.map((view) => ({
          timestamp: view.timestamp,
          userAgent: view.userAgent,
          ipAddress: view.ipAddress,
        })),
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
