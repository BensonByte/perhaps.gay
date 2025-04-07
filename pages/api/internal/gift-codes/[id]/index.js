import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  // Only allow DELETE method
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authorization
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ error: 'Gift code ID is required' });
    }

    // Check if the gift code exists
    const giftCode = await db.giftCode.findUnique({
      where: { id },
    });

    if (!giftCode) {
      return res.status(404).json({ error: 'Gift code not found' });
    }

    // Delete the gift code
    const deletedGiftCode = await db.giftCode.delete({
      where: { id },
    });

    return res.status(200).json({ success: true, deletedGiftCode });
  } catch (error) {
    console.error('Error deleting gift code:', error);
    return res.status(500).json({ error: 'Failed to delete gift code' });
  }
} 