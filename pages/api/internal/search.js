// fixed 4/7/2025

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;

    if (!handle || typeof handle !== 'string') {
      return res.status(400).json({ message: 'Invalid handle' });
    }

    // Convert handle to lowercase for case-insensitive lookup
    const lowerHandle = handle.toLowerCase();

    // console.log('Searching for handle:', lowerHandle);

    const user = await db.user.findFirst({
      where: {
        handle: lowerHandle,
      },
    });

    if (!user) {
    //   console.log('No user found for handle:', lowerHandle);
      return res.status(404).json({ message: 'User not found' });
    }

    // Parse JSON fields
    if (user.themePalette) {
      try {
        user.themePalette = JSON.parse(user.themePalette);
      } catch (e) {
        console.error('Error parsing themePalette:', e);
        user.themePalette = null;
      }
    }

    // console.log('Found user:', user.id);
    return res.status(200).json(user);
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
