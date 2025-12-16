/**
 * Changelogs API
 * GET /api/internal/changelogs - List all changelogs (public for published, admin for all)
 * POST /api/internal/changelogs - Create new changelog (admin only)
 */
import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return handleGet(req, res);
  } else if (req.method === 'POST') {
    return handlePost(req, res);
  }
  
  return res.status(405).json({ error: 'Method not allowed' });
}

async function handleGet(req, res) {
  try {
    // Check if user is admin for unpublished changelogs
    let isAdmin = false;
    try {
      const auth = await verifyAdminAuth(req, res);
      isAdmin = auth.isAdmin || false;
    } catch {
      // Not authenticated - only show published
    }

    const changelogs = await db.changelog.findMany({
      where: isAdmin ? {} : { published: true },
      include: {
        changes: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Parse the details JSON for each entry
    const formattedChangelogs = changelogs.map(log => ({
      ...log,
      changes: log.changes.map(change => ({
        ...change,
        details: change.details ? JSON.parse(change.details) : [],
      })),
    }));

    return res.status(200).json(formattedChangelogs);
  } catch (error) {
    console.error('Error fetching changelogs:', error);
    return res.status(500).json({ error: 'Failed to fetch changelogs' });
  }
}

async function handlePost(req, res) {
  try {
    const auth = await verifyAdminAuth(req, res);
    
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { version, date, published = false, changes = [] } = req.body;

    if (!version) {
      return res.status(400).json({ error: 'Version is required' });
    }

    // Check if version already exists
    const existing = await db.changelog.findFirst({
      where: { version },
    });

    if (existing) {
      return res.status(400).json({ error: 'Version already exists' });
    }

    const changelog = await db.changelog.create({
      data: {
        version,
        date: date ? new Date(date) : new Date(),
        published,
        changes: {
          create: changes.map((change, index) => ({
            type: change.type || 'feature',
            title: change.title || '',
            description: change.description || '',
            details: change.details ? JSON.stringify(change.details) : null,
            image: change.image || null,
            order: index,
          })),
        },
      },
      include: {
        changes: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return res.status(201).json(changelog);
  } catch (error) {
    console.error('Error creating changelog:', error);
    return res.status(500).json({ error: 'Failed to create changelog' });
  }
}
