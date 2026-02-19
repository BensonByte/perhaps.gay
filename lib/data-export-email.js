import axios from 'axios';

// Unosend API configuration
const UNOSEND_API_KEY = process.env.UNOSEND_API_KEY;
const UNOSEND_API_URL = 'https://www.unosend.co/api/v1/emails';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'no-reply@hall.town';

/**
 * Send a data export email with file attachment using Unosend API
 *
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML body content
 * @param {string} options.text - Plain text body content
 * @param {Object} [options.attachment] - Optional file attachment details
 * @param {string} [options.attachment.filename] - Name of the file
 * @param {string} [options.attachment.content] - File content (string or Buffer)
 * @param {string} [options.attachment.contentType] - MIME type of the file
 * @param {string} [options.inReplyTo] - Message-ID of the email this is replying to
 * @param {string} [options.references] - Message-IDs of previous emails in the thread
 * @param {string} [options.supportAgentName] - Name of the support agent
 * @returns {Promise<Object>} - Response from Unosend API
 */
export async function sendDataExportEmail({
  to,
  subject,
  html,
  text,
  attachment,
  inReplyTo,
  references,
  supportAgentName = 'Benson',
}) {
  try {
    if (!UNOSEND_API_KEY) {
      throw new Error('UNOSEND_API_KEY is not configured');
    }

    const emailData = {
      from: DEFAULT_SENDER,
      to: [to],
      reply_to: DEFAULT_SENDER,
      subject,
      html,
      text,
    };

    // Add threading headers if provided
    if (inReplyTo) {
      emailData.headers = {
        'In-Reply-To': inReplyTo,
        References: references || inReplyTo,
      };
    }

    if (attachment) {
      const base64Content =
        typeof attachment.content === 'string'
          ? Buffer.from(attachment.content).toString('base64')
          : Buffer.from(attachment.content).toString('base64');

      console.log('Sending email with attachment:', {
        to,
        subject,
        attachmentSize: base64Content.length,
      });

      emailData.attachments = [
        {
          filename: attachment.filename,
          content: base64Content,
          content_type: attachment.contentType,
        },
      ];
    } else {
      console.log('Sending email without attachment:', { to, subject });
    }

    const response = await axios.post(UNOSEND_API_URL, emailData, {
      headers: {
        'Authorization': `Bearer ${UNOSEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    return { success: true, data: response.data };
  } catch (error) {
    console.error('Data export email error:', {
      errorMessage: error.message,
      errorResponse: error.response?.data,
      errorStatus: error.response?.status,
      errorStatusText: error.response?.statusText,
      recipient: to,
      apiKey: UNOSEND_API_KEY ? 'configured' : 'missing',
    });

    if (error.response?.status === 403 || error.response?.status === 401) {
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
