/**
 * @Author: BensonByte
 * @Date:   12/16/25 15:09:02 C7T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 15:09:30 C5T
 */
/**
 * Cloudflare R2 Storage Client
 * S3-compatible object storage for user uploads
 */
import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from '@aws-sdk/client-s3';

// R2 Configuration
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'townhall';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://cdn.townhall.gg';

// Initialize S3 client for R2
const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

/**
 * Upload types and their configurations
 */
export const UPLOAD_TYPES = {
  avatar: {
    folder: 'avatars',
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  background: {
    folder: 'backgrounds',
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  shout: {
    folder: 'shouts',
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  changelog: {
    folder: 'changelogs',
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
  blog: {
    folder: 'blog',
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  },
};

/**
 * Generate a unique filename
 */
const generateFilename = (originalName, uploadType) => {
  const ext = originalName.split('.').pop().toLowerCase();
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${uploadType}-${timestamp}-${random}.${ext}`;
};

/**
 * Get the R2 key path for a file
 * Structure: users/{userId}/{type}/{filename}
 */
const getKeyPath = (userId, uploadType, filename) => {
  const config = UPLOAD_TYPES[uploadType];
  if (!config) throw new Error(`Invalid upload type: ${uploadType}`);
  return `users/${userId}/${config.folder}/${filename}`;
};

/**
 * Upload a file to R2
 * @param {Buffer} fileBuffer - The file data
 * @param {string} userId - User ID for folder organization
 * @param {string} uploadType - Type of upload (avatar, background, shout)
 * @param {string} originalName - Original filename
 * @param {string} contentType - MIME type
 * @returns {Promise<{url: string, key: string}>}
 */
export async function uploadFile(fileBuffer, userId, uploadType, originalName, contentType) {
  const config = UPLOAD_TYPES[uploadType];
  
  if (!config) {
    throw new Error(`Invalid upload type: ${uploadType}`);
  }

  if (!config.allowedTypes.includes(contentType)) {
    throw new Error(`Invalid file type. Allowed: ${config.allowedTypes.join(', ')}`);
  }

  if (fileBuffer.length > config.maxSize) {
    throw new Error(`File too large. Maximum size: ${config.maxSize / (1024 * 1024)}MB`);
  }

  const filename = generateFilename(originalName, uploadType);
  const key = getKeyPath(userId, uploadType, filename);

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000', // 1 year cache
  });

  await r2Client.send(command);

  return {
    url: `${R2_PUBLIC_URL}/${key}`,
    key: key,
  };
}

/**
 * Delete a single file from R2
 * @param {string} key - The file key/path
 */
export async function deleteFile(key) {
  const command = new DeleteObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
  });

  await r2Client.send(command);
}

/**
 * Delete a file by its public URL
 * @param {string} url - The public CDN URL
 */
export async function deleteFileByUrl(url) {
  if (!url || !url.startsWith(R2_PUBLIC_URL)) {
    return; // Not an R2 URL, ignore
  }

  const key = url.replace(`${R2_PUBLIC_URL}/`, '');
  await deleteFile(key);
}

/**
 * Delete all files for a user (for account deletion)
 * @param {string} userId - User ID
 */
export async function deleteAllUserFiles(userId) {
  const prefix = `users/${userId}/`;
  
  // List all objects with the user prefix
  const listCommand = new ListObjectsV2Command({
    Bucket: R2_BUCKET_NAME,
    Prefix: prefix,
  });

  const listResponse = await r2Client.send(listCommand);
  
  if (!listResponse.Contents || listResponse.Contents.length === 0) {
    return { deleted: 0 };
  }

  // Delete all objects
  const deleteCommand = new DeleteObjectsCommand({
    Bucket: R2_BUCKET_NAME,
    Delete: {
      Objects: listResponse.Contents.map(obj => ({ Key: obj.Key })),
    },
  });

  const deleteResponse = await r2Client.send(deleteCommand);
  
  return {
    deleted: deleteResponse.Deleted?.length || 0,
  };
}

/**
 * Delete all files in a specific folder for a user
 * @param {string} userId - User ID
 * @param {string} uploadType - Type of upload (avatar, background, shout)
 */
export async function deleteUserFolder(userId, uploadType) {
  const config = UPLOAD_TYPES[uploadType];
  if (!config) throw new Error(`Invalid upload type: ${uploadType}`);

  const prefix = `users/${userId}/${config.folder}/`;
  
  const listCommand = new ListObjectsV2Command({
    Bucket: R2_BUCKET_NAME,
    Prefix: prefix,
  });

  const listResponse = await r2Client.send(listCommand);
  
  if (!listResponse.Contents || listResponse.Contents.length === 0) {
    return { deleted: 0 };
  }

  const deleteCommand = new DeleteObjectsCommand({
    Bucket: R2_BUCKET_NAME,
    Delete: {
      Objects: listResponse.Contents.map(obj => ({ Key: obj.Key })),
    },
  });

  const deleteResponse = await r2Client.send(deleteCommand);
  
  return {
    deleted: deleteResponse.Deleted?.length || 0,
  };
}

/**
 * Check if R2 is properly configured
 */
export function isR2Configured() {
  return !!(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);
}

export { R2_PUBLIC_URL };
