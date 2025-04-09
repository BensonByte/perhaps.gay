import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method not allowed' });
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

    // Define free fonts
    const FREE_FONTS = ['Inter', 'Gochi Hand', 'Righteous'];

    // Check if trying to update with pro fonts without PRO subscription
    if (
      (headingFont &&
        !FREE_FONTS.includes(headingFont) &&
        !currentUser.hasPurchasedPro) ||
      (bodyFont &&
        !FREE_FONTS.includes(bodyFont) &&
        !currentUser.hasPurchasedPro)
    ) {
      return res
        .status(403)
        .json({ error: 'You must be a PRO member to use this font.' });
    }

    // Validate theme data if provided
    if (themePalette) {
      try {
        const parsedTheme =
          typeof themePalette === 'string'
            ? JSON.parse(themePalette)
            : themePalette;
        if (!parsedTheme.name || !Array.isArray(parsedTheme.palette)) {
          return res.status(400).json({ error: 'Invalid theme format' });
        }
      } catch (error) {
        return res.status(400).json({ error: 'Invalid theme data' });
      }
    }

    const updateData = {
      ...(themePalette !== undefined && {
        themePalette:
          typeof themePalette === 'string'
            ? themePalette
            : JSON.stringify(themePalette),
      }),
      ...(buttonStyle !== undefined && { buttonStyle }),
      ...(linksLocation !== undefined && { linksLocation }),
      ...(linksLayout !== undefined && { linksLayout }),
      ...(backgroundImage !== undefined && {
        backgroundImage: backgroundImage || null,
      }),
      ...(musicUrl !== undefined && { musicUrl: musicUrl || null }),
      ...(profilePictureShape !== undefined && { profilePictureShape }),
      ...(headingFont !== undefined && { headingFont }),
      ...(bodyFont !== undefined && { bodyFont }),
    };

    // Remove null or empty string values to allow field clearing, but keep backgroundImage and musicUrl
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === null || updateData[key] === '') {
        if (key !== 'backgroundImage' && key !== 'musicUrl') {
          delete updateData[key];
        }
      }
    });

    const updatedUser = await db.user.update({
      where: {
        id: currentUser.id,
      },
      data: updateData,
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error in customize API:', error);
    return res
      .status(500)
      .json({ error: 'Internal server error', details: error.message });
  }
}
