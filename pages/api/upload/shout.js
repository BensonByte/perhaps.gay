/**
 * Shout Image Upload API
 * POST /api/upload/shout
 * 
 * Returns the URL to embed in shout content
 */
import { uploadFile, UPLOAD_TYPES, isR2Configured } from '@/lib/r2';
import serverAuth from '@/lib/serverAuth';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '5mb',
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

    const { currentUser } = await serverAuth(req, res);
    const { file, filename, contentType } = req.body;

    if (!file || !filename || !contentType) {
      return res.status(400).json({ error: 'Missing required fields: file, filename, contentType' });
    }

    // Validate content type
    if (!UPLOAD_TYPES.shout.allowedTypes.includes(contentType)) {
      return res.status(400).json({ 
        error: `Invalid file type. Allowed: ${UPLOAD_TYPES.shout.allowedTypes.join(', ')}` 
      });
    }

    // Convert base64 to buffer
    const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
    const fileBuffer = Buffer.from(base64Data, 'base64');

    // Check file size
    if (fileBuffer.length > UPLOAD_TYPES.shout.maxSize) {
      return res.status(400).json({ 
        error: `File too large. Maximum: ${UPLOAD_TYPES.shout.maxSize / (1024 * 1024)}MB` 
      });
    }

    // Upload image
    const result = await uploadFile(fileBuffer, currentUser.id, 'shout', filename, contentType);

    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Shout image upload error:', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
}
