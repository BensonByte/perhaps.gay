import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  // GET: Retrieve current banner settings
  if (req.method === 'GET') {
    try {
      // Get the first banner or create one if it doesn't exist
      let banner = await db.maintenanceBanner.findFirst();

      if (!banner) {
        banner = await db.maintenanceBanner.create({
          data: {
            isActive: false,
            message:
              'Scheduled maintenance in progress. Some features may be unavailable.',
            type: 'info',
            startTime: null,
            endTime: null,
          },
        });
      }

      return res.status(200).json(banner);
    } catch (error) {
      console.error('Error retrieving banner settings:', error);
      return res
        .status(500)
        .json({ error: 'Failed to retrieve banner settings' });
    }
  }

  // POST: Update banner settings
  if (req.method === 'POST') {
    try {
      const {
        isActive,
        message,
        type,
        startTime,
        endTime,
        customBgColor,
        customTextColor,
        customBorderColor,
        isBold,
        isFullWidth,
      } = req.body;

      // Get the first banner or create one if it doesn't exist
      let banner = await db.maintenanceBanner.findFirst();

      if (banner) {
        banner = await db.maintenanceBanner.update({
          where: { id: banner.id },
          data: {
            isActive,
            message,
            type,
            startTime: startTime ? new Date(startTime) : null,
            endTime: endTime ? new Date(endTime) : null,
            customBgColor,
            customTextColor,
            customBorderColor,
            isBold: isBold || false,
            isFullWidth: isFullWidth || false,
            updatedAt: new Date(),
          },
        });
      } else {
        banner = await db.maintenanceBanner.create({
          data: {
            isActive,
            message,
            type,
            startTime: startTime ? new Date(startTime) : null,
            endTime: endTime ? new Date(endTime) : null,
            customBgColor,
            customTextColor,
            customBorderColor,
            isBold: isBold || false,
            isFullWidth: isFullWidth || false,
          },
        });
      }

      return res.status(200).json(banner);
    } catch (error) {
      console.error('Error updating banner settings:', error);
      return res
        .status(500)
        .json({ error: 'Failed to update banner settings' });
    }
  }

  // Return 405 for unsupported methods
  return res.status(405).json({ error: 'Method not allowed' });
}
