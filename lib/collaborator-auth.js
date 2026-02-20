import { db } from '@/lib/db';

export async function canEditPage(editorId, pageOwnerId) {
  if (editorId === pageOwnerId) {
    return { canEdit: true, role: 'owner', isOwner: true };
  }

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

export async function getEditablePages(userId) {
  const ownPage = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      handle: true,
      image: true,
    },
  });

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



