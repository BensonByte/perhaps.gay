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

    // Check if trying to update fonts without PRO
    if ((headingFont || bodyFont) && !currentUser.hasPurchasedPro) {
      return res
        .status(403)
        .json({ error: 'Font customization requires PRO subscription' });
    }

    // Validate theme data if provided
    if (themePalette) {
      try {
        const parsedTheme = typeof themePalette === 'string' ? JSON.parse(themePalette) : themePalette;
        if (!parsedTheme.name || !Array.isArray(parsedTheme.palette)) {
          return res.status(400).json({ error: 'Invalid theme format' });
        }
      } catch (error) {
        return res.status(400).json({ error: 'Invalid theme data' });
      }
    }

    const updateData = {
      ...(themePalette !== undefined && { themePalette: typeof themePalette === 'string' ? themePalette : JSON.stringify(themePalette) }),
      ...(buttonStyle !== undefined && { buttonStyle }),
      ...(linksLocation !== undefined && { linksLocation }),
      ...(linksLayout !== undefined && { linksLayout }),
      ...(backgroundImage !== undefined && { backgroundImage }),
      ...(musicUrl !== undefined && { musicUrl }),
      ...(profilePictureShape !== undefined && { profilePictureShape }),
      ...((headingFont !== undefined && (currentUser.hasPurchasedPro || headingFont === 'Inter' || headingFont === 'Gochi Hand')) && { headingFont }),
      ...((bodyFont !== undefined && (currentUser.hasPurchasedPro || bodyFont === 'Inter' || bodyFont === 'Gochi Hand')) && { bodyFont }),
    };

    // Remove null or empty string values to allow field clearing
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === null || updateData[key] === '') {
        delete updateData[key];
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
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
