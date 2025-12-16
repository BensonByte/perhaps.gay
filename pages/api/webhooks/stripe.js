/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:13:07 C3T
 */
import { stripe } from '@/utils/stripe';
import { buffer } from 'micro';
import prisma from '@/lib/prisma';
import { isValidId } from '@/lib/validation';
import { sendEmail, proUpgradeEmail } from '@/lib/email';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function handlePaymentSuccess(session) {
  const userId = session.metadata?.userId;

  if (!userId) {
    console.error('Webhook error: No userId found in session metadata');
    throw new Error('No userId found in session metadata');
  }

  // Validate userId format
  if (!isValidId(userId)) {
    console.error('Webhook error: Invalid userId format');
    throw new Error('Invalid userId format');
  }

  // Verify user exists before updating
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, isPro: true, email: true, name: true },
  });

  if (!user) {
    console.error(`Webhook error: User not found: ${userId}`);
    throw new Error('User not found');
  }

  // Skip if already Pro (idempotency)
  if (user.isPro) {
    console.log(`User ${userId} is already Pro, skipping update`);
    return;
  }

  // Update user's PRO status and mark as purchased
  await prisma.user.update({
    where: { id: userId },
    data: {
      isPro: true,
      hasPurchasedPro: true,
    },
  });

  console.log(`Successfully upgraded user ${userId} to Pro`);

  // Send PRO upgrade welcome email
  if (user.email) {
    try {
      const html = proUpgradeEmail({ name: user.name });
      await sendEmail({
        to: user.email,
        subject: 'Welcome to Vibez PRO! 🚀',
        html,
        sender: 'Ben Trimmer <ben@vibez.lol>',
      });
      console.log(`PRO upgrade email sent to ${user.email}`);
    } catch (emailError) {
      console.error('Failed to send PRO upgrade email:', emailError);
      // Don't fail the webhook if email fails
    }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verify Stripe is initialized
  if (!stripe) {
    console.error('Stripe is not initialized');
    return res.status(500).json({ error: 'Payment system not configured' });
  }

  // Verify webhook secret is configured - NO FALLBACK
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured');
    return res.status(500).json({ error: 'Webhook not configured' });
  }

  const signature = req.headers['stripe-signature'];
  if (!signature) {
    console.error('Missing stripe-signature header');
    return res.status(400).json({ error: 'Missing signature' });
  }

  let event;
  const buf = await buffer(req);

  try {
    event = stripe.webhooks.constructEvent(buf, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: 'Invalid signature' });
  }

  // Handle different event types
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('Processing checkout.session.completed:', session.id);
        await handlePaymentSuccess(session);
        break;

      case 'payment_intent.succeeded':
        // Log but don't process - we use checkout.session.completed
        console.log('Payment intent succeeded:', event.data.object.id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    // Return 200 to prevent Stripe from retrying for handled errors
    // Only return 500 for unexpected errors
    return res.status(200).json({ received: true, error: error.message });
  }
}
