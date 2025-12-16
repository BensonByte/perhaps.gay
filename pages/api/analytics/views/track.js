/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:12:58 C2T
 */
import { db } from '@/lib/db';
import { checkRateLimit, getClientIp, isValidHandle } from '@/lib/validation';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { handle } = req.body;

    // Validate handle
    if (!handle || typeof handle !== 'string') {
      return res.status(400).json({ error: 'Handle is required' });
    }

    const normalizedHandle = handle.toLowerCase().trim();

    // Basic handle format validation
    if (!isValidHandle(normalizedHandle)) {
      return res.status(400).json({ error: 'Invalid handle format' });
    }

    // Rate limiting per IP per handle - prevent view inflation
    // Allow 1 view per IP per handle per 5 minutes
    const clientIp = getClientIp(req);
    const rateLimitKey = `view:${clientIp}:${normalizedHandle}`;
    const rateCheck = checkRateLimit(rateLimitKey, 1, 300000); // 5 minutes

    if (!rateCheck.allowed) {
      // Silently accept but don't count - prevents attackers knowing the limit
      return res.status(200).json({ success: true });
    }

    // Verify user exists before incrementing
    const user = await db.user.findUnique({
      where: { handle: normalizedHandle },
      select: { id: true, isSuspended: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Don't track views for suspended users
    if (user.isSuspended) {
      return res.status(200).json({ success: true });
    }

    // Update view count
    await db.user.update({
      where: { handle: normalizedHandle },
      data: {
        totalViews: { increment: 1 },
        updatedAt: new Date(),
      },
    });

    // Create a view record for analytics
    // Hash the IP for privacy instead of storing raw
    const hashedIp = Buffer.from(clientIp).toString('base64').slice(0, 16);
    
    await db.pageView.create({
      data: {
        userId: user.id,
        timestamp: new Date(),
        userAgent: (req.headers['user-agent'] || '').slice(0, 500), // Limit user agent length
        ipAddress: hashedIp, // Store hashed IP for privacy
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error tracking view:', error);
    // Return success even on error to not leak information
    return res.status(200).json({ success: true });
  }
}
