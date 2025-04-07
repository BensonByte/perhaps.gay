import { stripe } from '@/utils/stripe';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import prisma from '@/lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get user from session
    const session = await getServerSession(req, res, authOptions);
   //  console.log('User session:', session);

    if (!session?.user?.email) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { sessionId } = req.body;
    // console.log('Verifying session ID:', sessionId);

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    // Verify the specific checkout session
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    console.log('Checkout session:', {
      id: checkoutSession.id,
      customer_email: checkoutSession.customer_email,
      payment_status: checkoutSession.payment_status,
      amount_total: checkoutSession.amount_total,
    });

    // Verify this session belongs to this user
    if (checkoutSession.customer_email !== session.user.email) {
      console.log('Email mismatch:', {
        session_email: session.user.email,
        customer_email: checkoutSession.customer_email,
      });
      return res
        .status(403)
        .json({ error: 'Session does not belong to this user' });
    }

    // Verify the payment status
    if (checkoutSession.payment_status !== 'paid') {
    //   console.log('Payment not completed:', checkoutSession.payment_status);
      return res.status(400).json({ error: 'Payment not completed' });
    }

    // If we get here, the payment was successful
    // Update user's PRO status and mark as purchased
   //  console.log('Updating user PRO status for ID:', session.user.id);
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        isPro: true,
        hasPurchasedPro: true,
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
   //  console.error('Error verifying payment:', error);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
}
