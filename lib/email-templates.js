/**
 * @Author: BensonByte
 * @Date:   12/14/25 18:48:09 C1T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 19:25:04 C3T
 */
/**
 * Modern Email Templates
 * Clean, personal email designs inspired by support ticket style
 */

// Founder profile image - update this with @ben's actual profile image URL
const FOUNDER_IMAGE = 'https://i.imgur.com/FEPKRB6.jpeg';
const FOUNDER_NAME = 'Benson';

// Generate date/time strings
const getDateTimeStr = () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return { dateStr, timeStr };
};

// Base wrapper for all emails - clean white background
// previewText is the text shown in email client previews
const baseWrapper = (content, previewText = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="x-apple-disable-message-reformatting">
<title>Vibez</title>
<!--[if mso]>
<style type="text/css">
body,table,td{font-family:Arial,Helvetica,sans-serif!important;}
</style>
<![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;">${previewText ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;color:#ffffff;line-height:1px;">${previewText}${'&#847; &zwnj; &nbsp;'.repeat(20)}</div>` : ''}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;">
<tr>
<td style="padding:0 24px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;">
${content}
</table>
</td>
</tr>
</table>
</body>
</html>`;

// Reply line header
const replyLine = () => `
<tr>
  <td style="padding:16px 0;border-bottom:1px solid #e5e7eb;">
    <p style="margin:0;font-size:12px;color:#a1a1aa;font-family:ui-monospace,monospace;">## Reply above this line ##</p>
  </td>
</tr>
`;

// Sender info with avatar
const senderInfo = (showAvatar = true) => {
  const { dateStr, timeStr } = getDateTimeStr();
  return `
<tr>
  <td style="padding:24px 0 20px 0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        ${showAvatar ? `
        <td width="40" valign="top">
          <img src="${FOUNDER_IMAGE}" alt="" width="36" height="36" style="border-radius:18px;display:block;" />
        </td>
        <td style="padding-left:12px;" valign="middle">
        ` : '<td valign="middle">'}
          <p style="margin:0;font-size:14px;font-weight:600;color:#09090b;">${FOUNDER_NAME}</p>
          <p style="margin:2px 0 0 0;font-size:12px;color:#71717a;">${dateStr} at ${timeStr}</p>
        </td>
      </tr>
    </table>
  </td>
</tr>
`;
};

// System sender (for automated emails)
const systemSender = (title = 'Vibez') => {
  const { dateStr, timeStr } = getDateTimeStr();
  return `
<tr>
  <td style="padding:24px 0 20px 0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td width="40" valign="top">
          <div style="width:36px;height:36px;background:#18181b;border-radius:8px;display:flex;align-items:center;justify-content:center;">
            <span style="color:#fafafa;font-size:16px;font-weight:700;line-height:36px;text-align:center;display:block;width:100%;">V</span>
          </div>
        </td>
        <td style="padding-left:12px;" valign="middle">
          <p style="margin:0;font-size:14px;font-weight:600;color:#09090b;">${title}</p>
          <p style="margin:2px 0 0 0;font-size:12px;color:#71717a;">${dateStr} at ${timeStr}</p>
        </td>
      </tr>
    </table>
  </td>
</tr>
`;
};

// Simple button
const button = (text, url) => `
<tr>
  <td style="padding-bottom:32px;">
    <a href="${url}" style="display:inline-block;padding:10px 16px;background:#18181b;color:#fafafa;font-size:13px;font-weight:500;text-decoration:none;border-radius:6px;">${text}</a>
  </td>
</tr>
`;

// Code display
const codeDisplay = (code) => `
<p style="margin:0 0 16px 0;">
  <span style="display:inline-block;padding:12px 24px;background:#f4f4f5;border-radius:8px;font-family:ui-monospace,monospace;font-size:24px;font-weight:600;letter-spacing:4px;color:#18181b;">${code}</span>
</p>
`;

// Divider
const divider = () => `
<tr>
  <td style="border-top:1px solid #e5e7eb;"></td>
</tr>
`;

// Footer for personal emails (can reply)
const footer = (domain = 'vibez.lol') => `
<tr>
  <td style="padding:20px 0;">
    <p style="margin:0 0 4px 0;font-size:12px;color:#a1a1aa;">
      Vibez · <a href="https://${domain}" style="color:#a1a1aa;text-decoration:none;">${domain}</a>
    </p>
    <p style="margin:0;font-size:11px;color:#d4d4d8;">
      You received this because you have a Vibez account. <a href="https://${domain}/admin/settings" style="color:#a1a1aa;text-decoration:underline;">Unsubscribe</a>
    </p>
  </td>
</tr>
`;

// Footer for system emails (no reply, link to support)
const systemFooter = (domain = 'vibez.lol') => `
<tr>
  <td style="padding:20px 0;">
    <p style="margin:0 0 4px 0;font-size:12px;color:#a1a1aa;">
      Vibez · <a href="https://${domain}" style="color:#a1a1aa;text-decoration:none;">${domain}</a>
    </p>
    <p style="margin:0 0 8px 0;font-size:11px;color:#d4d4d8;">
      This is an automated message. Please do not reply to this email.
    </p>
    <p style="margin:0;font-size:11px;color:#d4d4d8;">
      Need help? <a href="https://${domain}/support" style="color:#a1a1aa;text-decoration:underline;">Contact Support</a>
    </p>
  </td>
</tr>
`;

// ============ EMAIL TEMPLATES ============

/**
 * Magic Link / Sign In Email
 */
export function magicLinkEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">Click below to sign in to your account. This link expires in 24 hours.</p>
        </div>
      </td>
    </tr>
    
    ${button('Sign In to Vibez →', url)}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">If you didn't request this, you can safely ignore it. Only someone with access to your email can use this link.</p>
          
          <p style="margin:0;font-size:12px;color:#a1a1aa;">Link not working? Copy and paste this URL:<br>
          <a href="${url}" style="color:#71717a;word-break:break-all;">${url}</a></p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, 'Click to sign in to your Vibez account');
}

