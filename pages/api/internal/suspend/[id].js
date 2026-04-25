import { db } from '@/lib/db';
import { verifyAdminAuth, logModerationAction } from '@/utils/admin-auth';
import { sendDataExportEmail } from '@/lib/data-export-email';

export default async function handler(req, res) {
  // Verify admin authentication
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  const { suspended, reason } = req.body;

  if (typeof suspended !== 'boolean') {
    return res
      .status(400)
      .json({ error: 'Suspended status must be a boolean' });
  }

  // When suspending, a reason is required
  if (suspended && (!reason || !reason.trim())) {
    return res.status(400).json({ error: 'Reason is required for suspension' });
  }

  try {
    // Get user details for email notification
    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        isSuspended: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user suspension status
    const updatedUser = await db.user.update({
      where: { id },
      data: { isSuspended: suspended },
    });

    // If suspending, create a suspension record with reason and send email
    if (suspended) {
      // Create the alert
      await db.userAlert.create({
        data: {
          userId: id,
          type: 'violation',
          message: `Your account has been suspended. Reason: ${reason}`,
          dismissed: false,
        },
      });

      // Generate a unique ticket ID
      const timestamp = new Date().getTime();
      const randomChars = Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase();
      const shortTicketId = `VIB-${randomChars}`;

      // Send email notification
      await sendDataExportEmail({
        to: user.email,
        subject: `[${shortTicketId}] Account Suspension Notification`,
        html: `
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
                                  })}, ${new Date().toLocaleTimeString(
                                    'en-US',
                                    {
                                      hour: 'numeric',
                                      minute: '2-digit',
                                      timeZoneName: 'short',
                                    }
                                  )}
                                </p>
                                
                                <div dir="auto" style="color:#2b2e2f;font-family:'Lucida Sans Unicode','Lucida Grande','Tahoma',Verdana,sans-serif;font-size:14px;line-height:22px;margin:15px 0">
                                  Hello ${user.name || 'User'},<br><br>
                                  
                                  Your account has been suspended for the following reason:<br>
                                  ${reason}<br><br>
                                  
                                  If you believe this is a mistake, please reply to this email to appeal the suspension.<br><br>
                                  
                                  Sincerely,<br>
                                  Benson<br>
                                  Customer Support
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
                          <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+suspension+${shortTicketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `,
        text: `##- Please type your reply above this line -##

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

Hello ${user.name || 'User'},

Your account has been suspended for the following reason:
${reason}

If you believe this is a mistake, please reply to this email to appeal the suspension.

Sincerely,
Benson
Customer Support

---
Reference: ${shortTicketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+suspension+${shortTicketId}`,
      });
    }
    // If unsuspending, create a notification
    else {
      await db.userAlert.create({
        data: {
          userId: id,
          type: 'info',
          message: 'Your account has been unsuspended and is now active.',
          dismissed: false,
        },
      });
    }

    await logModerationAction(
      auth.session.user.id,
      suspended ? 'suspend_user' : 'unsuspend_user',
      'user',
      id,
      { reason: reason || null }
    );

    return res.status(200).json({
      success: true,
      suspended,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Suspension error:', error);
    return res
      .status(500)
      .json({ error: 'Failed to update suspension status' });
  }
}
