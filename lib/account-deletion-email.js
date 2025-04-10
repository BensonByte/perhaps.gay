import axios from 'axios';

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
  console.log('From:', from);

  const SMTP2GO_API_KEY = process.env.SMTP2GO_API_KEY;
  const SMTP2GO_API_URL = 'https://api.smtp2go.com/v3/email/send';

  if (!SMTP2GO_API_KEY) {
    console.error('SMTP2GO_API_KEY is not set in environment variables');
    return false;
  }

  console.log('SMTP2GO API Key found, preparing email data...');

  const emailData = {
    api_key: SMTP2GO_API_KEY,
    sender: from || 'Support <support@vibez.lol>',
    to: [to],
    subject,
    html_body: html,
    text_body: text,
  };

  try {
    console.log('Sending email via SMTP2GO API...');
    const response = await axios.post(SMTP2GO_API_URL, emailData);

    console.log('SMTP2GO API Response:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    if (response.data.data.succeeded === 1) {
      console.log('Account deletion email sent successfully');
      return true;
    } else {
      console.error('SMTP2GO API reported failure:', response.data);
      return false;
    }
  } catch (error) {
    console.error('Error sending account deletion email:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      stack: error.stack,
    });
    return false;
  }
}
