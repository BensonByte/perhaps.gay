import prisma from '@/lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get the first banner
    const banner = await prisma.maintenanceBanner.findFirst();

    if (!banner) {
      return res.status(200).json({
        isActive: false,
        message: '',
        type: 'info',
        startTime: null,
        endTime: null,
      });
    }

    // Check if the banner is active and if the current time is within the specified range
    if (banner.isActive) {
      const now = new Date();

      // If both startTime and endTime are set, check if current time is within that range
      if (banner.startTime && banner.endTime) {
        const isInTimeRange = now >= banner.startTime && now <= banner.endTime;
        return res.status(200).json({
          ...banner,
          isActive: isInTimeRange,
        });
      }
    }

    return res.status(200).json(banner);
  } catch (error) {
    console.error('Error retrieving banner settings:', error);
    return res
      .status(500)
      .json({ error: 'Failed to retrieve banner settings' });
  }
}