/**
 * Email Verification Code
 */
export function verificationCodeEmail({ code, purpose = 'verify your email', domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">Use this code to ${purpose}:</p>
          
          ${codeDisplay(code)}
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">This code expires in 30 minutes. Don't share it with anyone.</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `Your verification code is ${code}`);
}

/**
 * Email Changed Notification
 */
export function emailChangedEmail({ oldEmail, newEmail, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">Your email address has been changed.</p>
          
          <p style="margin:0 0 16px 0;padding:12px 16px;background:#f4f4f5;border-radius:8px;">
            <strong>New email:</strong> ${newEmail}
          </p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">If you made this change, no action is needed.</p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#ef4444;">If you didn't make this change, your account may be compromised. Contact support immediately.</p>
        </div>
      </td>
    </tr>
    
    ${button('Contact Support →', `https://${domain}/support`)}
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `Your email has been changed to ${newEmail}`);
}

/**
 * Welcome Email (immediate confirmation after registration)
 */
export function welcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">You're in. Your page is live at:</p>
          
          <p style="margin:0 0 16px 0;">
            <a href="https://${domain}/${handle}" style="color:#18181b;font-weight:500;text-decoration:underline;text-underline-offset:2px;">${domain}/${handle}</a>
          </p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">Head to your dashboard to add links, pick a theme, and make it yours.</p>
        </div>
      </td>
    </tr>
    
    ${button('Go to Dashboard →', `https://${domain}/admin`)}
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `Welcome to Vibez! Your page is ready at ${domain}/${handle}`);
}

/**
 * Data Export Ready Email
 */
