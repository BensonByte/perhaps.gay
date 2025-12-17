/**
 * Blog Image Upload API
 * POST /api/upload/blog
 */
import { uploadFile, isR2Configured } from '@/lib/r2';
import { verifyAdminAuth } from '@/utils/admin-auth';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if R2 is configured
    if (!isR2Configured()) {
      return res.status(503).json({ error: 'File storage is not configured' });
    }

    // Verify admin access
    const auth = await verifyAdminAuth(req, res);
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const userId = auth.session.user.id;
    const { image, filename, contentType } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'No image provided' });
    }

    // Extract base64 data
    let base64Data = image;
    if (image.includes(',')) {
      base64Data = image.split(',')[1];
    }

    const buffer = Buffer.from(base64Data, 'base64');
    const finalFilename = filename || `blog-${Date.now()}.jpg`;
    const finalContentType = contentType || 'image/jpeg';

    const result = await uploadFile(
      buffer,
      userId,
      'blog',
      finalFilename,
      finalContentType
    );

    return res.status(200).json({ url: result.url });
  } catch (error) {
    console.error('Blog upload error:', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
}
