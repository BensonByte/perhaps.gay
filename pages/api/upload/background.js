/**
 * Background Image Upload API
 * POST /api/upload/background
 */
import { uploadFile, deleteFileByUrl, UPLOAD_TYPES, isR2Configured, R2_PUBLIC_URL } from '@/lib/r2';
import serverAuth from '@/lib/serverAuth';
import { db } from '@/lib/db';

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

    const { currentUser } = await serverAuth(req, res);
    const { file, filename, contentType, targetUserId } = req.body;

    if (!file || !filename || !contentType) {
      return res.status(400).json({ error: 'Missing required fields: file, filename, contentType' });
    }

    // Validate content type
    if (!UPLOAD_TYPES.background.allowedTypes.includes(contentType)) {
      return res.status(400).json({ 
        error: `Invalid file type. Allowed: ${UPLOAD_TYPES.background.allowedTypes.join(', ')}` 
      });
    }

    // Determine effective user (for collaborator support)
    let effectiveUserId = currentUser.id;
    
    if (targetUserId && targetUserId !== currentUser.id) {
      // Check collaborator permissions
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: currentUser.id,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'Not authorized to upload for this user' });
      }
      effectiveUserId = targetUserId;
    }

    // Convert base64 to buffer
    const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
    const fileBuffer = Buffer.from(base64Data, 'base64');

    // Check file size
    if (fileBuffer.length > UPLOAD_TYPES.background.maxSize) {
      return res.status(400).json({ 
        error: `File too large. Maximum: ${UPLOAD_TYPES.background.maxSize / (1024 * 1024)}MB` 
      });
    }

    // Get current user to delete old background if it's from R2
    const user = await db.user.findUnique({
      where: { id: effectiveUserId },
      select: { backgroundImage: true },
    });

    // Upload new background
    const result = await uploadFile(fileBuffer, effectiveUserId, 'background', filename, contentType);

    // Update user's backgroundImage in database
    await db.user.update({
      where: { id: effectiveUserId },
      data: { backgroundImage: result.url },
    });

    // Delete old background from R2 if it was stored there
    if (user?.backgroundImage?.startsWith(R2_PUBLIC_URL)) {
      try {
        await deleteFileByUrl(user.backgroundImage);
      } catch (err) {
        console.error('Failed to delete old background:', err);
        // Don't fail the request if old file deletion fails
      }
    }

    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Background upload error:', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
}
