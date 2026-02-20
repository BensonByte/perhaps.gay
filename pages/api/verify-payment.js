import { stripe } from '@/utils/stripe';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user?.email) {
      return res.status(404).json({ error: 'User email not found' });
    }

    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);

    if (checkoutSession.customer_email !== user.email) {
      return res
        .status(403)
        .json({
          error:
            'The billing email associated with this purchase does not match your account email.',
        });
    }

    if (checkoutSession.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Payment not completed' });
    }

    await db.user.update({
      where: { id: session.user.id },
      data: {
        isPro: true,
        hasPurchasedPro: true,
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
}
