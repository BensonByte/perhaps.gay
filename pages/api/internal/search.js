// fixed 4/7/2025

import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

const MAX_RESULTS = 20;

function looksLikeEmail(str) {
  return str.includes('@');
}

function looksLikeId(str) {
  // CUID: starts with 'c', 20+ alphanumeric chars
  if (/^c[a-z0-9]{19,}$/i.test(str)) return true;
  // 24-char hex (e.g. MongoDB-style ObjectId)
  if (/^[a-f0-9]{24}$/i.test(str)) return true;
  return false;
}

export default async function handler(req, res) {
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const q = req.query.q || req.query.handle;

    if (!q || typeof q !== 'string') {
      return res.status(400).json({ message: 'Missing search query (q or handle param)' });
    }

    const term = q.trim();
    if (!term) {
      return res.status(400).json({ message: 'Search query cannot be empty' });
    }

    let where;

    if (looksLikeEmail(term)) {
      where = {
        email: { equals: term, mode: 'insensitive' },
      };
    } else if (looksLikeId(term)) {
      where = { id: term };
    } else {
      const lowerTerm = term.toLowerCase();
      where = {
        OR: [
          { handle: { contains: lowerTerm, mode: 'insensitive' } },
          { name: { contains: lowerTerm, mode: 'insensitive' } },
        ],
      };
    }

    const users = await db.user.findMany({
      where,
      take: MAX_RESULTS,
    });

    if (users.length === 0) {
      return res.status(404).json({ message: 'No users found', results: [] });
    }

    for (const user of users) {
      if (user.themePalette) {
        try {
          user.themePalette = JSON.parse(user.themePalette);
        } catch (e) {
          console.error('Error parsing themePalette:', e);
          user.themePalette = null;
        }
      }
    }

    return res.status(200).json(users);
  } catch (error) {
    console.error('Detailed error in search API:', {
      error: error.message,
      code: error.code,
      stack: error.stack,
    });
    return res.status(500).json({
      message: 'Internal server error',
      details: error.message,
    });
  }
}
