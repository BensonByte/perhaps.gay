/**
 * Individual Changelog API
 * GET /api/internal/changelogs/[id] - Get single changelog
 * PATCH /api/internal/changelogs/[id] - Update changelog
 * DELETE /api/internal/changelogs/[id] - Delete changelog
 */
import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';
import { deleteFileByUrl, R2_PUBLIC_URL } from '@/lib/r2';

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Changelog ID is required' });
  }

  if (req.method === 'GET') {
    return handleGet(req, res, id);
  } else if (req.method === 'PATCH') {
    return handlePatch(req, res, id);
  } else if (req.method === 'DELETE') {
    return handleDelete(req, res, id);
  }
  
  return res.status(405).json({ error: 'Method not allowed' });
}

async function handleGet(req, res, id) {
  try {
    const changelog = await db.changelog.findUnique({
      where: { id },
      include: {
        changes: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!changelog) {
      return res.status(404).json({ error: 'Changelog not found' });
    }

    // Check permissions for unpublished
    if (!changelog.published) {
      try {
        const auth = await verifyAdminAuth(req, res);
        if (!auth.isAdmin) {
          return res.status(404).json({ error: 'Changelog not found' });
        }
      } catch {
        return res.status(404).json({ error: 'Changelog not found' });
      }
    }

    // Parse details JSON
    const formatted = {
      ...changelog,
      changes: changelog.changes.map(change => ({
        ...change,
        details: change.details ? JSON.parse(change.details) : [],
      })),
    };

    return res.status(200).json(formatted);
  } catch (error) {
    console.error('Error fetching changelog:', error);
    return res.status(500).json({ error: 'Failed to fetch changelog' });
  }
}

async function handlePatch(req, res, id) {
  try {
    const auth = await verifyAdminAuth(req, res);
    
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { version, date, published, changes } = req.body;

    // Check if changelog exists
    const existing = await db.changelog.findUnique({
      where: { id },
      include: { changes: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Changelog not found' });
    }

    // Update the changelog
    const updateData = {};
    if (version !== undefined) updateData.version = version;
    if (date !== undefined) updateData.date = new Date(date);
    if (published !== undefined) updateData.published = published;

    // If changes are provided, replace all entries
    if (changes !== undefined) {
      // Delete existing entries
      await db.changelogEntry.deleteMany({
        where: { changelogId: id },
      });

      // Create new entries
      await db.changelogEntry.createMany({
        data: changes.map((change, index) => ({
          changelogId: id,
          type: change.type || 'feature',
          title: change.title || '',
          description: change.description || '',
          details: change.details ? JSON.stringify(change.details) : null,
          image: change.image || null,
          order: index,
        })),
      });
    }

    const changelog = await db.changelog.update({
      where: { id },
      data: updateData,
      include: {
        changes: {
          orderBy: { order: 'asc' },
        },
      },
    });

    // Parse details JSON
    const formatted = {
      ...changelog,
      changes: changelog.changes.map(change => ({
        ...change,
        details: change.details ? JSON.parse(change.details) : [],
      })),
    };

    return res.status(200).json(formatted);
  } catch (error) {
    console.error('Error updating changelog:', error);
    return res.status(500).json({ error: 'Failed to update changelog' });
  }
}

async function handleDelete(req, res, id) {
  try {
    const auth = await verifyAdminAuth(req, res);
    
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get changelog with images to delete from R2
    const changelog = await db.changelog.findUnique({
      where: { id },
      include: { changes: true },
    });

    if (!changelog) {
      return res.status(404).json({ error: 'Changelog not found' });
    }

    // Delete images from R2
    for (const change of changelog.changes) {
      if (change.image?.startsWith(R2_PUBLIC_URL)) {
        try {
          await deleteFileByUrl(change.image);
        } catch (err) {
          console.error('Failed to delete changelog image:', err);
        }
      }
    }

    // Delete changelog (cascade deletes entries)
    await db.changelog.delete({
      where: { id },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error deleting changelog:', error);
    return res.status(500).json({ error: 'Failed to delete changelog' });
  }
}
