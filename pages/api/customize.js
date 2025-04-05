import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);
    const {
      themePalette,
      buttonStyle,
      linksLocation,
      linksLayout,
      backgroundImage,
      musicUrl,
      profilePictureShape,
      headingFont,
      bodyFont,
    } = req.body;

    // Check if trying to update fonts without PRO
    if ((headingFont || bodyFont) && !currentUser.hasPurchasedPro) {
      return res
        .status(403)
        .json({ error: 'Font customization requires PRO subscription' });
    }

    const updatedUser = await db.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        ...(themePalette && { themePalette }),
        ...(buttonStyle && { buttonStyle }),
        ...(linksLocation && { linksLocation }),
        ...(linksLayout && { linksLayout }),
        ...(backgroundImage && { backgroundImage }),
        ...(musicUrl && { musicUrl }),
        ...(profilePictureShape && { profilePictureShape }),
        ...(headingFont && currentUser.hasPurchasedPro && { headingFont }),
        ...(bodyFont && currentUser.hasPurchasedPro && { bodyFont }),
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}
