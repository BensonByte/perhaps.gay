import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { termsAccepted, refundPolicyAccepted } = req.body;

    if (!termsAccepted || !refundPolicyAccepted) {
      return res.status(400).json({ error: 'You must accept all agreements before continuing.' });
    }

    const termsEffectiveDate = process.env.TERMS_EFFECTIVE_DATE || new Date().toISOString().split('T')[0];

    await db.user.update({
      where: { id: session.user.id },
      data: {
        termsAccepted: true,
        refundPolicyAccepted: true,
        termsAcceptedAt: new Date(),
        termsEffectiveDateAccepted: termsEffectiveDate,
      },
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Accept terms error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
