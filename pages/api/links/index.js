import serverAuth from '@/lib/serverAuth';
import { db } from '@/lib/db';
import { isAdultContentUrl } from '@/utils/helpers';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET' && req.method !== 'PUT') {
    return res.status(405).end();
  }

  try {
    if (req.method === 'POST') {
      const { currentUser } = await serverAuth(req, res);
      const { title, url, isSocial } = req.body;

      // Check if URL is from an adult content domain
      if (isAdultContentUrl(url)) {
        // Update user's adult content setting if not already set
        if (!currentUser.isAdultContent) {
          await db.user.update({
            where: { id: currentUser.id },
            data: { isAdultContent: true },
          });
        }
      }

      // Check links limit for free users
      if (!currentUser.hasPurchasedPro) {
        const linksCount = await db.link.count({
          where: {
            userId: currentUser.id,
            isSocial: isSocial,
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
        where: { userId: currentUser.id },
        orderBy: { order: 'desc' },
      });

      const order = lastLink ? lastLink.order + 1 : 0;

      const link = await db.link.create({
        data: {
          title,
          url,
          order,
          userId: currentUser.id,
          isSocial: isSocial || false,
        },
      });

      return res.status(200).json({
        status: 'SUCCESS',
        data: link,
        isAdultContent: isAdultContentUrl(url),
      });
    }

    if (req.method === 'GET') {
      const { userId } = req.query;

      let links;

      if (userId && typeof userId === 'string') {
        links = await db.link.findMany({
          where: {
            userId,
          },
          include: {
            user: true,
          },
          orderBy: {
            order: 'asc',
          },
        });
      }

      return res.status(200).json(links);
    }

    if (req.method === 'PUT') {
      const { currentUser } = await serverAuth(req, res);
      const { links } = req.body;

      // Validate the links array
      if (
        !Array.isArray(links) ||
        !links.every((link) => link.id && typeof link.order === 'number')
      ) {
        return res.status(400).json({ error: 'Invalid links data' });
      }

      // Update each link's order in a transaction
      await db.$transaction(
        links.map(({ id, order }) =>
          db.link.update({
            where: {
              id,
              userId: currentUser.id, // Ensure user can only update their own links
            },
            data: { order },
          })
        )
      );

      return res
        .status(200)
        .json({ message: 'Links order updated successfully' });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: error.message });
  }
}