export function dataExportEmail({ downloadUrl, expiresIn = '24 hours', domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">Your data export is ready to download.</p>
        </div>
      </td>
    </tr>
    
    ${button('Download Export →', downloadUrl)}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;font-weight:500;">What's included:</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#f4f4f5;border-radius:8px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#18181b;">Profile information</td>
                <td style="padding:4px 0;font-size:13px;color:#71717a;text-align:right;">name, handle, bio, image</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#18181b;">Links</td>
                <td style="padding:4px 0;font-size:13px;color:#71717a;text-align:right;">all your links & settings</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#18181b;">Analytics</td>
                <td style="padding:4px 0;font-size:13px;color:#71717a;text-align:right;">views, clicks, locations</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#18181b;">Activity logs</td>
                <td style="padding:4px 0;font-size:13px;color:#71717a;text-align:right;">account history</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#18181b;">Settings</td>
                <td style="padding:4px 0;font-size:13px;color:#71717a;text-align:right;">theme, preferences</td>
              </tr>
            </table>
          </div>
          
          <p style="margin:0;font-size:13px;color:#71717a;">This link expires in ${expiresIn}. After that, you can request a new export from your account settings.</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, 'Your data export is ready to download');
}

/**
 * Account Deletion Confirmation
 */
export function accountDeletionEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  
  const content = `
    ${replyLine()}
    ${senderInfo()}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">I wanted to personally confirm that your Vibez account has been deleted. All your data — profile, links, analytics, and personal information — has been permanently removed from our systems.</p>
          
          <p style="margin:0 0 16px 0;">I'm genuinely sorry to see you go. If there's anything we could have done better, I'd really appreciate hearing about it. Your feedback helps make Vibez better for everyone.</p>
          
          <p style="margin:0 0 16px 0;">If you ever decide to come back, you're always welcome. Just reply to this email if you have any questions or want to share your thoughts.</p>
          
          <p style="margin:0;">Take care,<br>${FOUNDER_NAME.split(' ')[0]}</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${footer(domain)}
  `;

  return baseWrapper(content, 'Your Vibez account has been deleted');
}

/**
 * Password Reset
 */
export function passwordResetEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">We received a request to reset your password. Click the button below to create a new one.</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#f4f4f5;border-radius:8px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="font-size:13px;color:#71717a;">
                  <span style="display:inline-block;width:8px;height:8px;background:#18181b;border-radius:50%;margin-right:8px;"></span>
                  Link expires in <strong style="color:#18181b;">1 hour</strong>
                </td>
              </tr>
              <tr>
                <td style="font-size:13px;color:#71717a;padding-top:8px;">
                  <span style="display:inline-block;width:8px;height:8px;background:#18181b;border-radius:50%;margin-right:8px;"></span>
                  Only works <strong style="color:#18181b;">once</strong>
                </td>
              </tr>
            </table>
          </div>
        </div>
      </td>
    </tr>
    
    ${button('Reset Password →', url)}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">If you didn't request this, you can safely ignore this email. Your password will remain unchanged.</p>
          
          <p style="margin:0;font-size:12px;color:#a1a1aa;">Link not working? Copy and paste this URL:<br>
          <a href="${url}" style="color:#71717a;word-break:break-all;">${url}</a></p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, 'Reset your Vibez password');
}

/**
 * Suspicious Activity Alert
 */
