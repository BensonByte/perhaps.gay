import { db } from '@/lib/db';
import { getToken } from 'next-auth/jwt';

const handleCache = new Map();
const CACHE_TTL = 60 * 1000;
const MAX_CACHE_SIZE = 500;

function pruneCache() {
  if (handleCache.size <= MAX_CACHE_SIZE) return;
  const entries = [...handleCache.entries()];
  entries.sort((a, b) => a[1].time - b[1].time);
  const toRemove = entries.length - MAX_CACHE_SIZE;
  for (let i = 0; i < toRemove; i++) {
    handleCache.delete(entries[i][0]);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;
    const token = await getToken({ req });
    const currentUserId = token?.id || token?.sub;

    if (!handle || typeof handle !== 'string') {
      return res.status(400).json({ error: 'Invalid handle format' });
    }

    const lowerHandle = handle.toLowerCase();

    const redirectHandles = ['inactiveben', 'benson'];
    if (redirectHandles.includes(lowerHandle)) {
      return res.status(200).json({
        redirectUrl: '/ben',
        isSpecialRedirect: true,
      });
    }

    if (!currentUserId) {
      const entry = handleCache.get(lowerHandle);
      if (entry && Date.now() - entry.time < CACHE_TTL) {
        res.setHeader('X-Cache', 'HIT');
        res.setHeader(
          'Cache-Control',
          'public, s-maxage=60, stale-while-revalidate=30'
        );
        return res.status(200).json(entry.data);
      }
    }

    const user = await db.user.findFirst({
      where: {
        handle: lowerHandle,
      },
      select: {
        id: true,
        name: true,
        username: true,
        bio: true,
        pronouns: true,
        image: true,
        handle: true,
        isAdultContent: true,
        isVerified: true,
        isPro: true,
        hasPurchasedPro: true,
        isCompany: true,
        companyName: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        isSuspended: true,
        hideBranding: true,
        showDiscordPresence: true,
        themePalette: true,
        buttonStyle: true,
        linksLocation: true,
        linksLayout: true,
        headerLayout: true,
        discordLayout: true,
        shoutsLayout: true,
        sectionOrder: true,
        totalViews: true,
        createdAt: true,
        updatedAt: true,
        contactInfo: {
          select: {
            email: true,
            phone: true,
            location: true,
            website: true,
          },
        },
        redirectUrl: true,
        backgroundImage: true,
        musicUrl: true,
        profilePictureShape: true,
        headingFont: true,
        bodyFont: true,
        links: {
          where: { archived: false },
          orderBy: { order: 'asc' },
          select: {
            id: true,
            title: true,
            url: true,
            order: true,
            isSocial: true,
            isFeatured: true,
            clicks: true,
          },
        },
        socialLinks: {
          select: {
            id: true,
            platform: true,
            username: true,
            url: true,
          },
        },
        accounts: {
          where: { provider: 'discord' },
          select: {
            providerAccountId: true,
          },
          take: 1,
        },
        shouts: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            content: true,
            createdAt: true,
            updatedAt: true,
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                handle: true,
                headingFont: true,
                bodyFont: true,
                profilePictureShape: true,
              },
            },
            _count: {
              select: {
                likedBy: true,
              },
            },
            ...(currentUserId
              ? {
                  likedBy: {
                    where: { userId: currentUserId },
                    select: { userId: true },
                  },
                }
              : {}),
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.themePalette) {
      try {
        user.themePalette =
          typeof user.themePalette === 'string'
            ? JSON.parse(user.themePalette)
            : user.themePalette;
      } catch (e) {
        console.error('Error parsing themePalette:', e);
        user.themePalette = null;
      }
    }

    const transformedShouts = user.shouts.map((shout) => {
      const { likedBy, _count, ...rest } = shout;
      return {
        ...rest,
        hasLiked: Boolean(likedBy?.length),
        likes: _count?.likedBy || 0,
      };
    });

    const discordId =
      user.showDiscordPresence && user.accounts?.[0]?.providerAccountId
        ? user.accounts[0].providerAccountId
        : null;

    const transformedUser = {
      ...user,
      shouts: transformedShouts,
      themePalette: user.themePalette || {},
      buttonStyle: user.buttonStyle || 'default',
      linksLocation: user.linksLocation || 'bottom',
      linksLayout: user.linksLayout || 'list',
      headerLayout: user.headerLayout || 'centered',
      discordLayout: user.discordLayout || 'full',
      shoutsLayout: user.shoutsLayout || 'feed',
      sectionOrder: user.sectionOrder
        ? typeof user.sectionOrder === 'string'
          ? JSON.parse(user.sectionOrder)
          : user.sectionOrder
        : [
            { id: 'header', visible: true },
            { id: 'discord', visible: true },
            { id: 'shouts', visible: true },
            { id: 'links', visible: true },
            { id: 'contact', visible: true },
          ],
      totalViews: user.totalViews || 0,
      links: user.links || [],
      socialLinks: user.socialLinks || [],
      contactInfo: user.contactInfo || null,
      redirectUrl: user.redirectUrl || null,
      discordId: discordId,
    };

    delete transformedUser.accounts;

    if (!currentUserId) {
      handleCache.set(lowerHandle, { data: transformedUser, time: Date.now() });
      pruneCache();
      res.setHeader('X-Cache', 'MISS');
      res.setHeader(
        'Cache-Control',
        'public, s-maxage=60, stale-while-revalidate=30'
      );
    }

    return res.status(200).json(transformedUser);
  } catch (error) {
    console.error('Error in [handle].js:', error);
    return res
      .status(500)
      .json({ error: 'Internal server error', details: error.message });
  }
}
