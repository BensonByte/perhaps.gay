/**
 * @Author: BensonByte
 * @Date:   12/16/25 15:10:08 C8T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 15:10:14 C7T
 */
/**
 * Delete Upload API
 * DELETE /api/upload/delete
 * 
 * Delete a specific file or all user files
 */
import { deleteFileByUrl, deleteAllUserFiles, deleteUserFolder, isR2Configured } from '@/lib/r2';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if R2 is configured
    if (!isR2Configured()) {
      return res.status(503).json({ error: 'File storage is not configured' });
    }

    const { currentUser } = await serverAuth(req, res);
    const { url, folder, deleteAll } = req.body;

    // Delete all user files (for account deletion)
    if (deleteAll === true) {
      const result = await deleteAllUserFiles(currentUser.id);
      return res.status(200).json({
        success: true,
        message: `Deleted ${result.deleted} files`,
        deleted: result.deleted,
      });
    }

    // Delete a specific folder (avatars, backgrounds, shouts)
    if (folder) {
      const validFolders = ['avatar', 'background', 'shout'];
      if (!validFolders.includes(folder)) {
        return res.status(400).json({ error: 'Invalid folder type' });
      }
      
      const result = await deleteUserFolder(currentUser.id, folder);
      return res.status(200).json({
        success: true,
        message: `Deleted ${result.deleted} files from ${folder}`,
        deleted: result.deleted,
      });
    }

    // Delete a specific file by URL
    if (url) {
      // Verify the URL belongs to this user (contains their user ID)
      if (!url.includes(`/users/${currentUser.id}/`)) {
        return res.status(403).json({ error: 'Not authorized to delete this file' });
      }

      await deleteFileByUrl(url);
      return res.status(200).json({
        success: true,
        message: 'File deleted',
      });
    }

    return res.status(400).json({ error: 'Must provide url, folder, or deleteAll' });
  } catch (error) {
    console.error('Delete error:', error);
    return res.status(500).json({ error: error.message || 'Delete failed' });
  }
}
