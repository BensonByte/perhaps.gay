/**
 * Helper functions for collaborator authentication and authorization
 */
import { db } from '@/lib/db';

/**
 * Check if a user can edit another user's page
 * @param {string} editorId - The ID of the user trying to edit
 * @param {string} pageOwnerId - The ID of the page owner
 * @returns {Promise<{canEdit: boolean, role: string|null, isOwner: boolean}>}
 */
export async function canEditPage(editorId, pageOwnerId) {
  // Owner can always edit their own page
  if (editorId === pageOwnerId) {
    return { canEdit: true, role: 'owner', isOwner: true };
  }

  // Check if editor is a collaborator
  const collaboration = await db.collaborator.findUnique({
    where: {
      pageOwnerId_collaboratorId: {
        pageOwnerId,
        collaboratorId: editorId,
      },
    },
  });

  if (collaboration) {
    return { canEdit: true, role: collaboration.role, isOwner: false };
  }

  return { canEdit: false, role: null, isOwner: false };
}

/**
 * Get all pages a user can edit (their own + pages they collaborate on)
 * @param {string} userId - The ID of the user
 * @returns {Promise<Array>}
 */
export async function getEditablePages(userId) {
  // Get user's own page
  const ownPage = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      handle: true,
      image: true,
    },
  });

  // Get pages they can edit as a collaborator
  const collaborations = await db.collaborator.findMany({
    where: { collaboratorId: userId },
    include: {
      pageOwner: {
        select: {
          id: true,
          name: true,
          handle: true,
          image: true,
        },
      },
    },
  });

  const pages = [];

  if (ownPage) {
    pages.push({
      id: ownPage.id,
      name: ownPage.name,
      handle: ownPage.handle,
      image: ownPage.image,
      role: 'owner',
      isOwner: true,
    });
  }

  for (const collab of collaborations) {
    pages.push({
      id: collab.pageOwner.id,
      name: collab.pageOwner.name,
      handle: collab.pageOwner.handle,
      image: collab.pageOwner.image,
      role: collab.role,
      isOwner: false,
    });
  }

  return pages;
}

/**
 * Collaborator permissions by role
 */
export const COLLABORATOR_PERMISSIONS = {
  editor: {
    canEditProfile: true,    // name, bio, image, pronouns
    canEditLinks: true,      // add, edit, delete, reorder links
    canEditTheme: true,      // colors, fonts, button styles
    canViewAnalytics: true,
    canChangeHandle: false,
    canChangeEmail: false,
    canManageBilling: false,
    canDeleteAccount: false,
    canInviteCollaborators: false,
    canRemoveCollaborators: false,
  },
  admin: {
    canEditProfile: true,
    canEditLinks: true,
    canEditTheme: true,
    canViewAnalytics: true,
    canChangeHandle: false,  // Still restricted for safety
    canChangeEmail: false,
    canManageBilling: false,
    canDeleteAccount: false,
    canInviteCollaborators: true,
    canRemoveCollaborators: true,
  },
  owner: {
    canEditProfile: true,
    canEditLinks: true,
    canEditTheme: true,
    canViewAnalytics: true,
    canChangeHandle: true,
    canChangeEmail: true,
    canManageBilling: true,
    canDeleteAccount: true,
    canInviteCollaborators: true,
    canRemoveCollaborators: true,
  },
};



