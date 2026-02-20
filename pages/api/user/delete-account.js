import { getSession } from 'next-auth/react';
import { db } from '@/lib/db';
import { sendEmail, accountDeletionEmail } from '@/lib/email';
import { deleteAllUserFiles, isR2Configured } from '@/lib/r2';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getSession({ req });

    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await db.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('\n=== ACCOUNT DELETION PROCESS STARTED ===');
    console.log('User:', { email: user.email, name: user.name });

    const emailHtml = accountDeletionEmail({ name: user.name });
    const emailText = `Hi ${user.name || 'there'},

Your Vibez account has been deleted. All your data — profile, links, analytics, and personal information — has been permanently removed from our systems.

I'm genuinely sorry to see you go. If there's anything we could have done better, I'd really appreciate hearing about it.

If you ever decide to come back, you're always welcome.

Take care,
Benson

---
Vibez · vibez.lol`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Your Vibez account has been deleted',
        html: emailHtml,
        text: emailText,
        sender: 'Ben Trimmer <ben@vibez.lol>',
      });
      console.log('\n✅ Account deletion notification sent successfully');
    } catch (emailError) {
      console.error('\n❌ Email sending failed:', emailError);
      return res.status(500).json({
        error: 'Failed to send account deletion notification. Please try again.',
      });
    }

    console.log('\n🗑️ Proceeding with account deletion...');

    if (isR2Configured()) {
      try {
        console.log('\nDeleting user files from R2...');
        const r2Result = await deleteAllUserFiles(user.id);
        console.log(`Deleted ${r2Result.deleted} files from R2`);
      } catch (r2Error) {
        console.error('R2 file deletion failed (continuing with account deletion):', r2Error);
        // R2 cleanup is best-effort
      }
    }

    await db.user.delete({
      where: {
        email: session.user.email,
      },
    });

    console.log('\n✅ Account deletion completed successfully');
    return res.status(200).json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('\n❌ Error in account deletion process:', {
      message: error.message,
      stack: error.stack,
    });
    return res.status(500).json({ error: 'Failed to delete account' });
  }
}
