import { db } from '@/lib/db';
import { verifyAdminAuth } from '@/utils/admin-auth';
import { sendEmail } from '@/lib/email';
import { marketingEmail } from '@/lib/email-templates';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify admin authentication
    const auth = await verifyAdminAuth(req, res);
    if (!auth.success) {
      return res.status(auth.status).json({ error: auth.message });
    }

    const { subject, content, recipientIds, filter } = req.body;

    if (!subject || !content) {
      return res.status(400).json({ error: 'Subject and content are required' });
    }

    // Get recipients
    let recipients;
    
    if (recipientIds && recipientIds.length > 0) {
      recipients = await db.user.findMany({
        where: {
          id: { in: recipientIds },
          email: { not: null },
          isSuspended: false,
          marketingEmails: true,
        },
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
        },
      });
    } else {
      // Get all users based on filter
      const whereClause = {
        email: { not: null },
        isSuspended: false,
        marketingEmails: true,
      };

      switch (filter) {
        case 'pro':
          whereClause.OR = [
            { hasPurchasedPro: true },
            { isPro: true },
          ];
          break;
        case 'free':
          whereClause.hasPurchasedPro = false;
          whereClause.isPro = false;
          break;
        case 'inactive':
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          whereClause.updatedAt = { lt: thirtyDaysAgo };
          break;
        case 'recent':
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          whereClause.createdAt = { gt: sevenDaysAgo };
          break;
      }

      recipients = await db.user.findMany({
        where: whereClause,
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
        },
      });
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found' });
    }

    // Send emails in batches
    const BATCH_SIZE = 10;
    let sent = 0;
    let failed = 0;

    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);

      await Promise.all(
        batch.map(async (recipient) => {
          try {
            // Replace placeholders in content
            const personalizedContent = content
              .replace(/\{name\}/g, recipient.name || recipient.handle || 'there')
              .replace(/\{handle\}/g, recipient.handle || '');

            const personalizedSubject = subject
              .replace(/\{name\}/g, recipient.name || recipient.handle || 'there')
              .replace(/\{handle\}/g, recipient.handle || '');

            const html = marketingEmail({
              name: recipient.name || recipient.handle || 'there',
              subject: personalizedSubject,
              content: personalizedContent,
            });

            await sendEmail({
              to: recipient.email,
              subject: personalizedSubject,
              html,
            });

            sent++;
          } catch (error) {
            console.error(`Failed to send to ${recipient.email}:`, error);
            failed++;
          }
        })
      );

      // Small delay between batches to avoid rate limiting
      if (i + BATCH_SIZE < recipients.length) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    return res.status(200).json({
      success: true,
      sent,
      failed,
      total: recipients.length,
    });
  } catch (error) {
    console.error('Marketing email error:', error);
    return res.status(500).json({ error: 'Failed to send marketing emails' });
  }
}




