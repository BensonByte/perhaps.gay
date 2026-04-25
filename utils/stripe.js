import { loadStripe } from '@stripe/stripe-js';
import Stripe from 'stripe';

let stripe;

// Initialize Stripe only on the server side
if (typeof window === 'undefined' && process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2023-10-16', // Specify the latest stable API version
  });
}

// Load Stripe for client-side
let stripePromise;
const getStripe = () => {
  if (!stripePromise && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

// PRO subscription price (in cents)
const PRO_SUBSCRIPTION_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID;

export { stripe, getStripe, PRO_SUBSCRIPTION_PRICE_ID }; 