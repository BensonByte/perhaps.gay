import axios from 'axios';

export * from './email-templates';

const UNOSEND_API_KEY = process.env.UNOSEND_API_KEY;
const UNOSEND_API_URL = 'https://www.unosend.co/api/v1/emails';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'no-reply@hall.town';

// sends an email via the Unosend API
export async function sendEmail({ to, subject, html, text, sender = DEFAULT_SENDER }) {
  if (!UNOSEND_API_KEY) {
    throw new Error('UNOSEND_API_KEY is not set. Add it to your .env (see .env.example).');
  }
  try {
    const recipients = Array.isArray(to) ? to : [to];
    const fromAddress = extractEmail(sender) || DEFAULT_SENDER;

    const response = await axios.post(
      UNOSEND_API_URL,
      {
        from: fromAddress,
        to: recipients,
        subject,
        html: html,
        text: text || html.replace(/<[^>]*>/g, ''),
      },
      {
        headers: {
          'Authorization': `Bearer ${UNOSEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Unosend error:', {
      errorMessage: error.message,
      errorResponse: error.response?.data,
      sender,
      recipients: to
    });
    
    throw error;
  }
}

// "Name <email>" → "email"
function extractEmail(sender) {
  if (!sender) return null;
  const match = sender.match(/<([^>]+)>/);
  return match ? match[1] : sender;
}

const COMPANY_LEGAL = {
  name: 'KiteHouse Labs, LLC',
  address: process.env.COMPANY_ADDRESS || '',
};

const BRAND = {
  navy: '#0f172a',
  text: '#1e293b',
  muted: '#64748b',
  light: '#94a3b8',
  border: '#e2e8f0',
  bg: '#f1f5f9',
  white: '#ffffff',
};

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

export function generateEmailTemplate({ title, message, buttonText, buttonUrl, footer, features, domain = 'vibez.lol' }) {
  const FONT = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
  const baseDomain = domain.replace(/^www\./, '');
  const isVibezDomain = baseDomain === 'vibez.lol';

  const featureItems = features?.length
    ? features.map(f => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 12px 0;">
<tr><td style="padding:14px 16px;background:${BRAND.bg};border:1px solid ${BRAND.border};border-radius:8px;">
<p style="margin:0 0 2px 0;font-family:${FONT};font-size:13px;font-weight:600;color:${BRAND.navy};">${f.title || ''}</p>
<p style="margin:0;font-family:${FONT};font-size:13px;color:${BRAND.muted};">${f.description || f.text || ''}</p>
</td></tr></table>`).join('')
    : '';

  return foldLines(`<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<title>${title}</title>
<!--[if mso]><style>body,table,td,p,a,li{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;width:100%;background-color:${BRAND.bg};font-family:${FONT};
-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
<div style="display:none;font-size:1px;color:${BRAND.bg};line-height:1px;
max-height:0;overflow:hidden;">${(message || title).substring(0, 120)}
</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${BRAND.bg};">
<tr><td align="center" style="padding:40px 20px 20px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 0 24px 0;text-align:center;">
<p style="margin:0;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:-0.3px;color:${BRAND.navy};">${domain}</p>
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:0 20px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:${BRAND.white};border:1px solid ${BRAND.border};border-radius:8px;">
<tr><td style="padding:40px 40px 32px;">
<h1 style="margin:0 0 8px 0;font-family:${FONT};font-size:22px;font-weight:700;line-height:1.3;color:${BRAND.navy};letter-spacing:-0.3px;">${title}</h1>
<p style="margin:0 0 24px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:${BRAND.text};">${message}</p>
${buttonText && buttonUrl ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
<tr><td style="border-radius:6px;background-color:${BRAND.navy};">
<a href="${buttonUrl}" target="_blank"
 style="display:inline-block;padding:12px 28px;font-family:${FONT};font-size:14px;font-weight:600;color:${BRAND.white};text-decoration:none;border-radius:6px;">${buttonText}</a>
</td></tr></table>` : ''}
${featureItems}
${footer ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td style="padding:16px 0 0 0;">
<div style="border-top:1px solid ${BRAND.border};"></div>
</td></tr></table>
<p style="margin:16px 0 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${BRAND.muted};">${footer}</p>` : ''}
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:24px 20px 40px;">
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
${!isVibezDomain ? `<p style="margin:4px 0 0 0;font-family:${FONT};font-size:10px;color:${BRAND.light};">Powered by <a href="https://vibez.lol" style="color:${BRAND.muted};">vibez.lol</a></p>` : ''}
<p style="margin:8px 0 0 0;font-family:${FONT};font-size:10px;line-height:1.5;color:${BRAND.light};">This email was sent by ${COMPANY_LEGAL.name} because you have an account on ${domain}. If you believe you received this in error, please <a href="https://${domain}/support" style="color:${BRAND.muted};text-decoration:underline;">contact support</a>.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`);
} 