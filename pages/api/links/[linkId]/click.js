/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 02:52:34 C3T
 */
import { db } from '@/lib/db';
import {
  getDeviceType,
  getBrowserName,
  getCountryFromHeaders,
} from '@/utils/analytics';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { linkId } = req.query;

    if (!linkId) {
      return res.status(400).json({ error: 'Link ID is required' });
    }

    // Get link to find the owner
    const link = await db.link.findUnique({
      where: { id: linkId },
      select: { userId: true },
    });

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Extract analytics data from request
    const userAgent = req.headers['user-agent'] || '';
    const referrer = req.headers['referer'] || req.body?.referrer || null;
    const device = getDeviceType(userAgent);
    const browser = getBrowserName(userAgent);
    const country = getCountryFromHeaders(req.headers);

    // Update the link's click count and record the click event
    const [updatedLink] = await db.$transaction([
      db.link.update({
        where: { id: linkId },
        data: {
          clicks: { increment: 1 },
          updatedAt: new Date(),
        },
        select: {
          id: true,
          clicks: true,
          updatedAt: true,
        },
      }),
      db.linkClick.create({
        data: {
          linkId: linkId,
          userId: link.userId,
          referrer,
          country,
          device,
          browser,
        },
      }),
    ]);

    return res.status(200).json(updatedLink);
  } catch (error) {
    console.error('Error registering click:', error);
    return res.status(500).json({ error: 'Failed to register click' });
  }
}