export function securityAlertEmail({ activity, location, device, time, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender('Vibez Security')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi,</p>
          
          <p style="margin:0 0 16px 0;">We detected unusual activity on your account:</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#fef2f2;border-radius:8px;border-left:4px solid #ef4444;">
            <p style="margin:0 0 8px 0;font-weight:600;color:#991b1b;">${activity}</p>
            <p style="margin:0 0 4px 0;font-size:13px;color:#71717a;"><strong>Location:</strong> ${location || 'Unknown'}</p>
            <p style="margin:0 0 4px 0;font-size:13px;color:#71717a;"><strong>Device:</strong> ${device || 'Unknown'}</p>
            <p style="margin:0;font-size:13px;color:#71717a;"><strong>Time:</strong> ${time || new Date().toLocaleString()}</p>
          </div>
          
          <p style="margin:0 0 16px 0;">If this was you, no action is needed. If you don't recognize this activity, secure your account immediately.</p>
        </div>
      </td>
    </tr>
    
    ${button('Secure My Account →', `https://${domain}/admin/account`)}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0;font-size:13px;color:#71717a;">If you need help, <a href="https://${domain}/support" style="color:#71717a;text-decoration:underline;">contact our support team</a>.</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `Security alert: ${activity}`);
}

/**
 * Pro Upgrade Confirmation
 */
export function proUpgradeEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  
  const content = `
    ${replyLine()}
    ${senderInfo()}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">Thanks for upgrading to PRO — it really means a lot.</p>
          
          <p style="margin:0 0 16px 0;">Here's what you now have access to:</p>
          
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#18181b;">
            <li style="margin-bottom:8px;">80+ premium themes and custom design options</li>
            <li style="margin-bottom:8px;">Unlimited links</li>
            <li style="margin-bottom:8px;">Detailed analytics about your visitors</li>
            <li style="margin-bottom:0;">Priority support from me directly</li>
          </ul>
          
          <p style="margin:0 0 16px 0;">If you have questions, run into issues, or want to share feedback, reply to this email. It goes straight to me, and I'll get back to you. I read every message.</p>
          
          <p style="margin:0;">${FOUNDER_NAME.split(' ')[0]}</p>
        </div>
      </td>
    </tr>
    
    ${button('Explore PRO Features →', `https://${domain}/admin/customize`)}
    
    ${divider()}
    ${footer(domain)}
  `;

  return baseWrapper(content, 'Welcome to Vibez PRO! Thanks for upgrading.');
}

/**
 * Handle Changed Email
 * Notifies user when their handle/username is changed
 */
export function handleChangedEmail({ name, oldHandle, newHandle, domain = 'vibez.lol' }) {
  const displayName = name || newHandle;
  
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">Your Vibez handle has been changed.</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#f4f4f5;border-radius:8px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#71717a;">Previous handle</td>
                <td style="padding:4px 0;font-size:13px;color:#18181b;text-align:right;font-weight:500;">@${oldHandle}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#71717a;">New handle</td>
                <td style="padding:4px 0;font-size:13px;color:#18181b;text-align:right;font-weight:500;">@${newHandle}</td>
              </tr>
            </table>
          </div>
          
          <p style="margin:0 0 16px 0;">Your new page URL is:</p>
          
          <p style="margin:0 0 16px 0;">
            <a href="https://${domain}/${newHandle}" style="color:#18181b;font-weight:500;text-decoration:underline;text-underline-offset:2px;">${domain}/${newHandle}</a>
          </p>
          
          <div style="margin:0 0 16px 0;padding:12px 16px;background:#fef3c7;border-radius:8px;border-left:4px solid #f59e0b;">
            <p style="margin:0;font-size:13px;color:#92400e;"><strong>Important:</strong> Your old handle <strong>@${oldHandle}</strong> is now available and can be claimed by anyone.</p>
          </div>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">Make sure to update your link in any bios or websites where you've shared it.</p>
        </div>
      </td>
    </tr>
    
    ${button('View Your Page →', `https://${domain}/${newHandle}`)}
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `Your handle has been changed from @${oldHandle} to @${newHandle}`);
}

/**
 * Collaborator Invitation Email
 * Sent when a user invites someone to edit their page
 */
