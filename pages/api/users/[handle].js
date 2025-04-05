import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { handle } = req.query;

    if (!handle || typeof handle !== 'string') {
      return res.status(404).json({ message: 'Invalid handle' });
    }

    // Convert handle to lowercase for case-insensitive lookup
    const lowerHandle = handle.toLowerCase();

    const user = await db.user.findFirst({
      where: {
        handle: {
          equals: lowerHandle,
          mode: 'insensitive', // Add case-insensitive mode
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        bio: true,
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
        redirectUrl: true,
        backgroundImage: true,
        musicUrl: true,
        profilePictureShape: true,
        headingFont: true,
        bodyFont: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.log(error);
    return res.status(404).json({ message: 'User not found' });
  }
}
