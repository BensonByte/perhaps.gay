/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:12:17 C3T
 */
import { db } from '@/lib/db';
import {
  isValidEmail,
  checkRateLimit,
  getClientIp,
} from '@/lib/validation';

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Rate limiting - 5 registration attempts per IP per hour
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(`register:${clientIp}`, 5, 3600000);
    
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: 'Too many registration attempts. Please try again later.',
        retryAfter: Math.ceil(rateCheck.retryAfter / 1000),
      });
    }

    const { email } = req.body;

    // Validate email is provided and is a string
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Sanitize and validate email format
    const sanitizedEmail = email.trim().toLowerCase();
    
    if (!isValidEmail(sanitizedEmail)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: sanitizedEmail },
    });

    if (existingUser) {
      // Don't reveal if email exists for privacy, but prevent duplicate
      // In production with email auth, this would trigger a "sign in" flow instead
      return res.status(400).json({ 
        error: 'Unable to create account with this email' 
      });
    }

    // Create user with sanitized email
    const user = await db.user.create({
      data: {
        email: sanitizedEmail,
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      id: user.id,
      email: user.email,
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle unique constraint violation (race condition)
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        error: 'Unable to create account with this email' 
      });
    }
    
    return res.status(500).json({ error: 'Registration failed' });
  }
}
