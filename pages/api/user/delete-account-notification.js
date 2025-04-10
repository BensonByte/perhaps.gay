import { sendAccountDeletionEmail } from '@/lib/account-deletion-email';
import { getNextSupportMember } from '@/utils/support-team';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Immediately respond to the client
  res.status(202).json({
    success: true,
    message: 'Account deletion notification scheduled',
  });

  try {
    const { email, userName } = req.body;

    if (!email || !userName) {
      console.error(
        'Missing required fields for account deletion notification'
      );
      return;
    }

    // Wait for 10 seconds before sending the notification email
    await new Promise((resolve) => setTimeout(resolve, 10000));

    const ticketId = `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const supportMember = getNextSupportMember();

    const plainText = `##- Please type your reply above this line -##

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

I wanted to personally confirm that your Vibez.lol account has been successfully deleted. While we respect your decision, I want to take a moment to thank you for being a part of our community.

If you did not request this deletion or if you have any questions, please don't hesitate to reply to this email — I will personally assist you. You can also visit our support center at https://vibez.lol/support for further assistance.

Thank you once again for being a valued community member of Vibez.

Sincerely,
${supportMember.name}
${supportMember.role}

---
Reference: ${ticketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+account+deletion+${ticketId}`;

    const html = `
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
                              
                              I wanted to personally confirm that your Vibez.lol account has been successfully deleted. While we respect your decision, I want to take a moment to thank you for being a part of our community.<br><br>

                              If you did not request this deletion or if you have any questions, please don't hesitate to reply to this email — I will personally assist you. You can also visit our support center at https://vibez.lol/support for further assistance.<br><br>
                              Thank you once again for being a valued member of Vibez.<br><br>
                              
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
                      Reference: <span style="color:#666666">${ticketId}</span> • 
                      <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+account+deletion+${ticketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    await sendAccountDeletionEmail({
      to: email,
      subject: `[${ticketId}] Account Deletion Confirmation`,
      html,
      text: plainText,
      from: `${supportMember.name} <${supportMember.email}>`,
    });

    console.log('Account deletion notification sent successfully');
  } catch (error) {
    console.error('Error sending account deletion notification:', error);
  }
}
