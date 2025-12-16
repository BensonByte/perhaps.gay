import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { db } from '@/lib/db';
import { logActivity, ACTIVITY_ACTIONS, ACTIVITY_CATEGORIES } from '@/lib/activity-logger';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { accountId } = req.body;

    if (!accountId) {
      return res.status(400).json({ error: 'Account ID is required' });
    }

    // Get user's accounts
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        email: true,
        accounts: {
          select: { id: true, provider: true },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find the account to disconnect
    const accountToDisconnect = user.accounts.find((acc) => acc.id === accountId);

    if (!accountToDisconnect) {
      return res.status(404).json({ error: 'Account not found' });
    }

    // Make sure user has at least one way to sign in
    // They need either another connected account or email magic link capability
    if (user.accounts.length === 1 && !user.email) {
      return res.status(400).json({
        error: 'Cannot disconnect your only sign-in method. Add an email or connect another account first.',
      });
    }

    // Delete the account connection
    await db.account.delete({
      where: { id: accountId },
    });

    // Log the activity
    await logActivity(session.user.id, ACTIVITY_ACTIONS.PROFILE_UPDATE, ACTIVITY_CATEGORIES.SECURITY, {
      description: `Disconnected ${accountToDisconnect.provider} account`,
      metadata: { provider: accountToDisconnect.provider },
      req,
    });

    return res.status(200).json({
      message: `${accountToDisconnect.provider} account disconnected`,
    });
  } catch (error) {
    console.error('Error disconnecting account:', error);
    return res.status(500).json({ error: 'Failed to disconnect account' });
  }
}



