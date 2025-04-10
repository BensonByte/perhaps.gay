import { sendDataExportEmail } from '@/lib/data-export-email';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Immediately respond to the client
  res.status(202).json({ success: true, message: 'Follow-up email scheduled' });

  try {
    const { email, userName, shortTicketId, messageId, supportMember } =
      req.body;

    if (!email || !userName || !shortTicketId) {
      console.error('Missing required fields for follow-up email');
      return;
    }

    // Wait for 1 minute before sending the follow-up email
    await new Promise((resolve) => setTimeout(resolve, 60000));

    const followUpText = `##- Please type your reply above this line -##

${supportMember} (Vibez.lol)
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

This is an automated message regarding your recent data export request (reference: ${shortTicketId}).

We've marked this request as completed. If you need further assistance, please open a new support request at https://vibez.lol/support.

---
Reference: ${shortTicketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+data+export+${shortTicketId}`;

    const followUpHtml = `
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
                              <strong>${supportMember}</strong> (Vibez.lol)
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
                              
                              This is an automated message regarding your recent data export request (reference: ${shortTicketId}).<br><br>
                              
                              We've marked this request as completed. If you need further assistance, please open a new support request at <a href="https://vibez.lol/support" style="color:#10B981;text-decoration:none">https://vibez.lol/support</a>.<br><br>
                              
                              <span style="color:#666666;font-size:12px">This is an automated message. Please do not reply to this email.</span>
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
                      <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+data+export+${shortTicketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    await sendDataExportEmail({
      to: email,
      subject: `Re: [${shortTicketId}] Data Export`,
      html: followUpHtml,
      text: followUpText,
      from: `${supportMember} <${
        supportMember.toLowerCase().split(' ')[0]
      }@vibez.lol>`,
      inReplyTo: messageId ? `<${messageId}>` : undefined,
      references: messageId ? `<${messageId}>` : undefined,
    });

    console.log('Follow-up email sent successfully');
  } catch (error) {
    console.error('Error sending follow-up email:', error);
  }
}
