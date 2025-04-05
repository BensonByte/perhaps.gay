import { stripe } from '@/utils/stripe';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';

const PRICE_ID = process.env.STRIPE_PRICE_ID;
const PRICE_AMOUNT = 499; // $4.99 in cents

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

    // Get the origin from request headers
    const origin =
      req.headers.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      'http://localhost:3000';

    // Prepare line items based on whether we have a price ID
    let line_items;
    if (PRICE_ID) {
      line_items = [
        {
          price: PRICE_ID,
          quantity: 1,
        },
      ];
    } else {
      // Fallback to price_data if no PRICE_ID is set
      line_items = [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Account Upgrade PRO',
              description: 'Unlock premium features and customization options',
            },
            unit_amount: PRICE_AMOUNT,
          },
          quantity: 1,
        },
      ];
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items,
      success_url: `${origin}/onboarding/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/onboarding/upgrade?canceled=true`,
      customer_email: session.user.email,
      metadata: {
        userId: session.user.id,
      },
    });

    return res.status(200).json({ sessionId: checkoutSession.id });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return res.status(500).json({
      error: 'Failed to create checkout session',
      details: error.message,
    });
  }
}
