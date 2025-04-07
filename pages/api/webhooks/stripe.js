import { stripe } from '@/utils/stripe';
import { buffer } from 'micro';
import prisma from '@/lib/prisma';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function handlePaymentSuccess(session) {
  const userId = session.metadata.userId;
  
  if (!userId) {
    throw new Error('No userId found in session metadata');
  }

  // Update user's PRO status and mark as purchased
  await prisma.user.update({
    where: { id: userId },
    data: { 
      isPro: true,
      hasPurchasedPro: true 
    },
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!stripe) {
    console.error('Stripe is not initialized');
    return res.status(500).json({ error: 'Stripe is not initialized' });
  }

  const signature = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test';
  const buf = await buffer(req);

  try {
    const event = stripe.webhooks.constructEvent(
      buf,
      signature,
      webhookSecret
    );

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
         console.log('Payment successful:', session);
        await handlePaymentSuccess(session);
        break;
      
      default:
         console.log(`Unhandled event type: ${event.type}`);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(400).json({ error: error.message });
  }
} 