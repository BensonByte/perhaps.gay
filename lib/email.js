import axios from 'axios';

// Re-export all email templates from the new template system
export * from './email-templates';

// SMTP2GO API configuration
const SMTP2GO_API_KEY = process.env.SMTP2GO_API_KEY;
const SMTP2GO_API_URL = 'https://api.smtp2go.com/v3/email/send';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'Vibez <no-reply@vibez.lol>';

/**
 * Send an email using SMTP2GO API
 * 
 * @param {Object} options - Email options
 * @param {string|string[]} options.to - Recipient email address(es)
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML body content
 * @param {string} options.text - Plain text body content
 * @param {string} [options.sender] - Sender email address (defaults to DEFAULT_SENDER)
 * @returns {Promise<Object>} - Response from SMTP2GO API
 */
export async function sendEmail({ to, subject, html, text, sender = DEFAULT_SENDER }) {
  if (!SMTP2GO_API_KEY) {
    throw new Error('SMTP2GO_API_KEY is not set. Add it to your .env (see .env.example).');
  }
  try {
    const recipients = Array.isArray(to) ? to : [to];

    const response = await axios.post(
      SMTP2GO_API_URL,
      {
        api_key: SMTP2GO_API_KEY,
        to: recipients,
        sender,
        subject,
        html_body: html,
        text_body: text || html.replace(/<[^>]*>/g, ''), // Strip HTML tags for plain text if not provided
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    if (response.data && response.data.data && response.data.data.succeeded > 0) {
      return { success: true, data: response.data };
    } else {
      throw new Error('SMTP2GO API did not report success');
    }
  } catch (error) {
    console.error('SMTP2GO error:', {
      errorMessage: error.message,
      errorResponse: error.response?.data,
      sender,
      recipients: to
    });
    
    throw error;
  }
}

/**
 * Generate a standard email template with a button
 * 
 * @param {Object} options - Template options  
 * @param {string} options.title - Email title
 * @param {string} options.message - Main email message
 * @param {string} options.buttonText - Text for the button
 * @param {string} options.buttonUrl - URL for the button
 * @param {string} [options.footer] - Optional footer text
 * @param {Array} [options.features] - Optional array of feature items to display
 * @param {string} [options.domain] - Domain the user signed up from
 * @returns {string} - HTML email template
 */
export function generateEmailTemplate({ title, message, buttonText, buttonUrl, footer, features, domain = 'vibez.lol' }) {
  // Hosted icon URLs
  const icons = {
    mail: 'https://vibez.lol/assets/wand.png',
    clock: 'https://vibez.lol/assets/clock.png',
    lock: 'https://vibez.lol/assets/lock.png',
    // Fallbacks
    inbox: 'https://vibez.lol/assets/wand.png',
    check: 'https://vibez.lol/assets/wand.png'
  };
  
  // Helper function to get icon URL based on icon name
  const getIconUrl = (iconInput) => {
    if (!iconInput) return icons.check;
    
    if (typeof iconInput === 'string') {
      // Extract the icon name from a URL like https://api.iconify.design/lucide:clock.svg
      const match = iconInput.match(/lucide:([a-z-]+)/i);
      if (match && match[1] && icons[match[1]]) {
        return icons[match[1]];
      }
      
      // If the input is already a URL, return it directly
      if (iconInput.startsWith('http')) {
        return iconInput;
      }
      
      // If it's just a key, look it up in our icons object
      if (icons[iconInput]) {
        return icons[iconInput];
      }
      
      return icons.check; // Default
    }
    
    return icons.check; // Default
  };

  // Extract domain name without subdomain (e.g., example.com from www.example.com)
  const baseDomain = domain.replace(/^www\./, '');
  const isVibezDomain = baseDomain === 'vibez.lol';

  // Generate feature items if provided
  const featureItems = features?.length 
    ? `
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
        ${features.map(feature => `
          <tr>
            <td style="padding: 12px 0;">
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px;">
                <tr>
                  <td style="padding: 12px 16px;">
                    <table border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding-right: 12px; vertical-align: top;">
                          <div style="background: #0f172a; width: 32px; height: 32px; border-radius: 8px; line-height: 32px; text-align: center;">
                            <img src="${getIconUrl(feature.icon)}" width="16" height="16" alt="${feature.title || 'Feature icon'}" style="vertical-align: middle; display: inline-block;" border="0" />
                          </div>
                        </td>
                        <td>
                          <h3 style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #111827; font-size: 15px; font-weight: 600; margin: 0 0 4px 0;">${feature.title || ''}</h3>
                          <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #6b7280; font-size: 14px; margin: 0;">${feature.description || feature.text || ''}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        `).join('')}
      </table>
    ` 
    : '';

  // Generate custom footer message
  const footerText = footer || '';
  const customFooter = `
    <p style="color: #6b7280; font-size: 14px; margin: 32px 0 0 0; text-align: center; padding: 16px 0 0 0; border-top: 1px solid #e5e7eb;">
      ${footerText}
      <br><br>
      If you believe you received this email by mistake you may ignore it, otherwise you may contact support at <a href="https://${domain}/support" style="color: #6b7280; text-decoration: underline;">${domain}/support</a>
    </p>
  `;

  // Simple grid pattern as background (since email clients might strip the CSS background)
  const gridBackground = `
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="position: absolute; top: 0; left: 0; z-index: -1;">
      <tr>
        <td style="background-color: #f9fafb;">
          <!-- Background pattern -->
        </td>
      </tr>
    </table>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f9fafb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
      
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="padding: 40px 20px;">
        <tr>
          <td align="center">
            <!-- Logo icon -->
            <table border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td align="center" style="padding-bottom: 24px;">
                  <div style="background: #0f172a; width: 50px; height: 50px; border-radius: 12px; line-height: 50px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                    <img src="${icons.mail}" width="24" height="24" alt="Wand icon" style="vertical-align: middle; display: inline-block;" border="0" />
                  </div>
                </td>
              </tr>
            </table>
            
            <!-- Main content card -->
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background: white; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06); border: 1px solid rgba(0,0,0,0.05);">
              <tr>
                <td style="padding: 32px;">
                  <!-- Title and message -->
                  <h1 style="color: #111827; font-size: 24px; margin: 0 0 16px 0; font-weight: 700; line-height: 1.2; text-align: center;">${title}</h1>
                  <p style="color: #6b7280; font-size: 16px; margin: 0 0 32px 0; line-height: 1.5; text-align: center;">${message}</p>
                  
                  <!-- Button -->
                  ${buttonText && buttonUrl ? `
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td align="center" style="padding: 0 0 24px 0;">
                        <table border="0" cellspacing="0" cellpadding="0">
                          <tr>
                            <td align="center" style="border-radius: 12px;" bgcolor="#0f172a">
                              <a href="${buttonUrl}" target="_blank" style="display: inline-block; font-size: 16px; color: #ffffff; text-decoration: none; border-radius: 12px; padding: 12px 28px; border: 1px solid #0f172a; font-weight: 600; transition: all 0.2s ease-in-out;">
                                ${buttonText}
                              </a>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                  ` : ''}
                  
                  <!-- Feature cards -->
                  ${featureItems}
                  
                  <!-- Footer -->
                  ${customFooter}
                </td>
              </tr>
            </table>
            
            <!-- Powered by -->
            <table border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td align="center" style="padding-top: 24px;">
                  <p style="font-size: 12px; color: #9ca3af; margin: 0;">
                    This message was sent by ${domain}${!isVibezDomain ? ' powered by <a href="https://vibez.lol" style="color: #6b7280; text-decoration: none; font-weight: 500;">vibez.lol</a>' : ''}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
} 