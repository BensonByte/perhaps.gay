/**
 * GET /api/collaborators
 * List collaborators and pages I can edit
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

    // Get collaborators on my page (people who can edit my page)
    const collaboratorsOnMyPage = await db.collaborator.findMany({
      where: { pageOwnerId: session.user.id },
      include: {
        collaborator: {
          select: {
            id: true,
            name: true,
            email: true,
            handle: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get pages I can edit (pages I'm a collaborator on)
    const pagesICanEdit = await db.collaborator.findMany({
      where: { collaboratorId: session.user.id },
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
      orderBy: { createdAt: 'desc' },
    });

    // Get pending invites I've sent
    const pendingInvites = await db.collaboratorInvite.findMany({
      where: {
        senderId: session.user.id,
        status: 'pending',
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      collaboratorsOnMyPage: collaboratorsOnMyPage.map(c => ({
        id: c.id,
        role: c.role,
        createdAt: c.createdAt,
        user: c.collaborator,
      })),
      pagesICanEdit: pagesICanEdit.map(c => ({
        id: c.id,
        role: c.role,
        createdAt: c.createdAt,
        pageOwner: c.pageOwner,
      })),
      pendingInvites,
    });
  } catch (error) {
    console.error('Error fetching collaborators:', error);
    return res.status(500).json({ error: 'Failed to fetch collaborators' });
  }
}



