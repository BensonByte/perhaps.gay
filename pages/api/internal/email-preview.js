import { verifyAdminAuth } from '@/utils/admin-auth';
import { EMAIL_TEMPLATES } from '@/lib/email-templates';

export default async function handler(req, res) {
  // Verify admin
  const auth = await verifyAdminAuth(req, res);
  if (!auth.success) {
    return res.status(auth.status).json({ error: auth.message });
  }

  // Handle GET requests for template previews
  if (req.method === 'GET') {
    const { template } = req.query;

    if (!template || !EMAIL_TEMPLATES[template]) {
      return res.status(400).json({ error: 'Invalid template ID' });
    }

    try {
      const html = EMAIL_TEMPLATES[template].generate();
      return res.status(200).json({ html });
    } catch (error) {
      console.error('Error generating email preview:', error);
      return res.status(500).json({ error: 'Failed to generate preview' });
    }
  }

  // Handle POST requests for marketing email preview
  if (req.method === 'POST') {
    const { template, subject, content, recipientName } = req.body;

    if (template !== 'marketing') {
      return res.status(400).json({ error: 'Only marketing template supports POST' });
    }

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    try {
      const html = EMAIL_TEMPLATES.marketing.generate({
        subject: subject || 'Preview',
        content,
        recipientName: recipientName || 'John',
      });
      return res.status(200).json({ html });
    } catch (error) {
      console.error('Error generating marketing email preview:', error);
      return res.status(500).json({ error: 'Failed to generate preview' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}




