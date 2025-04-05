import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';
import {
  RESTRICTED_HANDLES,
  TRADEMARKED_HANDLES,
  PREMIUM_HANDLES,
} from '@/utils/constants';

export default async function handler(req, res) {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (req.method === 'PATCH') {
      const {
        username,
        bio,
        image,
        handle,
        pronouns,
        isAdultContent,
        isCompany,
        companyName,
        isVerified,
        isPro,
        hasPurchasedPro,
        isStaff,
        isPartner,
        isEarlySupporter,
        linksLayout,
        redirectUrl,
      } = req.body;

      // Validate handle format if provided
      if (handle) {
        // Check handle format (alphanumeric and underscores only)
        if (!/^[a-zA-Z0-9_]+$/.test(handle)) {
          return res.status(400).json({
            error: 'Handle can only contain letters, numbers, and underscores',
            type: 'format',
          });
        }

        // Check handle length
        if (handle.length < 3 || handle.length > 30) {
          return res.status(400).json({
            error: 'Handle must be between 3 and 30 characters',
            type: 'length',
          });
        }

        const lowerHandle = handle.toLowerCase();

        // Check if handle is restricted (system reserved)
        if (RESTRICTED_HANDLES.includes(lowerHandle)) {
          return res.status(403).json({
            error:
              'This handle is reserved for system use and cannot be claimed.',
            type: 'restricted',
          });
        }

        // Check if handle is trademarked
        if (TRADEMARKED_HANDLES.includes(lowerHandle)) {
          return res.status(403).json({
            error:
              'This handle represents a trademark. If you are the trademark owner or authorized representative, please contact us to verify your identity and claim this handle.',
            type: 'trademark',
          });
        }

        // Check if handle is premium
        if (PREMIUM_HANDLES.includes(lowerHandle)) {
          return res.status(403).json({
            error:
              'This handle is reserved for verified political figures. If you are the person or their authorized representative, please contact us to verify your identity.',
            type: 'premium',
          });
        }

        // Check if handle is already taken by another user
        const existingUser = await db.user.findFirst({
          where: {
            handle: {
              equals: lowerHandle,
              mode: 'insensitive',
            },
            id: {
              not: currentUser.id,
            },
          },
        });

        if (existingUser) {
          return res.status(400).json({
            error: 'This handle is already taken',
            type: 'taken',
          });
        }
      }

      const updateData = {
        ...(username && { name: username }),
        ...(bio && { bio }),
        ...(image && { image }),
        ...(handle && { handle: handle.toLowerCase() }),
        ...(pronouns && { pronouns }),
        ...(typeof isAdultContent !== 'undefined' && { isAdultContent }),
        ...(typeof isCompany !== 'undefined' && { isCompany }),
        ...(typeof companyName !== 'undefined' && { companyName }),
        ...(typeof isVerified !== 'undefined' && { isVerified }),
        ...(typeof isPro !== 'undefined' && { isPro }),
        ...(typeof hasPurchasedPro !== 'undefined' && { hasPurchasedPro }),
        ...(typeof isStaff !== 'undefined' && { isStaff }),
        ...(typeof isPartner !== 'undefined' && { isPartner }),
        ...(typeof isEarlySupporter !== 'undefined' && { isEarlySupporter }),
        ...(typeof linksLayout !== 'undefined' && { linksLayout }),
        ...(typeof redirectUrl !== 'undefined' && { redirectUrl }),
      };

      const updatedUser = await db.user.update({
        where: { id: currentUser.id },
        data: updateData,
      });

      return res.status(200).json(updatedUser);
    }

    if (req.method === 'DELETE') {
      await db.user.delete({
        where: { id: currentUser.id },
      });

      return res.status(200).end();
    }
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}
