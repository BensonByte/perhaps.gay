const FOUNDER_IMAGE = 'https://i.imgur.com/FEPKRB6.jpeg';
const FOUNDER_NAME = 'Benson';

const COMPANY_LEGAL = {
  name: 'KiteHouse Labs, LLC',
  address: process.env.COMPANY_ADDRESS || '',
};

const BRAND = {
  navy: '#0f172a',
  dark: '#1e293b',
  accent: '#1a1a1a',
  text: '#1e293b',
  muted: '#64748b',
  light: '#94a3b8',
  border: '#e2e8f0',
  bg: '#f1f5f9',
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

const FONT = `'Helvetica Neue',Helvetica,Arial,sans-serif`;

// RFC 2822 limits lines to 998 chars. Break long lines to prevent SMTP rejection.
function foldLines(html) {
  return html.split('\n').map(line => {
    if (line.length <= 900) return line;
    let result = '';
    let current = '';
    for (let i = 0; i < line.length; i++) {
      current += line[i];
      if (current.length >= 900 && (line[i] === '>' || line[i] === ';' || line[i] === ' ')) {
        result += current + '\n';
        current = '';
      }
    }
    result += current;
    return result;
  }).join('\n');
}

const baseWrapper = (content, previewText = '', domain = 'vibez.lol') => foldLines(`<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<title>${domain}</title>
<!--[if mso]><style>body,table,td,p,a,li{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;width:100%;background-color:${BRAND.bg};font-family:${FONT};
-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
${previewText ? `<div style="display:none;font-size:1px;color:${BRAND.bg};line-height:1px;
max-height:0;overflow:hidden;">${previewText.substring(0, 200)}
</div>` : ''}
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${BRAND.bg};">
<tr><td align="center" style="padding:40px 20px 20px;">
<!-- Header -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 0 24px 0;text-align:center;">
<p style="margin:0;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.3px;color:${BRAND.navy};">${domain}</p>
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:0 20px;">
<!-- Body Card -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:${BRAND.white};border:1px solid ${BRAND.border};border-radius:8px;">
<tr><td style="padding:40px 40px 32px;">
${content}
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:24px 20px 40px;">
<!-- Footer -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
<tr><td style="text-align:center;">
<p style="margin:0 0 8px 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${BRAND.light};">
<a href="https://${domain}/terms" style="color:${BRAND.muted};text-decoration:none;">Terms of Service</a>
<span style="color:${BRAND.border};padding:0 6px;">&middot;</span>
<a href="https://${domain}/privacy" style="color:${BRAND.muted};text-decoration:none;">Privacy Policy</a>
<span style="color:${BRAND.border};padding:0 6px;">&middot;</span>
<a href="https://${domain}/support" style="color:${BRAND.muted};text-decoration:none;">Support</a>
<span style="color:${BRAND.border};padding:0 6px;">&middot;</span>
<a href="https://${domain}/preferences" style="color:${BRAND.muted};text-decoration:none;">Unsubscribe</a>
</p>
<p style="margin:0 0 4px 0;font-family:${FONT};font-size:11px;line-height:1.5;color:${BRAND.light};">&copy; ${new Date().getFullYear()} ${COMPANY_LEGAL.name}. All rights reserved.</p>
${COMPANY_LEGAL.address ? `<p style="margin:0;font-family:${FONT};font-size:11px;line-height:1.5;color:${BRAND.light};">${COMPANY_LEGAL.address}</p>` : ''}
<p style="margin:8px 0 0 0;font-family:${FONT};font-size:10px;line-height:1.5;color:${BRAND.light};">This email was sent by ${COMPANY_LEGAL.name} because you have an account on ${domain}. If you believe you received this in error, please <a href="https://${domain}/support" style="color:${BRAND.muted};text-decoration:underline;">contact support</a>.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`);

const heading = (text) => `<h1 style="margin:0 0 8px 0;font-family:${FONT};font-size:22px;font-weight:700;line-height:1.3;color:${BRAND.navy};letter-spacing:-0.3px;">${text}</h1>`;

const subheading = (text) => `<p style="margin:0 0 24px 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${BRAND.muted};">${text}</p>`;

const divider = () => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:16px 0;"><div style="border-top:1px solid ${BRAND.border};"></div></td></tr></table>`;

const P = (text, extra = '') => `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:${BRAND.text};${extra}">${text}</p>`;
const Psm = (text) => `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${BRAND.muted};">${text}</p>`;
const Pwarn = (text) => `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${BRAND.red};font-weight:500;">${text}</p>`;

const btn = (text, url) => `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
<tr><td style="border-radius:6px;background-color:${BRAND.navy};">
<a href="${url}" target="_blank" style="display:inline-block;padding:12px 28px;font-family:${FONT};font-size:14px;font-weight:600;color:${BRAND.white};text-decoration:none;border-radius:6px;">${text}</a>
</td></tr>
</table>`;

const codeDisplay = (code) => `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
<tr><td style="padding:16px 32px;background-color:${BRAND.bg};border:1px solid ${BRAND.border};border-radius:8px;">
<p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:28px;letter-spacing:6px;font-weight:700;color:${BRAND.navy};text-align:center;">${code}</p>
</td></tr>
</table>`;

const infoBox = (rows) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
<tr><td style="padding:16px;background-color:${BRAND.bg};border:1px solid ${BRAND.border};border-radius:8px;">
${rows.map(r => `<p style="margin:0 0 4px 0;font-family:${FONT};font-size:13px;line-height:1.6;color:${BRAND.text};"><strong style="color:${BRAND.navy};">${r.label}:</strong> ${r.value}</p>`).join('')}
</td></tr>
</table>`;

const signature = (name) => `${divider()}<p style="margin:0;font-family:${FONT};font-size:14px;line-height:1.5;color:${BRAND.text};">Best regards,<br><strong>${name}</strong></p>`;

const fromLine = (name) => {
  const { dateStr, timeStr } = getDateTimeStr();
  return `<p style="margin:0 0 20px 0;font-family:${FONT};font-size:12px;color:${BRAND.light};text-transform:uppercase;letter-spacing:0.5px;">${name} &middot; ${dateStr} at ${timeStr}</p>`;
};
const systemSender = (title = 'Vibez') => fromLine(title);
const senderInfo = () => fromLine(FOUNDER_NAME);
const replyLine = () => `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:11px;color:${BRAND.light};border-bottom:1px solid ${BRAND.border};padding-bottom:16px;">Reply above this line to respond</p>`;


export function magicLinkEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${heading('Sign in to your account')}
    ${subheading('Click the button below to securely sign in. This link is valid for 24 hours.')}
    ${btn('Sign In', url)}
    ${Psm(`If you didn't request this sign-in link, you can safely ignore this email. No changes have been made to your account.`)}
    ${divider()}
    ${Psm(`Having trouble? Copy and paste this URL into your browser:<br><a href="${url}" style="color:${BRAND.muted};word-break:break-all;font-size:12px;">${url}</a>`)}
  `;
  return baseWrapper(content, 'Sign in to your account', domain);
}

export function verificationCodeEmail({ code, purpose = 'verify your email', domain = 'vibez.lol' }) {
  const content = `
    ${heading('Verification Code')}
    ${subheading(`Enter this code to ${purpose}. It expires in 30 minutes.`)}
    ${codeDisplay(code)}
    ${Psm('For your security, do not share this code with anyone. Our team will never ask for it.')}
  `;
  return baseWrapper(content, `Your verification code is ${code}`, domain);
}

export function emailChangedEmail({ oldEmail, newEmail, domain = 'vibez.lol' }) {
  const content = `
    ${heading('Email Address Updated')}
    ${subheading('Your account email has been changed.')}
    ${infoBox([
      { label: 'New email', value: `<strong>${newEmail}</strong>` },
    ])}
    ${P('If you made this change, no further action is required.')}
    ${Pwarn('If you did not authorize this change, please contact our support team immediately to secure your account.')}
    ${btn('Contact Support', `https://${domain}/support`)}
  `;
  return baseWrapper(content, `Your email has been changed to ${newEmail}`, domain);
}

export function welcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  const content = `
    ${heading(`Welcome, ${displayName}`)}
    ${subheading('Your account has been created and your page is live.')}
    ${infoBox([
      { label: 'Your page', value: `<a href="https://${domain}/${handle}" style="color:${BRAND.navy};text-decoration:underline;">${domain}/${handle}</a>` },
    ])}
    ${P('You can start adding links, customizing your appearance, and sharing your page right away.')}
    ${btn('Go to Dashboard', `https://${domain}/admin`)}
  `;
  return baseWrapper(content, `Welcome! Your page is ready at ${domain}/${handle}`, domain);
}

export function dataExportEmail({ downloadUrl, expiresIn = '24 hours', domain = 'vibez.lol' }) {
  const content = `
    ${heading('Your Data Export is Ready')}
    ${subheading(`Your requested data export has been prepared and is available for download.`)}
    ${btn('Download Export', downloadUrl)}
    ${Psm(`This download link will expire in <strong>${expiresIn}</strong>. You can request a new export at any time from your account settings.`)}
  `;
  return baseWrapper(content, 'Your data export is ready', domain);
}

export function accountDeletionEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  const content = `
    ${replyLine()}
    ${heading('Account Deleted')}
    ${P(`Hi ${displayName},`)}
    ${P('Your account has been permanently deleted and all associated data has been removed from our systems.')}
    ${P('We\'re sorry to see you go. If you have any questions or feedback about your experience, please don\'t hesitate to reply to this email.')}
    ${signature(FOUNDER_NAME)}
  `;
  return baseWrapper(content, 'Your account has been deleted', domain);
}

export function passwordResetEmail({ url, domain = 'vibez.lol' }) {
  const content = `
    ${heading('Reset Your Password')}
    ${subheading('Click the button below to set a new password. This link expires in 1 hour and can only be used once.')}
    ${btn('Reset Password', url)}
    ${Psm('If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.')}
    ${divider()}
    ${Psm(`Direct link: <a href="${url}" style="color:${BRAND.muted};word-break:break-all;font-size:12px;">${url}</a>`)}
  `;
  return baseWrapper(content, 'Reset your password', domain);
}

export function securityAlertEmail({ activity, location, device, time, domain = 'vibez.lol' }) {
  const rows = [];
  if (activity) rows.push({ label: 'Activity', value: activity });
  if (location) rows.push({ label: 'Location', value: location });
  if (device) rows.push({ label: 'Device', value: device });
  if (time) rows.push({ label: 'Time', value: time });

  const content = `
    ${heading('Security Alert')}
    ${subheading('We detected unusual activity on your account.')}
    ${rows.length ? infoBox(rows) : ''}
    ${P('If this activity was performed by you, no action is needed.')}
    ${Pwarn('If you do not recognize this activity, we strongly recommend securing your account immediately.')}
    ${btn('Secure My Account', `https://${domain}/admin/account`)}
  `;
  return baseWrapper(content, `Security alert: ${activity}`, domain);
}

export function proUpgradeEmail({ name, domain = 'vibez.lol' }) {
  const displayName = name || 'there';
  const content = `
    ${replyLine()}
    ${heading('Welcome to Pro')}
    ${P(`Hi ${displayName},`)}
    ${P('Thank you for upgrading to Pro. Your account now includes:')}
    ${infoBox([
      { label: 'Unlimited links', value: 'No restrictions on the number of links' },
      { label: '80+ premium themes', value: 'Full access to our theme library' },
      { label: 'Advanced analytics', value: 'Detailed visitor and click insights' },
      { label: 'Priority support', value: 'Faster response times from our team' },
    ])}
    ${btn('Explore Pro Features', `https://${domain}/admin/customize`)}
    ${signature(FOUNDER_NAME)}
  `;
  return baseWrapper(content, 'Welcome to Pro!', domain);
}

export function handleChangedEmail({ name, oldHandle, newHandle, domain = 'vibez.lol' }) {
  const displayName = name || newHandle;
  const content = `
    ${heading('Handle Updated')}
    ${P(`Hi ${displayName},`)}
    ${P(`Your handle has been changed successfully.`)}
    ${infoBox([
      { label: 'Previous handle', value: `@${oldHandle}` },
      { label: 'New handle', value: `<strong>@${newHandle}</strong>` },
      { label: 'Your page', value: `<a href="https://${domain}/${newHandle}" style="color:${BRAND.navy};text-decoration:underline;">${domain}/${newHandle}</a>` },
    ])}
    ${Psm(`Your previous handle <strong>@${oldHandle}</strong> is now available for others to claim. Please update your link wherever you have shared it.`)}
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
    ${heading('Collaboration Invitation')}
    ${P(`Hi ${displayRecipient},`)}
    ${P(`<strong>${inviterName || inviterHandle}</strong> has invited you to collaborate on their page as an <strong>${role}</strong>.`)}
    ${infoBox([
      { label: 'Page', value: `<a href="https://${domain}/${inviterHandle}" style="color:${BRAND.navy};text-decoration:underline;">${domain}/${inviterHandle}</a>` },
      { label: 'Role', value: role.charAt(0).toUpperCase() + role.slice(1) },
      { label: 'Expires', value: '7 days from now' },
    ])}
    ${btn('Accept Invitation', acceptUrl)}
    ${Psm('If you do not wish to collaborate, you can safely ignore this email.')}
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
    ${heading('Collaborator Joined')}
    ${P(`Hi ${displayOwner},`)}
    ${P(`<strong>${collaboratorName || collaboratorEmail}</strong> has accepted your invitation and can now edit your page as an <strong>${role}</strong>.`)}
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
    ${heading('Collaborator Access Removed')}
    ${P(`Hi ${displayName},`)}
    ${P(`Your collaborator access to <strong>${ownerName || ownerHandle}</strong>'s page (<a href="https://${domain}/${ownerHandle}" style="color:${BRAND.navy};text-decoration:underline;">${domain}/${ownerHandle}</a>) has been removed.`)}
    ${Psm('If you believe this was done in error, please contact the page owner directly.')}
  `;
  return baseWrapper(content, 'Collaborator access removed', domain);
}

export function marketingEmail({ name, subject, content, domain = 'vibez.lol' }) {
  const formatContent = (text) => {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[(.+?)\]\((.+?)\)/g, `<a href="$2" style="color:${BRAND.navy};text-decoration:underline;">$1</a>`)
      .replace(/^• (.+)$/gm, `<li style="margin-bottom:8px;font-family:${FONT};font-size:15px;line-height:1.6;color:${BRAND.text};">$1</li>`)
      .split('\n\n')
      .map(p => {
        if (p.includes('<li')) {
          return `<ul style="margin:0 0 20px 0;padding-left:24px;">${p}</ul>`;
        }
        return P(p.replace(/\n/g, '<br>'));
      })
      .join('');
  };

  const formattedContent = formatContent(content);
  const emailContent = `
    ${replyLine()}
    <div style="font-family:${FONT};font-size:15px;line-height:1.6;color:${BRAND.text};">
      ${formattedContent}
    </div>
    ${signature(FOUNDER_NAME)}
  `;
  return baseWrapper(emailContent, content.substring(0, 150), domain);
}

export function founderWelcomeEmail({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  const content = `
    ${replyLine()}
    ${P(`Hi ${displayName},`)}
    ${P("I'm the founder — welcome. Here are a few tips to get started:")}
    ${infoBox([
      { label: 'Start small', value: 'Add 3–5 of your most important links' },
      { label: 'Make it yours', value: 'Browse themes until you find one that fits' },
      { label: 'Share it', value: 'Drop your link in your social media bios' },
    ])}
    ${P("Pro gives you 80+ themes, analytics, and unlimited links if you want to go further. Reply to this email anytime with questions — I read everything.")}
    ${btn('Open Dashboard', `https://${domain}/admin`)}
    ${signature(FOUNDER_NAME)}
  `;
  return baseWrapper(content, `Hi ${displayName}, welcome!`, domain);
}

export function founderWelcomeEmailText({ name, handle, domain = 'vibez.lol' }) {
  const displayName = name || handle;
  return `Reply above this line to respond

Hi ${displayName},

I'm reaching out personally as the founder to welcome you.

I noticed you just signed up and I'd love to know what brought you here. Are you building your personal brand, sharing your work, or something else entirely?

Whatever your goals, here are a few things our users find helpful when getting started:

- Start with 3-5 links; you can always add more later
- Browse themes until you find one that fits
- Share your link in your bio and see what happens

If you want to go further, Pro unlocks 80+ themes, detailed analytics, and unlimited links. But the free version is solid for most people starting out.

Questions, issues, or feedback -- reply to this email. It comes directly to me and I read every message.

P.S. If you suggest a feature and we build it, I'll give you Pro access for free.

Best regards,
${FOUNDER_NAME}

> Open Your Dashboard: https://${domain}/admin

---
(c) ${new Date().getFullYear()} ${COMPANY_LEGAL.name}. All rights reserved.
${COMPANY_LEGAL.address ? `${COMPANY_LEGAL.address}\n` : ''}Terms: https://${domain}/terms | Privacy: https://${domain}/privacy | Support: https://${domain}/support
Unsubscribe: https://${domain}/preferences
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
    ? `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/pin-s+0f172a(${lon},${lat})/${lon},${lat},8,0/560x180@2x?access_token=${mapboxToken}`
    : null;

  const mapSection = mapImage ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;"><tr><td><img src="${mapImage}" alt="Sign-in location" width="100%" style="max-width:100%;height:auto;border-radius:8px;border:1px solid ${BRAND.border};display:block;" /></td></tr></table>` : '';

  const rows = [];
  if (location) rows.push({ label: 'Location', value: location });
  if (device) rows.push({ label: 'Device', value: device });
  if (browser) rows.push({ label: 'Browser', value: browser });
  if (provider) rows.push({ label: 'Method', value: provider.charAt(0).toUpperCase() + provider.slice(1) });
  rows.push({ label: 'Time', value: time || new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) });
  if (ip) rows.push({ label: 'IP Address', value: ip });

  const content = `
    ${heading('New Sign-In Detected')}
    ${P(`Hi ${displayName},`)}
    ${P('A new sign-in to your account was detected.')}
    ${mapSection}
    ${infoBox(rows)}
    ${P('If this was you, no action is required.')}
    ${Pwarn('If you do not recognize this sign-in, please secure your account immediately.')}
    ${btn('Review Account Security', `https://${domain}/admin/settings`)}
  `;
  return baseWrapper(content, `New sign-in from ${location || 'unknown location'}`, domain);
}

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

[Check it out \u2192](https://vibez.lol/admin)

Questions? Just reply to this email.

\u2014 Benson`,
    }),
  },
};

export const EMAIL_TEMPLATES_LIST = Object.entries(EMAIL_TEMPLATES).map(([id, t]) => ({
  id,
  name: t.name,
  description: t.description,
  category: t.category || 'Account',
}));

export { TEMPLATE_CATEGORIES };
