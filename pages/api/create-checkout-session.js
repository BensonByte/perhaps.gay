import { stripe } from '@/utils/stripe';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import { db } from '@/lib/db';

// Define price IDs for different tiers
const PRICE_IDS = {
  regular: process.env.STRIPE_PRICE_ID,
  onboarding: process.env.STRIPE_ONBOARDING_PRICE_ID,
};

// Fallback pricing for development/testing
const FALLBACK_PRICING = {
  regular: {
    amount: 700, // $7.00 in cents
    description: 'Account Upgrade PRO',
  },
  onboarding: {
    amount: 499, // $4.99 in cents
    description: 'Account Upgrade PRO - Onboarding Special',
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get user from session
    const session = await getServerSession(req, res, authOptions);

    // Check if user is authenticated
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Get the user's email from the database
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });

    if (!user?.email) {
      return res.status(404).json({ error: 'User email not found' });
    }

    // Get the origin from request headers
    const origin =
      req.headers.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      'http://localhost:3000';

    // Check if request is from onboarding flow
    const isOnboarding = req.headers.referer?.includes('/onboarding');
    const priceId = isOnboarding ? PRICE_IDS.onboarding : PRICE_IDS.regular;
    const fallbackPricing = isOnboarding
      ? FALLBACK_PRICING.onboarding
      : FALLBACK_PRICING.regular;

    // Prepare line items - use price ID if available, otherwise fallback to manual price data
    const line_items = [
      priceId
        ? {
            price: priceId,
            quantity: 1,
          }
        : {
            price_data: {
              currency: 'usd',
              product_data: {
                name: fallbackPricing.description,
                description:
                  'Unlock premium features and customization options',
              },
              unit_amount: fallbackPricing.amount,
            },
            quantity: 1,
          },
    ];

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items,
      success_url: `${origin}/onboarding/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/onboarding/upgrade?canceled=true`,
      customer_email: user.email,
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
