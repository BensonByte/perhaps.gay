import axios from 'axios';

// SMTP2GO API configuration
const SMTP2GO_API_KEY =
  process.env.SMTP2GO_API_KEY || 'api-9016A2B99B684B6197E33CE045AECCD0';
const SMTP2GO_API_URL = 'https://api.smtp2go.com/v3/email/send';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'Benson <no-reply@vibez.lol>';

/**
 * Send a data export email with file attachment using SMTP2GO API
 *
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML body content
 * @param {string} options.text - Plain text body content
 * @param {Object} [options.attachment] - Optional file attachment details
 * @param {string} [options.attachment.filename] - Name of the file
 * @param {string} [options.attachment.content] - Base64 encoded file content
 * @param {string} [options.attachment.contentType] - MIME type of the file
 * @param {string} [options.inReplyTo] - Message-ID of the email this is replying to
 * @param {string} [options.references] - Message-IDs of previous emails in the thread
 * @param {string} [options.supportAgentName] - Name of the support agent
 * @returns {Promise<Object>} - Response from SMTP2GO API
 */
export async function sendDataExportEmail({
  to,
  subject,
  html,
  text,
  attachment,
  inReplyTo,
  references,
  supportAgentName = 'Benson', // Default to Benson if not provided
}) {
  try {
    if (!SMTP2GO_API_KEY) {
      throw new Error('SMTP2GO API key is not configured');
    }

    const emailData = {
      api_key: SMTP2GO_API_KEY,
      to: [to],
      sender: `"${supportAgentName}" <support@vibez.lol>`,
      reply_to: 'no-reply@vibez.lol',
      subject,
      html_body: html,
      text_body: text,
    };

    // Add threading headers if provided
    if (inReplyTo) {
      emailData.headers = {
        'In-Reply-To': inReplyTo,
        References: references || inReplyTo,
      };
    }

    // Only add attachments if provided
    if (attachment) {
      // Convert the attachment content to base64 if it's not already
      const base64Content =
        typeof attachment.content === 'string'
          ? Buffer.from(attachment.content).toString('base64')
          : Buffer.from(attachment.content).toString('base64');

      console.log('Sending email with attachment:', {
        to,
        subject,
        attachmentSize: base64Content.length,
        apiKey: SMTP2GO_API_KEY.substring(0, 8) + '...', // Log partial API key for debugging
      });

      emailData.attachments = [
        {
          filename: attachment.filename,
          fileblob: base64Content,
          mimetype: attachment.contentType,
        },
      ];
    } else {
      console.log('Sending email without attachment:', {
        to,
        subject,
        apiKey: SMTP2GO_API_KEY.substring(0, 8) + '...',
      });
    }

    const response = await axios.post(SMTP2GO_API_URL, emailData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (
      response.data &&
      response.data.data &&
      response.data.data.succeeded > 0
    ) {
      return { success: true, data: response.data };
    } else {
      throw new Error('SMTP2GO API did not report success');
    }
  } catch (error) {
    console.error('Data export email error:', {
      errorMessage: error.message,
      errorResponse: error.response?.data,
      errorStatus: error.response?.status,
      errorStatusText: error.response?.statusText,
      recipient: to,
      apiKey: SMTP2GO_API_KEY ? 'configured' : 'missing',
    });

    // Provide more specific error messages
    if (error.response?.status === 403) {
      throw new Error(
        'Email service authentication failed. Please check the API configuration.'
      );
    } else if (error.response?.status === 400) {
      throw new Error(
        'Invalid email request. Please check the email format and attachment.'
      );
    } else {
      throw new Error(
        'Failed to send data export email. Please try again later.'
      );
    }
  }
}
