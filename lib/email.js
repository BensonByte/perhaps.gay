import axios from 'axios';

// Re-export all email templates from the new template system
export * from './email-templates';

// Unosend API configuration
const UNOSEND_API_KEY = process.env.UNOSEND_API_KEY;
const UNOSEND_API_URL = 'https://www.unosend.co/api/v1/emails';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'no-reply@hall.town';

/**
 * Send an email using Unosend API
 * 
 * @param {Object} options - Email options
 * @param {string|string[]} options.to - Recipient email address(es)
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML body content
 * @param {string} options.text - Plain text body content
 * @param {string} [options.sender] - Sender email address (defaults to DEFAULT_SENDER)
 * @returns {Promise<Object>} - Response from Unosend API
 */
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

/**
 * Extract a bare email address from a "Name <email>" formatted string.
 * Returns the input as-is if it's already a plain email.
 */
function extractEmail(sender) {
  if (!sender) return null;
  const match = sender.match(/<([^>]+)>/);
  return match ? match[1] : sender;
}

const COMPANY_LEGAL = {
  name: 'KiteHouse Labs, LLC',
  address: process.env.COMPANY_ADDRESS || '',
};

/**
 * Generate a standard email template with a button
 */
export function generateEmailTemplate({ title, message, buttonText, buttonUrl, footer, features, domain = 'vibez.lol' }) {
  const FONT = `'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif`;
  const baseDomain = domain.replace(/^www\./, '');
  const isVibezDomain = baseDomain === 'vibez.lol';

  const featureItems = features?.length
    ? features.map(f => `<p style="margin:0 0 12px 0;padding:12px;background:#f9f9f9;border-radius:6px;font-size:13px;"><strong>${f.title || ''}</strong><br>${f.description || f.text || ''}</p>`).join('')
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta name="x-apple-disable-message-reformatting">
<title>${title}</title>
<!--[if mso]><style>body,table,td,p,a{font-family:Arial,sans-serif !important;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:${FONT};color:#1a1a1a;">
<div style="display:none;font-size:1px;color:#f5f5f5;line-height:1px;max-height:0;overflow:hidden;">${(message || title).substring(0, 120)}${' &#847; '.repeat(40)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f5f5;">
<tr><td align="center" style="padding:24px 16px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#fff;">
<tr><td style="padding:24px;">
<h1 style="margin:0 0 12px 0;font-size:18px;font-weight:600;">${title}</h1>
<p style="margin:0 0 16px 0;font-size:14px;line-height:1.5;">${message}</p>
${buttonText && buttonUrl ? `<p style="margin:0 0 16px 0;"><a href="${buttonUrl}" target="_blank" style="display:inline-block;padding:10px 20px;background:#111;color:#fff;font-size:14px;font-weight:600;text-decoration:none;border-radius:6px;">${buttonText}</a></p>` : ''}
${featureItems}
${footer ? `<p style="margin:16px 0 0 0;padding-top:12px;border-top:1px solid #eee;font-size:13px;color:#666;">${footer}</p>` : ''}
</td></tr>
<tr><td style="padding:16px 24px 24px;border-top:1px solid #eee;">
<p style="margin:0 0 4px 0;font-size:11px;color:#888;">&copy; ${new Date().getFullYear()} ${COMPANY_LEGAL.name}. All rights reserved.${COMPANY_LEGAL.address ? `<br>${COMPANY_LEGAL.address}` : ''}</p>
<p style="margin:0;font-size:11px;color:#888;"><a href="https://${domain}/terms" style="color:#666;text-decoration:underline;">Terms</a> &middot; <a href="https://${domain}/privacy" style="color:#666;text-decoration:underline;">Privacy</a> &middot; <a href="https://${domain}/support" style="color:#666;text-decoration:underline;">Support</a> &middot; <a href="https://${domain}/admin/settings" style="color:#666;text-decoration:underline;">Unsubscribe</a>${!isVibezDomain ? `<br>Powered by <a href="https://vibez.lol" style="color:#888;">vibez.lol</a>` : ''}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
} 