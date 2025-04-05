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

    const user = await db.user.findFirst({
      where: {
        handle: {
          equals: lowerHandle,
          mode: 'insensitive',
        },
      },
      // Include all fields for admin view
      select: {
        id: true,
        name: true,
        username: true,
        bio: true,
        email: true,
        pronouns: true,
        image: true,
        handle: true,
        isAdultContent: true,
        isVerified: true,
        isPro: true,
        hasPurchasedPro: true,
        isCompany: true,
        companyName: true,
        isStaff: true,
        isPartner: true,
        isEarlySupporter: true,
        isSuspended: true,
        themePalette: true,
        buttonStyle: true,
        linksLocation: true,
        totalViews: true,
        createdAt: true,
        updatedAt: true,
        contactInfo: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
