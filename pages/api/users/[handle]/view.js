import { db } from '@/lib/db';
import {
  getDeviceType,
  getBrowserName,
  getCountryFromHeaders,
} from '@/utils/analytics';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { handle } = req.query;

    if (!handle) {
      return res.status(400).json({ error: 'Handle is required' });
    }

    const user = await db.user.findFirst({
      where: {
        handle: handle.toLowerCase(),
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userAgent = req.headers['user-agent'] || '';
    const referrer = req.headers['referer'] || req.body?.referrer || null;
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0] ||
      req.headers['x-real-ip'] ||
      req.socket?.remoteAddress ||
      'unknown';
    const device = getDeviceType(userAgent);
    const browser = getBrowserName(userAgent);
    const country = getCountryFromHeaders(req.headers);

    const [updatedUser] = await db.$transaction([
      db.user.update({
        where: { id: user.id },
        data: {
          totalViews: { increment: 1 },
          updatedAt: new Date(),
        },
        select: {
          totalViews: true,
        },
      }),
      db.pageView.create({
        data: {
          userId: user.id,
          userAgent,
          ipAddress,
          referrer,
          country,
          device,
          browser,
        },
      }),
    ]);

    return res.status(200).json({ totalViews: updatedUser.totalViews });
  } catch (error) {
    console.error('View increment error:', error);
    return res.status(500).json({
      error: 'Failed to increment view count',
      details: error.message,
    });
  }
}