export function collaboratorInviteEmail({ 
  inviterName, 
  inviterHandle, 
  recipientName,
  role = 'editor',
  acceptUrl,
  domain = 'vibez.lol' 
}) {
  const displayRecipient = recipientName || 'there';
  const roleDescription = role === 'admin' 
    ? 'full access to manage their page (except billing and account deletion)'
    : 'edit their links, bio, and theme';
  
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayRecipient},</p>
          
          <p style="margin:0 0 16px 0;"><strong>${inviterName || inviterHandle}</strong> has invited you to collaborate on their Vibez page.</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#f4f4f5;border-radius:8px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#71717a;">Page</td>
                <td style="padding:4px 0;font-size:13px;color:#18181b;text-align:right;font-weight:500;">
                  <a href="https://${domain}/${inviterHandle}" style="color:#18181b;text-decoration:underline;">${domain}/${inviterHandle}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#71717a;">Your role</td>
                <td style="padding:4px 0;font-size:13px;color:#18181b;text-align:right;font-weight:500;text-transform:capitalize;">${role}</td>
              </tr>
            </table>
          </div>
          
          <p style="margin:0 0 16px 0;">As a <strong>${role}</strong>, you'll be able to ${roleDescription}.</p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">This invitation expires in 7 days.</p>
        </div>
      </td>
    </tr>
    
    ${button('Accept Invitation →', acceptUrl)}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0;font-size:13px;color:#71717a;">If you don't want to collaborate, you can simply ignore this email.</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `${inviterName || inviterHandle} invited you to collaborate on their Vibez page`);
}

/**
 * Collaborator Added Email
 * Sent to the page owner when someone accepts their invitation
 */
export function collaboratorAddedEmail({ 
  ownerName,
  collaboratorName, 
  collaboratorEmail,
  role = 'editor',
  domain = 'vibez.lol' 
}) {
  const displayOwner = ownerName || 'there';
  
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayOwner},</p>
          
          <p style="margin:0 0 16px 0;"><strong>${collaboratorName || collaboratorEmail}</strong> has accepted your invitation and can now help manage your Vibez page.</p>
          
          <div style="margin:0 0 16px 0;padding:16px;background:#ecfdf5;border-radius:8px;border-left:4px solid #10b981;">
            <p style="margin:0;font-size:13px;color:#065f46;"><strong>New collaborator added</strong><br>${collaboratorName || collaboratorEmail} (${role})</p>
          </div>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">You can manage your collaborators anytime from your settings.</p>
        </div>
      </td>
    </tr>
    
    ${button('Manage Collaborators →', `https://${domain}/admin/settings`)}
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `${collaboratorName || collaboratorEmail} joined your team`);
}

/**
 * Collaborator Removed Email
 * Sent when a collaborator is removed from a page
 */
export function collaboratorRemovedEmail({ 
  collaboratorName,
  ownerName,
  ownerHandle,
  domain = 'vibez.lol' 
}) {
  const displayName = collaboratorName || 'there';
  
  const content = `
    ${systemSender('Vibez')}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">You've been removed as a collaborator from <strong>${ownerName || ownerHandle}'s</strong> Vibez page.</p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">You no longer have access to edit ${domain}/${ownerHandle}.</p>
          
          <p style="margin:0 0 16px 0;font-size:13px;color:#71717a;">If you think this was a mistake, please contact ${ownerName || ownerHandle} directly.</p>
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${systemFooter(domain)}
  `;

  return baseWrapper(content, `You've been removed as a collaborator from ${ownerName || ownerHandle}'s page`);
}

/**
 * Marketing Email Template
 * Used for bulk marketing campaigns
 * Supports markdown-style formatting
 */
