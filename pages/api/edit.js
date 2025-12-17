/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:42:32 C8T
 */
// fixed 4/7/2025

import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import {
  RESTRICTED_HANDLES,
  TRADEMARKED_HANDLES,
  PREMIUM_HANDLES,
} from '@/utils/constants';
import { signOut } from 'next-auth/react';
import {
  logActivity,
  ACTIVITY_ACTIONS,
  ACTIVITY_CATEGORIES,
} from '@/lib/activity-logger';
import { sendEmail, handleChangedEmail, welcomeEmail } from '@/lib/email';

export default async function handler(req, res) {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // console.log('Starting edit request...');
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      //  console.log('No session or user ID found');
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const sessionUserId = session.user.id;

    const {
      name,
      bio,
      image,
      pronouns,
      handle,
      redirectUrl,
      isAdultContent,
      isCompany,
      companyName,
      isPro,
      hasPurchasedPro,
      // SECURITY: isVerified, isStaff, isPartner, isEarlySupporter are intentionally NOT
      // destructured here to prevent privilege escalation attacks. These fields should
      // only be modified via /api/internal/edit/[id].js by admins.
      hideBranding,
      showDiscordPresence,
      targetUserId, // Optional: for collaborators editing another user's page
      ...otherFields
    } = req.body;

    // Determine if editing own page or someone else's
    let id = sessionUserId;
    let isCollaborator = false;
    let collaboratorRole = null;

    if (targetUserId && targetUserId !== sessionUserId) {
      // Check if user is a collaborator on the target user's page
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: sessionUserId,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'You do not have permission to edit this page' });
      }

      isCollaborator = true;
      collaboratorRole = collaboration.role;
      id = targetUserId;
    }
    //  console.log('Received fields:', { name, bio, hasImage: !!image, pronouns, handle, redirectUrl, isAdultContent, isCompany, companyName, isPro, hasPurchasedPro });

    // Collaborator restrictions
    if (isCollaborator) {
      // Collaborators cannot delete accounts
      if (req.method === 'DELETE') {
        return res.status(403).json({ error: 'Collaborators cannot delete accounts' });
      }

      // Collaborators cannot change handles
      if (handle !== undefined) {
        return res.status(403).json({ error: 'Collaborators cannot change handles' });
      }

      // Collaborators cannot modify PRO status
      if (isPro !== undefined || hasPurchasedPro !== undefined) {
        return res.status(403).json({ error: 'Collaborators cannot modify subscription status' });
      }

      // Collaborators cannot change redirect URL (could be used for phishing)
      if (redirectUrl !== undefined) {
        return res.status(403).json({ error: 'Collaborators cannot modify redirect URLs' });
      }
    }

    // Handle DELETE request for account deletion
    if (req.method === 'DELETE') {
      // Get user details before deletion
      const user = await db.user.findUnique({
        where: { id: id },
        select: { email: true, name: true },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Send notification email
      try {
        const protocol =
          process.env.NODE_ENV === 'production' ? 'https' : 'http';
        const host = req.headers.host;
        const response = await fetch(
          `${protocol}://${host}/api/user/delete-account-notification`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: user.email,
              userName: user.name,
            }),
          }
        );

        if (!response.ok) {
          throw new Error('Failed to send notification email');
        }
      } catch (error) {
        console.error('Error sending notification email:', error);
        return res
          .status(500)
          .json({ error: 'Failed to send notification email' });
      }

      // Delete the account
      await db.user.delete({
        where: { id: id },
      });

      // Clear the session cookie
      res.setHeader(
        'Set-Cookie',
        'next-auth.session-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax'
      );

      return res.status(200).end();
    }

    // Build update data object
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (pronouns !== undefined) updateData.pronouns = pronouns;
    if (isAdultContent !== undefined)
      updateData.isAdultContent = isAdultContent;
    if (isCompany !== undefined) updateData.isCompany = isCompany;
    if (companyName !== undefined) updateData.companyName = companyName;
    
    // SECURITY: isVerified, isStaff, isPartner, isEarlySupporter are admin-only fields
    // These should only be set via the internal admin panel, not via user requests
    // Silently ignore these fields if sent by regular users to prevent privilege escalation
    // Note: If admin functionality is needed here, use verifyAdminAuth() first
    
    // hideBranding is a PRO feature - validate PRO status
    if (hideBranding !== undefined) {
      const user = await db.user.findUnique({
        where: { id },
        select: { hasPurchasedPro: true },
      });
      if (!user?.hasPurchasedPro && hideBranding === true) {
        return res.status(403).json({ error: 'Hide branding is a PRO feature' });
      }
      updateData.hideBranding = hideBranding;
    }

    // Show Discord presence toggle
    if (showDiscordPresence !== undefined) {
      updateData.showDiscordPresence = showDiscordPresence;
    }

    // Handle PRO status updates
    if (isPro !== undefined || hasPurchasedPro !== undefined) {
      // Get current user's PRO status
      const currentUser = await db.user.findUnique({
        where: { id },
        select: { isPro: true, hasPurchasedPro: true },
      });

      // Allow toggling isPro if user has purchased PRO
      if (isPro !== undefined) {
        if (currentUser.hasPurchasedPro) {
          // User has purchased PRO - allow toggling on/off
          updateData.isPro = isPro;
        } else if (currentUser.isPro === true && isPro === false) {
          // User hasn't purchased but has PRO (gifted?) - only allow downgrading
          updateData.isPro = false;
        }
        // Otherwise, don't allow upgrading without purchase
      }

      // Only allow downgrading hasPurchasedPro (can't self-upgrade)
      if (
        hasPurchasedPro !== undefined &&
        currentUser.hasPurchasedPro === true &&
        hasPurchasedPro === false
      ) {
        updateData.hasPurchasedPro = false;
      }
    }

    if (redirectUrl !== undefined) {
      // Allow null to remove redirect URL
      if (redirectUrl === null) {
        updateData.redirectUrl = null;
      } else {
        // Validate URL format
        try {
          new URL(redirectUrl);
          updateData.redirectUrl = redirectUrl;
        } catch (error) {
          return res.status(400).json({
            error: 'Invalid redirect URL format',
          });
        }
      }
    }

    // Handle image update
    if (image !== undefined) {
      //   console.log('Processing image update...');
      // Allow empty string to remove image
      if (image === '') {
        //  console.log('Removing image');
        updateData.image = '';
      } else if (image.startsWith('data:image/')) {
        //  console.log('Processing data URL image');
        // Validate data URL format
        const [header, base64Data] = image.split(',');
        if (!header || !base64Data) {
          //  console.log('Invalid image format: missing header or data');
          return res.status(400).json({
            error: 'Invalid image format: missing header or data',
          });
        }

        if (!header.match(/^data:image\/(jpeg|png|gif|webp);base64$/)) {
          // console.log('Invalid image format: incorrect header format');
          return res.status(400).json({
            error:
              'Invalid image format. Must be a data URL with jpeg, png, gif, or webp format.',
          });
        }

        try {
          // Validate base64 data
          const buffer = Buffer.from(base64Data, 'base64');
          // Check if the image is too large (5MB)
          if (buffer.length > 5 * 1024 * 1024) {
            return res.status(400).json({
              error: 'Image size too large. Maximum size is 5MB.',
            });
          }
          updateData.image = image;
          //   console.log('Image validation successful');
        } catch (error) {
          console.error('Base64 validation error:', error);
          return res.status(400).json({ error: 'Invalid base64 image data' });
        }
      } else if (image.startsWith('http')) {
        //    console.log('Processing HTTP image URL');
        updateData.image = image;
      } else {
        //   console.log('Invalid image format: not data URL or HTTP URL');
        return res.status(400).json({
          error: 'Invalid image format. Must be a data URL or HTTP URL.',
        });
      }
    }

    // Handle special fields
    if (handle !== undefined) {
      // Validate handle format if provided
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
          handle: lowerHandle,
          id: {
            not: id,
          },
        },
      });

      if (existingUser) {
        return res.status(400).json({
          error: 'This handle is already taken',
          type: 'taken',
        });
      }

      updateData.handle = lowerHandle;
    }

    // Get current user data before update (for handle change email)
    let oldHandle = null;
    let userEmail = null;
    if (updateData.handle) {
      const currentUser = await db.user.findUnique({
        where: { id },
        select: { handle: true, email: true },
      });
      oldHandle = currentUser?.handle;
      userEmail = currentUser?.email;
    }

    //  console.log('Updating user with data:', updateData);

    // Update user
    const updatedUser = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        bio: true,
        image: true,
        pronouns: true,
        handle: true,
        themePalette: true,
        redirectUrl: true,
        isAdultContent: true,
        isCompany: true,
        companyName: true,
        isPro: true,
        hasPurchasedPro: true,
        showDiscordPresence: true,
      },
    });

    // Log activity based on what was updated
    try {
      const changedFields = Object.keys(updateData);

      if (changedFields.includes('handle')) {
        await logActivity(id, ACTIVITY_ACTIONS.HANDLE_CHANGED, ACTIVITY_CATEGORIES.PROFILE, {
          description: `Changed username to @${updateData.handle}`,
          metadata: { oldHandle, newHandle: updateData.handle },
          req,
        });

        if (userEmail) {
          try {
            if (oldHandle) {
              // User changed their handle - send handle change notification
              const html = handleChangedEmail({
                name: updatedUser.name,
                oldHandle,
                newHandle: updateData.handle,
              });
              
              await sendEmail({
                to: userEmail,
                subject: `Your Vibez handle has been changed to @${updateData.handle}`,
                html,
              });
            } else {
              // User set their handle for the first time (completed onboarding) - send welcome email
              const html = welcomeEmail({
                name: updatedUser.name,
                handle: updateData.handle,
              });
              
              await sendEmail({
                to: userEmail,
                subject: 'Welcome to Vibez!',
                html,
              });
              console.log(`Welcome email sent to ${userEmail}`);
            }
          } catch (emailError) {
            console.error('Failed to send email:', emailError);
            // Don't fail the request if email fails
          }
        }
      }

      if (changedFields.includes('name')) {
        await logActivity(id, ACTIVITY_ACTIONS.PROFILE_UPDATED, ACTIVITY_CATEGORIES.PROFILE, {
          description: 'Updated display name',
          req,
        });
      }

      if (changedFields.includes('bio')) {
        await logActivity(id, ACTIVITY_ACTIONS.BIO_UPDATED, ACTIVITY_CATEGORIES.PROFILE, {
          req,
        });
      }

      if (changedFields.includes('pronouns')) {
        await logActivity(id, ACTIVITY_ACTIONS.PRONOUNS_UPDATED, ACTIVITY_CATEGORIES.PROFILE, {
          metadata: { pronouns: updateData.pronouns },
          req,
        });
      }

      if (changedFields.includes('image')) {
        await logActivity(
          id,
          updateData.image === '' ? ACTIVITY_ACTIONS.AVATAR_REMOVED : ACTIVITY_ACTIONS.AVATAR_CHANGED,
          ACTIVITY_CATEGORIES.PROFILE,
          { req }
        );
      }

      if (changedFields.includes('isCompany')) {
        await logActivity(
          id,
          updateData.isCompany ? ACTIVITY_ACTIONS.BUSINESS_MODE_ENABLED : ACTIVITY_ACTIONS.BUSINESS_MODE_DISABLED,
          ACTIVITY_CATEGORIES.SETTINGS,
          { req }
        );
      }

      if (changedFields.includes('isAdultContent')) {
        await logActivity(
          id,
          updateData.isAdultContent ? ACTIVITY_ACTIONS.ADULT_CONTENT_ENABLED : ACTIVITY_ACTIONS.ADULT_CONTENT_DISABLED,
          ACTIVITY_CATEGORIES.SETTINGS,
          { req }
        );
      }

      if (changedFields.includes('isPro') && updateData.isPro === false) {
        await logActivity(id, ACTIVITY_ACTIONS.PRO_DOWNGRADED, ACTIVITY_CATEGORIES.BILLING, {
          req,
        });
      }
    } catch (logError) {
      console.error('Failed to log activity:', logError);
      // Don't fail the request if logging fails
    }

    //  console.log('User updated successfully');
    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error in edit API:', {
      message: error.message,
      stack: error.stack,
      code: error.code,
    });

    // Handle specific database errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'User not found',
        details: 'The user record could not be found or has been deleted.',
      });
    }

    return res.status(500).json({
      error: 'Failed to update user',
      details: error.message,
    });
  }
}
