import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';

export default async function handler(req, res) {
  const auth = await verifyAdminAuth(req, res, 'resolve_reports');
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'PATCH') {
    return res.status(405).end();
  }

  try {
    const { id } = req.query;
    const { status, resolution } = req.body;

    if (!['RESOLVED', 'DISMISSED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be RESOLVED or DISMISSED' });
    }

    const report = await db.shoutReport.findUnique({ where: { id } });
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const updated = await db.shoutReport.update({
      where: { id },
      data: {
        status,
        resolution: resolution || null,
        resolvedBy: auth.staffUser.id,
        resolvedAt: new Date(),
      },
    });

    await logModerationAction(
      auth.staffUser.id,
      status === 'RESOLVED' ? 'resolve_report' : 'dismiss_report',
      'report',
      id,
      { resolution, previousStatus: report.status }
    );

    return res.status(200).json({ report: updated });
  } catch (error) {
    console.error('Error updating report:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
