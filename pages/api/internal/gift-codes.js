import { verifyAdminAuth } from '@/utils/admin-auth';
import { db } from '@/lib/db';

export default async function handler(req, res) {
  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const session = auth.session;

    switch (req.method) {
      case 'GET':
        // Fetch all gift codes with redemption details
        const giftCodes = await db.giftCode.findMany({
          orderBy: { createdAt: 'desc' },
          include: {
            redeemedBy: {
              select: {
                id: true,
                name: true,
                email: true,
                handle: true,
              },
            },
            createdBy: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        }).catch(error => {
          console.error('Error fetching gift codes:', error);
          throw new Error('Failed to fetch gift codes');
        });

        return res.status(200).json(giftCodes);

      case 'POST':
        // Create a new gift code
        const { count = 1 } = req.body;
        const codes = [];

        for (let i = 0; i < count; i++) {
          // Generate a more secure and longer gift code (16 characters)
          const randomPart1 = Math.random().toString(36).substring(2, 8).toUpperCase();
          const randomPart2 = Math.random().toString(36).substring(2, 8).toUpperCase();
          const timestamp = Date.now().toString(36).substring(4, 9).toUpperCase();
          const code = `${randomPart1}-${timestamp}-${randomPart2}`;
          
          const giftCode = await db.giftCode.create({
            data: {
              code,
              createdById: session.user.id,
            },
          });
          codes.push(giftCode);
        }

        return res.status(201).json(codes);

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error handling gift codes:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}