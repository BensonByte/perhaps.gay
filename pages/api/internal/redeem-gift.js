import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';

// Rate limiting map to prevent duplicate redemptions
const redeemAttempts = new Map();
const COOLDOWN_MS = 2000; // 2 seconds cooldown

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { giftCode } = req.body;
    if (!giftCode) {
      return res.status(400).json({ error: 'Gift code is required' });
    }

    // Check for duplicate redemption attempts
    const userId = session.user.id;
    const key = `${userId}:${giftCode}`;
    const lastAttempt = redeemAttempts.get(key);
    const now = Date.now();

    if (lastAttempt && now - lastAttempt < COOLDOWN_MS) {
      return res.status(429).json({ error: 'Please wait before trying again' });
    }
    redeemAttempts.set(key, now);

    // Check if user already has PRO
    const currentUser = await db.user.findUnique({
      where: { id: userId },
      select: { isPro: true, hasPurchasedPro: true }
    });

    if (currentUser?.isPro || currentUser?.hasPurchasedPro) {
      return res.status(400).json({ error: 'You already have PRO status' });
    }

    // Find and validate the gift code
    const gift = await db.giftCode.findUnique({
      where: { code: giftCode },
      include: {
        redeemedBy: {
          select: {
            id: true,
            email: true,
            handle: true
          }
        }
      }
    });

    if (!gift) {
      return res.status(404).json({ error: 'Invalid gift code' });
    }

    if (gift.isRedeemed) {
      return res.status(400).json({ 
        error: 'Gift code has already been redeemed',
        redeemedBy: gift.redeemedBy
      });
    }

    // Start a transaction to update both the gift code and user
    const result = await db.$transaction(async (prisma) => {
      // Mark the gift code as redeemed
      await prisma.giftCode.update({
        where: { id: gift.id },
        data: {
          isRedeemed: true,
          redeemedById: session.user.id,
          redeemedAt: new Date(),
        },
      });

      // Upgrade the user to PRO with lifetime access
      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          hasPurchasedPro: true,
          isPro: true, // Ensure PRO features are enabled
        },
      });
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error redeeming gift code:', error);
    return res.status(500).json({ error: 'Failed to redeem gift code' });
  }
}