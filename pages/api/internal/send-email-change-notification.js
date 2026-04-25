import { verifyAdminAuth } from '@/utils/admin-auth';
import { sendDataExportEmail } from '@/lib/data-export-email';
import { getNextSupportMember } from '@/utils/support-team';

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

    const { email, userName, newEmail, shortTicketId } = req.body;

    if (!email || !userName || !newEmail || !shortTicketId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get a support agent for this notification
    const supportMember = getNextSupportMember();

    // Generate the plain text version of the email
    const emailText = `##- Please type your reply above this line -##

${supportMember.name} (Vibez.lol)
${new Date().toLocaleDateString('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})}, ${new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    })}

Hello ${userName},

Your email address has been changed to ${newEmail}.

If you did not request this change, please contact support immediately by replying to this email.

Sincerely,
${supportMember.name}
${supportMember.role}

---
Reference: ${shortTicketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+email+change+${shortTicketId}`;

    // Generate the HTML version of the email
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
                              <strong>${supportMember.name}</strong> (Vibez.lol)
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
                              Hello ${userName},<br><br>
                              
                              Your email address has been changed to <strong>${newEmail}</strong>.<br><br>
                              
                              If you did not request this change, please contact support immediately by replying to this email.<br><br>
                              
                              Sincerely,<br>
                              ${supportMember.name}<br>
                              ${supportMember.role}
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
                      <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+email+change+${shortTicketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    // Send the email
    await sendDataExportEmail({
      to: email,
      subject: `[${shortTicketId}] Email Address Change Notification`,
      html: emailHtml,
      text: emailText,
      supportAgentName: supportMember.name,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error sending email change notification:', error);
    return res.status(500).json({ error: 'Failed to send email notification' });
  }
}
