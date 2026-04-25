/**
 * GET /api/collaborators/target-user
 * Get a user's data if you're a collaborator on their page
 */
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if user is a collaborator on this page
    const collaboration = await db.collaborator.findUnique({
      where: {
        pageOwnerId_collaboratorId: {
          pageOwnerId: userId,
          collaboratorId: session.user.id,
        },
      },
    });

    if (!collaboration) {
      return res.status(403).json({ error: 'You are not a collaborator on this page' });
    }

    // Fetch the target user's data
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        handle: true,
        bio: true,
        image: true,
        pronouns: true,
        isAdultContent: true,
        isVerified: true,
        isCompany: true,
        isPro: true,
        hasPurchasedPro: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        isSuspended: true,
        companyName: true,
        redirectUrl: true,
        backgroundImage: true,
        musicUrl: true,
        profilePictureShape: true,
        headingFont: true,
        bodyFont: true,
        linksLocation: true,
        linksLayout: true,
        themePalette: true,
        buttonStyle: true,
        totalViews: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Add collaborator info to the response
    return res.status(200).json({
      ...user,
      _collaboratorRole: collaboration.role,
      _isCollaboratorView: true,
    });
  } catch (error) {
    console.error('Error fetching target user:', error);
    return res.status(500).json({ error: 'Failed to fetch user' });
  }
}



