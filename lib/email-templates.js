/**
 * @Author: BensonByte
 * @Date:   12/14/25 18:48:09 C1T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 19:25:04 C3T
 */

const FOUNDER_IMAGE = 'https://i.imgur.com/FEPKRB6.jpeg';
const FOUNDER_NAME = 'Benson';

/** Legal entity for footer (CAN-SPAM, etc.). Set COMPANY_ADDRESS in .env for full postal address. */
const COMPANY_LEGAL = {
  name: 'KiteHouse Labs, LLC',
  address: process.env.COMPANY_ADDRESS || '',
};

const BRAND = {
  navy: '#0f172a',
  dark: '#1e293b',
  accent: '#2563eb',
  text: '#1e293b',
  muted: '#64748b',
  light: '#94a3b8',
  border: '#e2e8f0',
  bg: '#f8fafc',
  white: '#ffffff',
  red: '#dc2626',
  green: '#16a34a',
  amber: '#d97706',
};

const getDateTimeStr = () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return { dateStr, timeStr };
};

const FONT = `'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif`;

const baseWrapper = (content, previewText = '', domain = 'vibez.lol') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta name="x-apple-disable-message-reformatting">
<title>${domain}</title>
<!--[if mso]><style>body,table,td,p,a{font-family:Arial,sans-serif !important;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:${FONT};color:#1a1a1a;">${previewText ? `<div style="display:none;font-size:1px;color:#f5f5f5;line-height:1px;max-height:0;overflow:hidden;">${previewText}${' &#847; '.repeat(50)}</div>` : ''}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f5f5;">
<tr><td align="center" style="padding:24px 16px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#fff;">
<tr><td style="padding:24px;">
${content}
</td></tr>
<tr><td style="padding:16px 24px 24px;border-top:1px solid #eee;">
<p style="margin:0 0 4px 0;font-size:11px;color:#888;">&copy; ${new Date().getFullYear()} ${COMPANY_LEGAL.name}. All rights reserved.${COMPANY_LEGAL.address ? `<br>${COMPANY_LEGAL.address}` : ''}</p>
<p style="margin:0;font-size:11px;color:#888;"><a href="https://${domain}/terms" style="color:#666;text-decoration:underline;">Terms</a> &middot; <a href="https://${domain}/privacy" style="color:#666;text-decoration:underline;">Privacy</a> &middot; <a href="https://${domain}/support" style="color:#666;text-decoration:underline;">Support</a> &middot; <a href="https://${domain}/admin/settings" style="color:#666;text-decoration:underline;">Unsubscribe</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const fromLine = (name) => {
  const { dateStr, timeStr } = getDateTimeStr();
  return `<p style="margin:0 0 16px 0;font-size:13px;color:#666;">${name} &middot; ${dateStr} at ${timeStr}</p>`;
};
const systemSender = (title = 'Vibez') => fromLine(title);
const senderInfo = () => fromLine(FOUNDER_NAME);
const replyLine = () => `<p style="margin:0 0 12px 0;font-size:11px;color:#999;border-bottom:1px solid #eee;padding-bottom:12px;">## Reply above this line ##</p>`;

const btn = (text, url) => `<p style="margin:0 0 16px 0;"><a href="${url}" target="_blank" style="display:inline-block;padding:10px 20px;background:#111;color:#fff;font-size:14px;font-weight:600;text-decoration:none;border-radius:6px;">${text}</a></p>`;

const codeDisplay = (code) => `<p style="margin:0 0 16px 0;"><span style="display:inline-block;padding:12px 24px;background:#f5f5f5;border:1px solid #e0e0e0;border-radius:6px;font-family:monospace;font-size:24px;letter-spacing:4px;font-weight:700;">${code}</span></p>`;

const P = (text, extra = '') => `<p style="margin:0 0 12px 0;font-size:14px;line-height:1.5;color:#1a1a1a;${extra}">${text}</p>`;
const Psm = (text) => `<p style="margin:0 0 12px 0;font-size:13px;line-height:1.5;color:#666;">${text}</p>`;
const Pwarn = (text) => `<p style="margin:0 0 12px 0;font-size:13px;line-height:1.5;color:#c00;">${text}</p>`;

const infoBox = (rows) => `<p style="margin:0 0 16px 0;padding:12px;background:#f9f9f9;border-radius:6px;font-size:13px;line-height:1.6;color:#333;">${rows.map(r => `<strong>${r.label}:</strong> ${r.value}`).join('<br>')}</p>`;


// ============ EMAIL TEMPLATES ============

export function magicLinkEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender(domain)}
    ${P('Click the button below to sign in. This link expires in 24 hours.')}
    ${btn('Sign In', url)}
    ${Psm(`If you didn't request this, ignore this email. <a href="${url}" style="color:#2563eb;word-break:break-all;">${url}</a>`)}
  `;
  return baseWrapper(content, 'Sign in to your account', domain);
}

export function verificationCodeEmail({ code, purpose = 'verify your email', domain = 'vibez.lol' }) {
  const content = `
    ${systemSender(domain)}
    ${P(`Use this code to ${purpose}. It expires in 30 minutes.`)}
    ${codeDisplay(code)}
    ${Psm('Don\'t share this code with anyone.')}
  `;
  return baseWrapper(content, `Your verification code is ${code}`, domain);
}

export function emailChangedEmail({ oldEmail, newEmail, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender(domain)}
    ${P('Your account email has been changed to <strong>' + newEmail + '</strong>.')}
    ${Psm('If you made this change, no action needed.')}
    ${Pwarn('If not, contact support immediately.')}
    ${btn('Contact Support', `https://${domain}/support`)}
  `;
  return baseWrapper(content, `Your email has been changed to ${newEmail}`, domain);
}

export function welcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  const content = `
    ${systemSender(domain)}
    ${P(`Hi ${displayName},`)}
    ${P('Your page is live at <a href="https://' + domain + '/' + handle + '" style="color:#2563eb;">' + domain + '/' + handle + '</a>.')}
    ${btn('Go to Dashboard', `https://${domain}/admin`)}
  `;
  return baseWrapper(content, `Welcome! Your page is ready at ${domain}/${handle}`, domain);
}

export function dataExportEmail({ downloadUrl, expiresIn = '24 hours', domain = 'vibez.lol' }) {
  const content = `
    ${systemSender(domain)}
    ${P('Your data export is ready.')}
    ${btn('Download Export', downloadUrl)}
    ${Psm(`Link expires in ${expiresIn}. You can request a new export from settings.`)}
  `;
  return baseWrapper(content, 'Your data export is ready', domain);
}

export function accountDeletionEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  const content = `
    ${replyLine()}
    ${senderInfo()}
    ${P(`Hi ${displayName},`)}
    ${P('Your account has been deleted. All your data has been permanently removed.')}
    ${P('Sorry to see you go. Reply to this email if you have any questions.')}
    ${P(`— ${FOUNDER_NAME}`)}
  `;
  return baseWrapper(content, 'Your account has been deleted', domain);
}

export function passwordResetEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${systemSender(domain)}
    ${P('Click below to set a new password. This link expires in 1 hour and works once.')}
    ${btn('Reset Password', url)}
    ${Psm('If you didn\'t request this, ignore this email. <a href="' + url + '" style="color:#2563eb;word-break:break-all;">' + url + '</a>')}
  `;
  return baseWrapper(content, 'Reset your password', domain);
}

