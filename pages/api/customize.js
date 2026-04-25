/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:13:46 C4T
 */
import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';
import { isValidUrl, sanitizeString } from '@/lib/validation';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';

// Allowed values for validation
// Button styles are CSS class strings sent from the UI
const ALLOWED_BUTTON_STYLES = [
  ' rounded-md',
  ' rounded-full',
  ' rounded-xl',
  'rounded-md bg-transparent',
  'rounded-full bg-transparent',
  'rounded-xl bg-transparent',
  ' rounded-md shadow',
  ' rounded-full shadow',
  // Legacy values for backwards compatibility
  'rounded',
  'square',
  'pill',
  'outline',
  'shadow',
];
const ALLOWED_LINKS_LOCATIONS = ['center', 'left', 'right'];
const ALLOWED_LINKS_LAYOUTS = ['list', 'grid', 'bento', 'compact', 'cards'];
const ALLOWED_HEADER_LAYOUTS = ['centered', 'left_aligned', 'right_aligned', 'banner', 'minimal', 'card'];
const ALLOWED_DISCORD_LAYOUTS = ['compact', 'full', 'inline', 'floating', 'header'];
const ALLOWED_SHOUTS_LAYOUTS = ['feed', 'compact_list', 'single_featured'];
const ALLOWED_PROFILE_SHAPES = ['circle', 'square', 'rounded'];
const ALLOWED_FONTS = [
  // Sans Serif - Free
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Poppins',
  'Nunito',
  // Sans Serif - Pro
  'Montserrat',
  'Raleway',
  'Ubuntu',
  'Quicksand',
  'Work Sans',
  'Rubik',
  'Mulish',
  'Karla',
  'Manrope',
  'DM Sans',
  'Space Grotesk',
  'Plus Jakarta Sans',
  'Outfit',
  'Sora',
  'Figtree',
  'Lexend',
  'Be Vietnam Pro',
  'Albert Sans',
  // Serif - Free
  'Merriweather',
  'Lora',
  'PT Serif',
  // Serif - Pro
  'Playfair Display',
  'Libre Baskerville',
  'Source Serif Pro',
  'Crimson Text',
  'Cormorant Garamond',
  'EB Garamond',
  'Spectral',
  'Bitter',
  'Zilla Slab',
  'Noto Serif',
  'DM Serif Display',
  'Fraunces',
  // Display - Free
  'Righteous',
  'Oswald',
  'Bebas Neue',
  // Display - Pro
  'Anton',
  'Archivo Black',
  'Bowlby One SC',
  'Bungee',
  'Fredoka One',
  'Passion One',
  'Russo One',
  'Teko',
  'Titan One',
  'Black Ops One',
  'Bungee Shade',
  'Monoton',
  // Handwriting - Free
  'Gochi Hand',
  'Caveat',
  'Patrick Hand',
  // Handwriting - Pro
  'Pacifico',
  'Dancing Script',
  'Satisfy',
  'Great Vibes',
  'Sacramento',
  'Kalam',
  'Indie Flower',
  'Shadows Into Light',
  'Amatic SC',
  'Permanent Marker',
  'Architects Daughter',
  'Reenie Beanie',
  'Rock Salt',
  'Homemade Apple',
  'Covered By Your Grace',
  // Rounded - Free
  'Comfortaa',
  'Varela Round',
  // Rounded - Pro
  'Nunito Sans',
  'M PLUS Rounded 1c',
  'Baloo 2',
  'Fredoka',
  // Monospace - Free
  'Roboto Mono',
  'Source Code Pro',
  // Monospace - Pro
  'Fira Code',
  'JetBrains Mono',
  'Space Mono',
  'IBM Plex Mono',
  'Inconsolata',
  'Ubuntu Mono',
];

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
      headerLayout,
      discordLayout,
      shoutsLayout,
      sectionOrder,
      backgroundImage,
      musicUrl,
      profilePictureShape,
      headingFont,
      bodyFont,
      targetUserId,
    } = req.body;

    // Determine if editing own page or collaborator's page
    let effectiveUserId = currentUser.id;
    let targetUser = currentUser;
    let isCollaborator = false;

    if (targetUserId && targetUserId !== currentUser.id) {
      // Check if user is a collaborator on the target page
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: currentUser.id,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'You are not a collaborator on this page' });
      }

      isCollaborator = true;
      effectiveUserId = targetUserId;
      targetUser = await db.user.findUnique({
        where: { id: targetUserId },
        select: { id: true, hasPurchasedPro: true },
      });
    }

    // Validate buttonStyle if provided
    if (buttonStyle !== undefined && !ALLOWED_BUTTON_STYLES.includes(buttonStyle)) {
      return res.status(400).json({ error: 'Invalid button style' });
    }

    // Validate linksLocation if provided
    if (linksLocation !== undefined && !ALLOWED_LINKS_LOCATIONS.includes(linksLocation)) {
      return res.status(400).json({ error: 'Invalid links location' });
    }

    // Validate linksLayout if provided
    if (linksLayout !== undefined && !ALLOWED_LINKS_LAYOUTS.includes(linksLayout)) {
      return res.status(400).json({ error: 'Invalid links layout' });
    }

    // Validate headerLayout if provided
    if (headerLayout !== undefined && !ALLOWED_HEADER_LAYOUTS.includes(headerLayout)) {
      return res.status(400).json({ error: 'Invalid header layout' });
    }

    // Validate discordLayout if provided
    if (discordLayout !== undefined && !ALLOWED_DISCORD_LAYOUTS.includes(discordLayout)) {
      return res.status(400).json({ error: 'Invalid discord layout' });
    }

    // Validate shoutsLayout if provided
    if (shoutsLayout !== undefined && !ALLOWED_SHOUTS_LAYOUTS.includes(shoutsLayout)) {
      return res.status(400).json({ error: 'Invalid shouts layout' });
    }

    // Validate sectionOrder if provided (should be valid JSON array)
    // Supports both old format (array of strings) and new format (array of objects with id/visible)
    if (sectionOrder !== undefined) {
      try {
        const parsed = typeof sectionOrder === 'string' ? JSON.parse(sectionOrder) : sectionOrder;
        if (!Array.isArray(parsed)) {
          return res.status(400).json({ error: 'Invalid section order format' });
        }
        // Validate each item is either a string or an object with id/visible
        const validSections = ['header', 'discord', 'shouts', 'links', 'contact'];
        for (const item of parsed) {
          if (typeof item === 'string') {
            if (!validSections.includes(item)) {
              return res.status(400).json({ error: `Invalid section: ${item}` });
            }
          } else if (typeof item === 'object' && item !== null) {
            if (!item.id || !validSections.includes(item.id)) {
              return res.status(400).json({ error: `Invalid section id: ${item?.id}` });
            }
            if (item.visible !== undefined && typeof item.visible !== 'boolean') {
              return res.status(400).json({ error: 'Invalid visibility value' });
            }
          } else {
            return res.status(400).json({ error: 'Invalid section order item format' });
          }
        }
      } catch {
        return res.status(400).json({ error: 'Invalid section order JSON' });
      }
    }

    // Validate profilePictureShape if provided
    if (profilePictureShape !== undefined && !ALLOWED_PROFILE_SHAPES.includes(profilePictureShape)) {
      return res.status(400).json({ error: 'Invalid profile picture shape' });
    }

    // Validate backgroundImage URL if provided
    if (backgroundImage && backgroundImage !== '' && !isValidUrl(backgroundImage)) {
      return res.status(400).json({ error: 'Invalid background image URL' });
    }

    // Validate musicUrl if provided
    if (musicUrl && musicUrl !== '' && !isValidUrl(musicUrl)) {
      return res.status(400).json({ error: 'Invalid music URL' });
    }

    // Define free fonts (must match frontend fonts-picker.jsx)
    const FREE_FONTS = [
      // Sans Serif - Free
      'Inter',
      'Roboto',
      'Open Sans',
      'Lato',
      'Poppins',
      'Nunito',
      // Serif - Free
      'Merriweather',
      'Lora',
      'PT Serif',
      // Display - Free
      'Righteous',
      'Oswald',
      'Bebas Neue',
      // Handwriting - Free
      'Gochi Hand',
      'Caveat',
      'Patrick Hand',
      // Rounded - Free
      'Comfortaa',
      'Varela Round',
      // Monospace - Free
      'Roboto Mono',
      'Source Code Pro',
    ];

    // Check if trying to update with pro fonts without PRO subscription
    // Use targetUser's PRO status (could be page owner's status if collaborator)
    if (
      (headingFont &&
        !FREE_FONTS.includes(headingFont) &&
        !targetUser.hasPurchasedPro) ||
      (bodyFont &&
        !FREE_FONTS.includes(bodyFont) &&
        !targetUser.hasPurchasedPro)
    ) {
      return res
        .status(403)
        .json({ error: 'This page owner must be a PRO member to use this font.' });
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
      ...(headerLayout !== undefined && { headerLayout }),
      ...(discordLayout !== undefined && { discordLayout }),
      ...(shoutsLayout !== undefined && { shoutsLayout }),
      ...(sectionOrder !== undefined && {
        sectionOrder: typeof sectionOrder === 'string' ? sectionOrder : JSON.stringify(sectionOrder),
      }),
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
        id: effectiveUserId,
      },
      data: updateData,
    });

    // Log activity based on what was updated
    const collaboratorNote = isCollaborator ? ' (by collaborator)' : '';
    const collaboratorMeta = isCollaborator ? { collaboratorId: currentUser.id } : {};
    
    try {
      if (themePalette !== undefined) {
        const parsedTheme = typeof themePalette === 'string' ? JSON.parse(themePalette) : themePalette;
        const isCustom = parsedTheme.name?.startsWith('Custom:');
        await logActivity(
          effectiveUserId,
          isCustom ? ACTIVITY_ACTIONS.CUSTOM_THEME_CREATED : ACTIVITY_ACTIONS.THEME_CHANGED,
          ACTIVITY_CATEGORIES.SETTINGS,
          {
            description: (isCustom ? `Created custom theme "${parsedTheme.name.replace('Custom: ', '')}"` : `Changed theme to "${parsedTheme.name}"`) + collaboratorNote,
            metadata: { themeName: parsedTheme.name, ...collaboratorMeta },
            req,
          }
        );
      }

      if (buttonStyle !== undefined) {
        await logActivity(effectiveUserId, ACTIVITY_ACTIONS.BUTTON_STYLE_CHANGED, ACTIVITY_CATEGORIES.SETTINGS, {
          metadata: collaboratorMeta,
          req,
        });
      }

      if (headingFont !== undefined || bodyFont !== undefined) {
        await logActivity(effectiveUserId, ACTIVITY_ACTIONS.FONT_CHANGED, ACTIVITY_CATEGORIES.SETTINGS, {
          description: `Changed font to ${headingFont || bodyFont}${collaboratorNote}`,
          metadata: { font: headingFont || bodyFont, ...collaboratorMeta },
          req,
        });
      }

      if (backgroundImage !== undefined) {
        await logActivity(
          effectiveUserId,
          backgroundImage ? ACTIVITY_ACTIONS.BACKGROUND_IMAGE_SET : ACTIVITY_ACTIONS.BACKGROUND_IMAGE_REMOVED,
          ACTIVITY_CATEGORIES.SETTINGS,
          { metadata: collaboratorMeta, req }
        );
      }

      if (musicUrl !== undefined) {
        await logActivity(
          effectiveUserId,
          musicUrl ? ACTIVITY_ACTIONS.MUSIC_URL_SET : ACTIVITY_ACTIONS.MUSIC_URL_REMOVED,
          ACTIVITY_CATEGORIES.SETTINGS,
          { metadata: collaboratorMeta, req }
        );
      }

      if (profilePictureShape !== undefined) {
        await logActivity(effectiveUserId, ACTIVITY_ACTIONS.PROFILE_SHAPE_CHANGED, ACTIVITY_CATEGORIES.SETTINGS, {
          description: `Changed profile picture shape to ${profilePictureShape}${collaboratorNote}`,
          metadata: { shape: profilePictureShape, ...collaboratorMeta },
          req,
        });
      }
    } catch (logError) {
      console.error('Failed to log activity:', logError);
      // Don't fail the request if logging fails
    }

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error in customize API:', error);
    return res
      .status(500)
      .json({ error: 'Internal server error', details: error.message });
  }
}
