import { db } from '@/lib/db';
import { nanoid } from 'nanoid';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {

    // Generate a unique gift code
    const code = nanoid(10);

    // Create the gift code in the database
    const giftCode = await db.giftCode.create({
      data: {
        code,
        createdById: auth.session.user.id,
        isRedeemed: false,
      },
    });

    return res.status(200).json({
      code: giftCode.code,
      redeemUrl: `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/gift?code=${giftCode.code}`,
    });
  } catch (error) {
    console.error('Error generating gift code:', error);
    return res.status(500).json({ error: 'Failed to generate gift code' });
  }
}