import { uploadFile, deleteFileByUrl, UPLOAD_TYPES, isR2Configured, R2_PUBLIC_URL } from '@/lib/r2';
import serverAuth from '@/lib/serverAuth';
import { db } from '@/lib/db';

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
    if (!isR2Configured()) {
      return res.status(503).json({ error: 'File storage is not configured' });
    }

    const { currentUser } = await serverAuth(req, res);
    const { file, filename, contentType, targetUserId } = req.body;

    if (!file || !filename || !contentType) {
      return res.status(400).json({ error: 'Missing required fields: file, filename, contentType' });
    }

    if (!UPLOAD_TYPES.avatar.allowedTypes.includes(contentType)) {
      return res.status(400).json({ 
        error: `Invalid file type. Allowed: ${UPLOAD_TYPES.avatar.allowedTypes.join(', ')}` 
      });
    }

    let effectiveUserId = currentUser.id;
    
    if (targetUserId && targetUserId !== currentUser.id) {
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

    const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
    const fileBuffer = Buffer.from(base64Data, 'base64');

    if (fileBuffer.length > UPLOAD_TYPES.avatar.maxSize) {
      return res.status(400).json({ 
        error: `File too large. Maximum: ${UPLOAD_TYPES.avatar.maxSize / (1024 * 1024)}MB` 
      });
    }

    const user = await db.user.findUnique({
      where: { id: effectiveUserId },
      select: { image: true },
    });

    const result = await uploadFile(fileBuffer, effectiveUserId, 'avatar', filename, contentType);

    await db.user.update({
      where: { id: effectiveUserId },
      data: { image: result.url },
    });

    if (user?.image?.startsWith(R2_PUBLIC_URL)) {
      try {
        await deleteFileByUrl(user.image);
      } catch (err) {
        console.error('Failed to delete old avatar:', err);
        // old file cleanup is best-effort
      }
    }

    return res.status(200).json({
      success: true,
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return res.status(500).json({ error: error.message || 'Upload failed' });
  }
}