export function securityAlertEmail({ activity, location, device, time, domain = 'vibez.lol' }) {
  const details = [location, device, time].filter(Boolean).join(' \u2022 ') || 'Unknown';
  const content = `
    ${systemSender(domain + ' Security')}
    ${P('<strong>' + activity + '</strong>')}
    ${Psm(details)}
    ${Psm('If this was you, no action needed. If not, secure your account.')}
    ${btn('Secure My Account', `https://${domain}/admin/account`)}
  `;
  return baseWrapper(content, `Security alert: ${activity}`, domain);
}

export function proUpgradeEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  const content = `
    ${replyLine()}
    ${senderInfo()}
    ${P(`Hi ${displayName},`)}
    ${P('Thanks for going Pro — you now have unlimited links, 80+ themes, advanced analytics, and priority support.')}
    ${btn('Explore Pro', `https://${domain}/admin/customize`)}
    ${P(`— ${FOUNDER_NAME}`)}
  `;
  return baseWrapper(content, 'Welcome to Pro!', domain);
}

export function handleChangedEmail({ name, oldHandle, newHandle, domain = 'vibez.lol' }) {
  const displayName = name || newHandle;
  const content = `
    ${systemSender(domain)}
    ${P(`Hi ${displayName},`)}
    ${P('Your handle is now <strong>@' + newHandle + '</strong>. Your page: <a href="https://' + domain + '/' + newHandle + '" style="color:#2563eb;">' + domain + '/' + newHandle + '</a>')}
    ${Psm('Your old handle @' + oldHandle + ' is now available for others to claim. Update your link everywhere you use it.')}
    ${btn('View Your Page', `https://${domain}/${newHandle}`)}
  `;
  return baseWrapper(content, `Handle changed to @${newHandle}`, domain);
}

export function collaboratorInviteEmail({
  inviterName,
  inviterHandle,
  recipientName,
  role = 'editor',
  acceptUrl,
  domain = 'vibez.lol'
}) {
  const displayRecipient = recipientName || 'there';
  const content = `
    ${systemSender(domain)}
    ${P(`Hi ${displayRecipient},`)}
    ${P('<strong>' + (inviterName || inviterHandle) + '</strong> invited you to collaborate on their page (' + domain + '/' + inviterHandle + ') as <strong>' + role + '</strong>. Expires in 7 days.')}
    ${btn('Accept Invitation', acceptUrl)}
    ${Psm('Ignore this email if you don\'t want to collaborate.')}
  `;
  return baseWrapper(content, (inviterName || inviterHandle) + ' invited you to collaborate', domain);
}

export function collaboratorAddedEmail({
  ownerName,
  collaboratorName,
  collaboratorEmail,
  role = 'editor',
  domain = 'vibez.lol'
}) {
  const displayOwner = ownerName || 'there';
  const content = `
    ${systemSender(domain)}
    ${P(`Hi ${displayOwner},`)}
    ${P('<strong>' + (collaboratorName || collaboratorEmail) + '</strong> accepted your invite and can now edit your page (' + role + ').')}
    ${btn('Manage Collaborators', `https://${domain}/admin/settings`)}
  `;
  return baseWrapper(content, (collaboratorName || collaboratorEmail) + ' joined your team', domain);
}

export function collaboratorRemovedEmail({
  collaboratorName,
  ownerName,
  ownerHandle,
  domain = 'vibez.lol'
}) {
  const displayName = collaboratorName || 'there';
  const content = `
    ${systemSender(domain)}
    ${P(`Hi ${displayName},`)}
    ${P('Your access to <strong>' + (ownerName || ownerHandle) + '\'s</strong> page (' + domain + '/' + ownerHandle + ') has been removed.')}
    ${Psm('If you think this was a mistake, contact them directly.')}
  `;
  return baseWrapper(content, 'Collaborator access removed', domain);
}

export function marketingEmail({ name, subject, content, domain = 'vibez.lol' }) {
  const formatContent = (text) => {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" style="color:#2563eb;text-decoration:underline;">$1</a>')
      .replace(/^• (.+)$/gm, '<li style="margin-bottom:6px;font-size:14px;line-height:1.5;color:#1a1a1a;">$1</li>')
      .split('\n\n')
      .map(p => {
        if (p.includes('<li')) {
          return `<ul style="margin:0 0 16px 0;padding-left:20px;">${p}</ul>`;
        }
        return P(p.replace(/\n/g, '<br>'));
      })
      .join('');
  };

  const formattedContent = formatContent(content);
  const emailContent = `
    ${replyLine()}
    ${senderInfo()}
    <div style="font-size:14px;line-height:1.6;color:#1a1a1a;">
      ${formattedContent}
    </div>
  `;
  return baseWrapper(emailContent, content.substring(0, 150), domain);
}

export function founderWelcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  const content = `
    ${replyLine()}
    ${senderInfo()}
    ${P(`Hi ${displayName},`)}
    ${P("I'm the founder — welcome. A few tips: start with 3–5 links, try a theme you like, then drop your link in your bio.")}
    ${P("Pro gives you 80+ themes, analytics, and unlimited links if you want to go further. Reply to this email anytime with questions — I read everything.")}
    ${btn('Open Dashboard', `https://${domain}/admin`)}
    ${P(`— ${FOUNDER_NAME}`)}
  `;
  return baseWrapper(content, `Hi ${displayName}, welcome!`, domain);
}

export function founderWelcomeEmailText({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  return `## Reply above this line ##

${FOUNDER_NAME}

Hi ${displayName},

I'm reaching out personally as the founder to welcome you.

I noticed you just signed up and I'd love to know what brought you here. Are you building your personal brand, sharing your work, or something else entirely?

Whatever your goals, here are a few things our users find helpful when getting started:

- Start with 3-5 links; you can always add more later
- Browse themes until you find one that fits
- Share your link in your bio and see what happens

If you want to go further, Pro unlocks 80+ themes, detailed analytics, and unlimited links. But the free version is solid for most people starting out.

Questions, issues, or feedback — reply to this email. It comes directly to me and I read every message.

P.S. If you suggest a feature and we build it, I'll give you Pro access for free.

${FOUNDER_NAME}

> Open Your Dashboard: https://${domain}/admin

---
© ${new Date().getFullYear()} KiteHouse Labs, LLC. All rights reserved.
${COMPANY_LEGAL.address ? `${COMPANY_LEGAL.address}\n` : ''}Terms: https://${domain}/terms | Privacy: https://${domain}/privacy | Support: https://${domain}/support
Unsubscribe: https://${domain}/admin/settings
`;
}

export function loginNotificationEmail({
  name,
  provider = 'email',
  ip,
  location,
  device,
  browser,
  time,
  lat,
  lon,
  domain = 'vibez.lol'
}) {
  const displayName = name || 'there';
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const hasCoords = lat && lon && mapboxToken;

  const mapImage = hasCoords
    ? `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/pin-s+1d4ed8(${lon},${lat})/${lon},${lat},8,0/560x200@2x?access_token=${mapboxToken}`
    : null;

  const mapSection = mapImage ? `<p style="margin:0 0 16px 0;"><img src="${mapImage}" alt="Sign-in location" width="100%" style="max-width:100%;height:auto;border-radius:6px;border:1px solid #eee;" /></p>` : '';
  const details = [location, device, browser, provider, time || new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })].filter(Boolean).join(' \u2022 ');
  const content = `
    ${systemSender(domain + ' Security')}
    ${P(`Hi ${displayName},`)}
    ${P('New sign-in to your account.')}
    ${mapSection}
    ${Psm(details + (ip ? ' \u2022 IP: ' + ip : ''))}
    ${Psm('If this was you, no action needed. If not, secure your account.')}
    ${btn('Review Account', `https://${domain}/admin/settings`)}
  `;
  return baseWrapper(content, `New sign-in from ${location || 'unknown location'}`, domain);
}

/** Categories for internal admin template list */
const TEMPLATE_CATEGORIES = ['Onboarding', 'Marketing', 'Authentication', 'Security', 'Account', 'Billing', 'Collaboration'];

export const EMAIL_TEMPLATES = {
  magicLink: {
    name: 'Magic Link / Sign In',
    description: 'Sent when users request to sign in via email',
    category: 'Authentication',
    generate: () => magicLinkEmail({ url: 'https://vibez.lol/api/auth/callback/email?token=example123' }),
  },
  verificationCode: {
    name: 'Verification Code',
    description: 'Sent when users need to verify an action with a code',
    category: 'Authentication',
    generate: () => verificationCodeEmail({ code: 'ABC123', purpose: 'verify your new email address' }),
  },
  emailChanged: {
    name: 'Email Changed',
    description: 'Notification sent to old email when email is changed',
    category: 'Security',
    generate: () => emailChangedEmail({ oldEmail: 'old@example.com', newEmail: 'new@example.com' }),
  },
  welcome: {
    name: 'Welcome',
    description: 'Quick confirmation sent immediately after registration',
    category: 'Onboarding',
    generate: () => welcomeEmail({ name: 'John', handle: 'john' }),
  },
  dataExport: {
    name: 'Data Export Ready',
    description: 'Sent when data export is ready to download',
    category: 'Account',
    generate: () => dataExportEmail({ downloadUrl: 'https://vibez.lol/download/export123' }),
  },
  accountDeletion: {
    name: 'Account Deleted',
    description: 'Confirmation after account deletion',
    category: 'Account',
    generate: () => accountDeletionEmail({ name: 'John' }),
  },
  passwordReset: {
    name: 'Password Reset',
    description: 'Sent when users request password reset',
    category: 'Authentication',
    generate: () => passwordResetEmail({ url: 'https://vibez.lol/reset?token=example123' }),
  },
  securityAlert: {
    name: 'Security Alert',
    description: 'Sent for suspicious account activity',
    category: 'Security',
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
    category: 'Billing',
    generate: () => proUpgradeEmail({ name: 'John' }),
  },
  handleChanged: {
    name: 'Handle Changed',
    description: 'Notification when username/handle is changed',
    category: 'Account',
    generate: () => handleChangedEmail({ name: 'John', oldHandle: 'oldhandle', newHandle: 'newhandle' }),
  },
  collaboratorInvite: {
    name: 'Collaborator Invite',
    description: 'Sent when inviting someone to edit your page',
    category: 'Collaboration',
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
    category: 'Collaboration',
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
    category: 'Collaboration',
    generate: () => collaboratorRemovedEmail({
      collaboratorName: 'Jane',
      ownerName: 'John',
      ownerHandle: 'johndoe',
    }),
  },
  founderWelcome: {
    name: 'Founder Welcome',
    description: 'Personal email from founder (5 min after signup)',
    category: 'Onboarding',
    generate: () => founderWelcomeEmail({ name: 'John', handle: 'john' }),
  },
  loginNotification: {
    name: 'Login Notification',
    description: 'Sent on every sign-in with location map and device info',
    category: 'Security',
    generate: () => loginNotificationEmail({
      name: 'John',
      provider: 'google',
      ip: '192.168.1.1',
      location: 'New York, NY, US',
      device: 'Desktop',
      browser: 'Chrome',
      lat: 40.7128,
      lon: -74.006,
    }),
  },
  marketing: {
    name: 'Marketing Email',
    description: 'Template for bulk marketing campaigns',
    category: 'Marketing',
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

/** List for internal admin UI: id, name, description, category (derived from EMAIL_TEMPLATES) */
export const EMAIL_TEMPLATES_LIST = Object.entries(EMAIL_TEMPLATES).map(([id, t]) => ({
  id,
  name: t.name,
  description: t.description,
  category: t.category || 'Account',
}));

export { TEMPLATE_CATEGORIES };
