import { db } from '@/lib/db';
import { isAdultContentUrl } from '@/utils/helpers';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  // if (req.method !== "PATCH" && req.method !== "DELETE") {
  //   return res.status(405).end();
  // }

  try {
    const { linkId } = req.query;

    if (!linkId || typeof linkId !== 'string') {
      throw new Error('Invalid ID');
    }

    if (req.method === 'PATCH') {
      const { currentUser } = await serverAuth(req, res);
      const { newTitle, newUrl, archived } = req.body;

      // Check if URL is from an adult content domain
      if (newUrl && isAdultContentUrl(newUrl)) {
        // Update user's adult content setting if not already set
        if (!currentUser.isAdultContent) {
          await db.user.update({
            where: { id: currentUser.id },
            data: { isAdultContent: true }
          });
        }
      }

      const updatedLink = await db.link.update({
        where: {
          id: linkId,
        },
        data: {
          title: newTitle,
          url: newUrl,
          archived: archived,
        },
      });

      return res.status(200).json({
        ...updatedLink,
        isAdultContent: newUrl ? isAdultContentUrl(newUrl) : false
      });
    } else if (req.method === 'DELETE') {
      await db.link.delete({
        where: {
          id: linkId,
        },
      });

      return res.status(204).end();
    }
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}
