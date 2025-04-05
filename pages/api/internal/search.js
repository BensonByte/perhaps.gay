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

    console.log('Searching for handle:', lowerHandle);

    const user = await db.user.findFirst({
      where: {
        handle: {
          equals: lowerHandle,
          mode: 'insensitive',
        },
      },
    });

    if (!user) {
      console.log('No user found for handle:', lowerHandle);
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('Found user:', user.id);

    // Add hasLifetimeAccess to the response
    const response = {
      id: user.id,
      name: user.name,
      username: user.username,
      bio: user.bio,
      email: user.email,
      pronouns: user.pronouns,
      image: user.image,
      handle: user.handle,
      isAdultContent: user.isAdultContent,
      isVerified: user.isVerified,
      isPro: user.isPro,
      isCompany: user.isCompany,
      companyName: user.companyName,
      isStaff: user.isStaff,
      isPartner: user.isPartner,
      isEarlySupporter: user.isEarlySupporter,
      isSuspended: user.isSuspended,
      themePalette: user.themePalette,
      buttonStyle: user.buttonStyle,
      linksLocation: user.linksLocation,
      totalViews: user.totalViews,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      contactInfo: user.contactInfo,
      hasLifetimeAccess: user.hasPurchasedPro || false, // Using hasPurchasedPro instead of subscription
    };

    return res.status(200).json(response);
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
