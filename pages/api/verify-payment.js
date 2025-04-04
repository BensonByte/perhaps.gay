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
    if (!session?.user?.email) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    // First verify the specific checkout session
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    
    // If the session is not paid, check transaction history
    if (checkoutSession.payment_status !== 'paid') {
      // Search for any successful payments from this email
      const payments = await stripe.paymentIntents.search({
        query: `email:'${session.user.email}' AND status:'succeeded'`,
      });

      // If we find successful payments, verify the amount matches our PRO price
      const validPayment = payments.data.some(payment => 
        payment.amount === 499 && // $4.99 in cents
        payment.currency.toLowerCase() === 'usd'
      );

      if (!validPayment) {
        return res.status(400).json({ error: 'No valid payment found' });
      }
    }
    
    // If we get here, either the session was paid or we found a valid payment
    // Update user's PRO status and mark as purchased
    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        isPro: true,
        hasPurchasedPro: true 
      },
    });
    
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({ error: 'Failed to verify payment' });
  }
} 