export function marketingEmail({ name, subject, content, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  
  // Convert markdown-style formatting to HTML
  const formatContent = (text) => {
    return text
      // Bold
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // Links
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" style="color:#2563eb;text-decoration:none;">$1</a>')
      // Bullet points
      .replace(/^• (.+)$/gm, '<li style="margin-bottom:8px;">$1</li>')
      // Paragraphs
      .split('\n\n')
      .map(p => {
        if (p.includes('<li')) {
          return `<ul style="margin:0 0 16px 0;padding-left:20px;color:#18181b;">${p}</ul>`;
        }
        return `<p style="margin:0 0 16px 0;">${p.replace(/\n/g, '<br>')}</p>`;
      })
      .join('');
  };

  const formattedContent = formatContent(content);

  const emailContent = `
    ${replyLine()}
    ${senderInfo()}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          ${formattedContent}
        </div>
      </td>
    </tr>
    
    ${divider()}
    ${footer(domain)}
  `;

  return baseWrapper(emailContent, content.substring(0, 150));
}

/**
 * Personal Founder Welcome Email
 * Sent 5 minutes after account creation
 * Focus: engagement, relationship building, subtle PRO conversion
 */
export function founderWelcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  
  const content = `
    ${replyLine()}
    ${senderInfo()}
    
    <tr>
      <td style="padding-bottom:24px;">
        <div style="font-size:14px;line-height:1.7;color:#18181b;">
          <p style="margin:0 0 16px 0;">Hi ${displayName},</p>
          
          <p style="margin:0 0 16px 0;">I'm reaching out as the founder of Vibez to personally welcome you.</p>
          
          <p style="margin:0 0 16px 0;">I noticed you just signed up and would love to know what brought you to Vibez. Are you building your personal brand, sharing your work, or pursuing something else?</p>
          
          <p style="margin:0 0 16px 0;">Whatever your goals, I want to ensure you get the most out of the platform. Here are a few things users often find helpful in the early stages:</p>
          
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#18181b;">
            <li style="margin-bottom:8px;">Start with 3-5 links; you can always add more later</li>
            <li style="margin-bottom:8px;">Try a few themes until something clicks</li>
            <li style="margin-bottom:0;">Drop your link in your bio and see what happens</li>
          </ul>
          
          <p style="margin:0 0 16px 0;">If you want to go further, PRO unlocks 80+ themes, detailed analytics, and unlimited links. But honestly? The free version is solid for most people starting out.</p>
          
          <p style="margin:0 0 16px 0;">If you have questions, run into issues, or just want to share what you're working on — reply to this email. It goes straight to me, and I'll get back to you. I read every message.</p>
          
          <p style="margin:0 0 16px 0;">
    P.S. If you have suggestions for new features and we implement your idea, I will provide you with PRO access free of charge.
          </p>

          <p style="margin:0;">${FOUNDER_NAME.split(' ')[0]}</p>
        </div>
      </td>
    </tr>
    
    ${button('Open Your Dashboard →', `https://${domain}/admin`)}
    
    ${divider()}
    ${footer(domain)}
  `;

  return baseWrapper(content, `Hi ${displayName}, welcome to Vibez! I wanted to personally reach out...`);
}

/**
 * Generate plain text version of founder welcome email
 */
export function founderWelcomeEmailText({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  
  return `## Reply above this line ##

${FOUNDER_NAME}

Hi ${displayName},

I'm reaching out as the founder of Vibez to personally welcome you.

I noticed you just signed up and would love to know what brought you to Vibez. Are you building your personal brand, sharing your work, or pursuing something else?

Whatever your goals, I want to ensure you get the most out of the platform. Here are a few things users often find helpful in the early stages:

- Start with 3-5 links; you can always add more later
- Try a few themes until something clicks
- Drop your link in your bio and see what happens

If you want to go further, PRO unlocks 80+ themes, detailed analytics, and unlimited links. But honestly? The free version is solid for most people starting out.

If you have questions, run into issues, or just want to share what you're working on — reply to this email. It goes straight to me, and I'll get back to you. I read every message.

P.S. If you have suggestions for new features and we implement your idea, I will provide you with PRO access free of charge.

${FOUNDER_NAME.split(' ')[0]}

→ Open Your Dashboard: https://${domain}/admin

---
Vibez · ${domain}
You received this because you have a Vibez account. Unsubscribe: https://${domain}/admin/settings
`;
}

// Export all templates for preview
export const EMAIL_TEMPLATES = {
  magicLink: {
    name: 'Magic Link / Sign In',
    description: 'Sent when users request to sign in via email',
    generate: () => magicLinkEmail({ url: 'https://vibez.lol/api/auth/callback/email?token=example123' }),
  },
  verificationCode: {
    name: 'Verification Code',
    description: 'Sent when users need to verify an action with a code',
    generate: () => verificationCodeEmail({ code: 'ABC123', purpose: 'verify your new email address' }),
  },
  emailChanged: {
    name: 'Email Changed',
    description: 'Notification sent to old email when email is changed',
    generate: () => emailChangedEmail({ oldEmail: 'old@example.com', newEmail: 'new@example.com' }),
  },
  welcome: {
    name: 'Welcome',
    description: 'Quick confirmation sent immediately after registration',
    generate: () => welcomeEmail({ name: 'John', handle: 'john' }),
  },
  dataExport: {
    name: 'Data Export Ready',
    description: 'Sent when data export is ready to download',
    generate: () => dataExportEmail({ downloadUrl: 'https://vibez.lol/download/export123' }),
  },
  accountDeletion: {
    name: 'Account Deleted',
    description: 'Confirmation after account deletion',
    generate: () => accountDeletionEmail({ name: 'John' }),
  },
  passwordReset: {
    name: 'Password Reset',
    description: 'Sent when users request password reset',
    generate: () => passwordResetEmail({ url: 'https://vibez.lol/reset?token=example123' }),
  },
  securityAlert: {
    name: 'Security Alert',
    description: 'Sent for suspicious account activity',
    generate: () => securityAlertEmail({
      activity: 'New sign-in from unknown device',
      location: 'New York, USA',
      device: 'Chrome on Windows',
      time: new Date().toLocaleString(),
    }),
  },
  proUpgrade: {
    name: 'PRO Upgrade',
    description: 'Welcome email for new PRO members',
    generate: () => proUpgradeEmail({ name: 'John' }),
  },
  handleChanged: {
    name: 'Handle Changed',
    description: 'Notification when username/handle is changed',
    generate: () => handleChangedEmail({ name: 'John', oldHandle: 'oldhandle', newHandle: 'newhandle' }),
  },
  collaboratorInvite: {
    name: 'Collaborator Invite',
    description: 'Sent when inviting someone to edit your page',
    generate: () => collaboratorInviteEmail({
      inviterName: 'John Doe',
      inviterHandle: 'johndoe',
      recipientName: 'Jane',
      role: 'editor',
      acceptUrl: 'https://vibez.lol/invite/abc123',
    }),
  },
  collaboratorAdded: {
    name: 'Collaborator Added',
    description: 'Sent to page owner when invitation is accepted',
    generate: () => collaboratorAddedEmail({
      ownerName: 'John',
      collaboratorName: 'Jane Doe',
      collaboratorEmail: 'jane@example.com',
      role: 'editor',
    }),
  },
  collaboratorRemoved: {
    name: 'Collaborator Removed',
    description: 'Sent when removed as a collaborator',
    generate: () => collaboratorRemovedEmail({
      collaboratorName: 'Jane',
      ownerName: 'John',
      ownerHandle: 'johndoe',
    }),
  },
  founderWelcome: {
    name: 'Founder Welcome',
    description: 'Personal email from founder (5 min after signup) — engagement & PRO conversion',
    generate: () => founderWelcomeEmail({ name: 'John', handle: 'john' }),
  },
  marketing: {
    name: 'Marketing Email',
    description: 'Template for bulk marketing campaigns',
    generate: (params) => marketingEmail({
      name: params?.recipientName || 'John',
      subject: params?.subject || 'A special message for you',
      content: params?.content || `Hey {name},

We have some exciting news to share with you!

**New Feature:** We just launched something amazing that you'll love.

Here's what you can do:
• Benefit one
• Benefit two
• Benefit three

[Check it out →](https://vibez.lol/admin)

Questions? Just reply to this email.

— Benson`,
    }),
  },
};
