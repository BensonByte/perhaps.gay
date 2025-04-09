import { getSession } from 'next-auth/react';
import { db } from '@/lib/db';
import { sendAccountDeletionEmail } from '@/lib/account-deletion-email';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getSession({ req });

    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user details before deletion
    const user = await db.user.findUnique({
      where: {
        email: session.user.email,
      },
      select: {
        email: true,
        name: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate a unique ticket ID
    const timestamp = new Date().getTime();
    const randomChars = Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase();
    const shortTicketId = `VIB-${randomChars}`;

    // Send account deletion notification first
    console.log('\n=== ACCOUNT DELETION PROCESS STARTED ===');
    console.log(
      'User details:',
      JSON.stringify(
        {
          email: user.email,
          name: user.name,
        },
        null,
        2
      )
    );

    const emailText = `##- Please type your reply above this line -##

Benson (Vibez.lol)
${new Date().toLocaleDateString('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})}, ${new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    })}

Hey ${user.name || 'there'},

Farewell, partner! I wanted to personally reach out to confirm that your Vibez.lol account has been deleted.

I'm genuinely sad to see you go. Every user is important to us, and I truly appreciate you being part of our journey. If there's anything we could have done better to keep you around, I'd love to hear your thoughts - just hit reply and let me know.

If you didn't request this deletion, please reply to this email immediately so I can help sort this out.

Thanks for being part of our community. You'll always be welcome back!

Best,
Benson
CEO & Founder, Vibez.lol

---
Reference: ${shortTicketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+account+deletion+${shortTicketId}`;

    console.log('\n📧 Email content prepared, sending email...');

    const emailHtml = `
      <div style="width:100%!important;margin:0;padding:0">
        <div style="padding:10px;line-height:18px;font-family:'Lucida Grande',Verdana,Arial,sans-serif;font-size:12px;color:#444444">
          <div style="color:#b5b5b5">##- Please type your reply above this line -##</div>
          
          <div style="margin-top:25px">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
              <tbody>
                <tr>
                  <td width="100%" style="padding:15px 0;border-top:1px dotted #c5c5c5">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed" role="presentation">
                      <tbody>
                        <tr>
                          <td width="100%" style="padding:0;margin:0" valign="top">
                            <p style="font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:15px;line-height:18px;margin-bottom:0;margin-top:0;padding:0;color:#1b1d1e">
                              <strong>Benson</strong> (Vibez.lol)
                            </p>
                            <p style="font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:13px;line-height:25px;margin-bottom:15px;margin-top:0;padding:0;color:#bbbbbb">
                              ${new Date().toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })}, ${new Date().toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                timeZoneName: 'short',
                              })}
                            </p>
                            
                            <div dir="auto" style="color:#2b2e2f;font-family:'Lucida Sans Unicode','Lucida Grande','Tahoma',Verdana,sans-serif;font-size:14px;line-height:22px;margin:15px 0">
                              Hey ${user.name || 'there'},<br><br>
                              
                              Farewell, partner! I wanted to personally reach out to confirm that your Vibez.lol account has been deleted.<br><br>
                              
                              I'm genuinely sad to see you go. Every user is important to us, and I truly appreciate you being part of our journey. If there's anything we could have done better to keep you around, I'd love to hear your thoughts - just hit reply and let me know.<br><br>
                              
                              If you didn't request this deletion, please reply to this email immediately so I can help sort this out.<br><br>
                              
                              Thanks for being part of our community. You'll always be welcome back!<br><br>
                              
                              Best,<br>
                              Benson<br>
                              CEO & Founder, Vibez.lol
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div style="margin-top:25px;padding:15px 0;border-top:1px dotted #c5c5c5">
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed" role="presentation">
              <tbody>
                <tr>
                  <td width="100%" style="padding:0;margin:0" valign="middle">
                    <p style="margin:0;font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:13px;color:#b5b5b5">
                      Reference: <span style="color:#666666">${shortTicketId}</span> • 
                      <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+account+deletion+${shortTicketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    const emailSent = await sendAccountDeletionEmail({
      to: user.email,
      subject: `[${shortTicketId}] Account Deletion Confirmation`,
      html: emailHtml,
      text: emailText,
    });

    if (!emailSent) {
      console.error('\n❌ Email sending failed, aborting account deletion');
      return res
        .status(500)
        .json({
          error:
            'Failed to send account deletion notification. Please try again.',
        });
    }

    console.log('\n✅ Account deletion notification sent successfully');
    console.log('\n🗑️ Proceeding with account deletion...');

    // Delete the user and all related data (Prisma will handle cascading deletes)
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
