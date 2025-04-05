import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { db } from '@/lib/db';
import { ADMIN_EMAILS } from '@/utils/constants';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  // Check if user is authenticated and is an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'PUT') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;
    const {
      name,
      handle,
      email,
      bio,
      pronouns,
      isPro,
      hasPurchasedPro,
      isVerified,
      isStaff,
      isPartner,
      isEarlySupporter,
      isCompany,
      companyName,
      isAdultContent,
      isSuspended,
    } = req.body;

    // Validate required fields
    if (!id) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Update user in database
    const updatedUser = await db.user.update({
      where: { id },
      data: {
        name,
        handle,
        email,
        bio,
        pronouns,
        isPro,
        hasPurchasedPro,
        isVerified,
        isStaff,
        isPartner,
        isEarlySupporter,
        isCompany,
        companyName,
        isAdultContent,
        isSuspended,
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
