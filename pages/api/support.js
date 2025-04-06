import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth/[...nextauth]';
import axios from 'axios';
import { rateLimit } from '@/lib/rate-limit';

// Create a rate limiter that allows 3 submissions per IP per hour
const limiter = rateLimit({
  interval: 60 * 60 * 1000, // 1 hour
  uniqueTokenPerInterval: 500, // Max 500 users per interval
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get IP address
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
      await limiter.check(res, 3, ip); // 3 requests per IP
    } catch {
      return res.status(429).json({
        error: 'Too many requests. Please try again later.',
        rateLimitReached: true,
      });
    }

    const session = await getServerSession(req, res, authOptions);
    const { email, subject, message } = req.body;

    // Validate required fields
    if (!email || !subject || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Send to Formspree
    const formspreeResponse = await axios.post(
      process.env.FORMSPREE_ENDPOINT,
      {
        email,
        subject,
        message,
        userEmail: session?.user?.email || 'Not logged in',
        userId: session?.user?.id || 'Not logged in',
        ipAddress: ip, // Include IP for tracking
      },
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );

    if (formspreeResponse.status === 200) {
      return res.status(200).json({ success: true });
    } else {
      throw new Error('Failed to submit form');
    }
  } catch (error) {
    console.error('Support form submission error:', error);
    return res.status(500).json({
      error: error.response?.data?.error || 'Failed to submit form',
      rateLimitReached: error.response?.status === 429,
    });
  }
}
