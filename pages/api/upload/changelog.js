/**
 * Changelog Image Upload API
 * POST /api/upload/changelog
 * Admin-only endpoint for uploading changelog images
 */
import { uploadFile, UPLOAD_TYPES, isR2Configured } from '@/lib/r2';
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

    // Verify admin access (uses ADMIN_EMAILS list)
    const auth = await verifyAdminAuth(req, res);
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { file, filename, contentType } = req.body;

    if (!file || !filename || !contentType) {
      return res.status(400).json({ error: 'Missing required fields: file, filename, contentType' });
    }

    // Validate content type
    if (!UPLOAD_TYPES.changelog.allowedTypes.includes(contentType)) {
      return res.status(400).json({ 
        error: `Invalid file type. Allowed: ${UPLOAD_TYPES.changelog.allowedTypes.join(', ')}` 
      });
    }

    // Convert base64 to buffer
    const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
    const fileBuffer = Buffer.from(base64Data, 'base64');

    // Check file size
    if (fileBuffer.length > UPLOAD_TYPES.changelog.maxSize) {
      return res.status(400).json({ 
        error: `File too large. Maximum: ${UPLOAD_TYPES.changelog.maxSize / (1024 * 1024)}MB` 
      });
    }

    // Upload to R2 - use 'system' as userId for system-level uploads
    const result = await uploadFile(fileBuffer, 'system', 'changelog', filename, contentType);

    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Changelog image upload error:', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
}
