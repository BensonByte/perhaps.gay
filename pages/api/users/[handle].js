import { db } from '@/lib/db';
import { getToken } from 'next-auth/jwt';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;
    const token = await getToken({ req });
    const currentUserId = token?.sub;

    if (!handle || typeof handle !== 'string') {
      return res.status(404).json({ message: 'Invalid handle' });
    }

    // Convert handle to lowercase for case-insensitive lookup
    const lowerHandle = handle.toLowerCase();

    const user = await db.user.findFirst({
      where: {
        handle: {
          equals: lowerHandle,
          mode: 'insensitive',
        },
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
        themePalette: true,
        buttonStyle: true,
        linksLocation: true,
        totalViews: true,
        createdAt: true,
        updatedAt: true,
        contactInfo: true,
        redirectUrl: true,
        backgroundImage: true,
        musicUrl: true,
        profilePictureShape: true,
        headingFont: true,
        bodyFont: true,
        // Include relations
        links: {
          where: { archived: false },
          orderBy: { order: 'asc' },
        },
        socialLinks: true,
        shouts: {
          orderBy: { createdAt: 'desc' },
          include: {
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
            likedBy: currentUserId
              ? {
                  where: { userId: currentUserId },
                }
              : undefined,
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
      return res.status(404).json({ message: 'User not found' });
    }

    // Transform shouts to include hasLiked
    const transformedShouts = user.shouts.map((shout) => ({
      ...shout,
      hasLiked: shout.likedBy?.length > 0,
      likes: shout._count.likedBy,
    }));

    // Remove likedBy and _count from the response since we've transformed it
    const transformedUser = {
      ...user,
      shouts: transformedShouts.map(({ likedBy, _count, ...shout }) => shout),
    };

    return res.status(200).json(transformedUser);
  } catch (error) {
    console.log(error);
    return res.status(404).json({ message: 'User not found' });
  }
}
