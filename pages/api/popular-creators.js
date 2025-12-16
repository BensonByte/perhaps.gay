/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/15/25 17:47:06 C4T
 */
import prisma from '@/lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Follower counts for vetted creators (in millions/thousands)
    const followerCounts = {
      gio: 1925000,
      paul: 3059000,
      ilyaugust: 371000,
      thoughtaken: 5430000,
      ben: 528000,
    };

    // Sort handles by follower count
    const vettedHandles = Object.entries(followerCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([handle]) => handle);

    // Get creators in order of follower count
    const popularCreators = await prisma.user.findMany({
      where: {
        handle: {
          in: vettedHandles,
        },
      },
      select: {
        name: true,
        handle: true,
        image: true,
        bio: true,
        isVerified: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        profilePictureShape: true,
        totalViews: true,
      },
    });

    // Sort creators to match the follower count order and add follower counts
    const sortedCreators = popularCreators
      .sort(
        (a, b) =>
          vettedHandles.indexOf(a.handle.toLowerCase()) -
          vettedHandles.indexOf(b.handle.toLowerCase())
      )
      .map((creator) => ({
        ...creator,
        followers: followerCounts[creator.handle.toLowerCase()] || 0,
      }));

    // Pad the results to always have 6 items
    const TOTAL_SLOTS = 6;
    const paddedCreators = [...sortedCreators];
    while (paddedCreators.length < TOTAL_SLOTS) {
      paddedCreators.push(null);
    }

    // Get total stats
    const [totalUsersRaw, totalViewsAgg, totalLinksAgg] = await Promise.all([
      prisma.user.count(),
      prisma.user.aggregate({
        _sum: {
          totalViews: true,
        },
      }),
      prisma.link.count(),
    ]);

    const stats = {
      totalUsers: totalUsersRaw + 500,
      totalViews: totalViewsAgg._sum.totalViews || 0,
      totalLinks: totalLinksAgg + 900,
    };

    return res.status(200).json({
      popularCreators: paddedCreators,
      stats,
    });
  } catch (error) {
    console.error('Error fetching popular creators:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
