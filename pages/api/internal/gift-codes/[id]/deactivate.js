import { db as prisma } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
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

    // Delete the gift code
    const deletedGiftCode = await prisma.giftCode.delete({
      where: { id },
    });

    return res.status(200).json(deletedGiftCode);
  } catch (error) {
    console.error('Error deactivating gift code:', error);
    return res.status(500).json({ error: 'Failed to deactivate gift code' });
  }
}