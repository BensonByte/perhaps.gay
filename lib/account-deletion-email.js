import axios from 'axios';

const UNOSEND_API_KEY = process.env.UNOSEND_API_KEY;
const UNOSEND_API_URL = 'https://www.unosend.co/api/v1/emails';
const DEFAULT_SENDER = process.env.EMAIL_FROM || 'no-reply@hall.town';

export async function sendAccountDeletionEmail({
  to,
  subject,
  html,
  text,
  from,
}) {
  console.log('Starting account deletion email process...');
  console.log('Recipient:', to);
  console.log('Subject:', subject);

  if (!UNOSEND_API_KEY) {
    console.error('UNOSEND_API_KEY is not set in environment variables');
    return false;
  }

  // Extract bare email from "Name <email>" format if needed
  let fromAddress = DEFAULT_SENDER;
  if (from) {
    const match = from.match(/<([^>]+)>/);
    fromAddress = match ? match[1] : from;
  }

  try {
    const response = await axios.post(
      UNOSEND_API_URL,
      {
        from: fromAddress,
        to: [to],
        subject,
        html,
        text,
      },
      {
        headers: {
          'Authorization': `Bearer ${UNOSEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('Unosend API Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    console.log('Account deletion email sent successfully');
    return true;
  } catch (error) {
    console.error('Error sending account deletion email:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    return false;
  }
}
