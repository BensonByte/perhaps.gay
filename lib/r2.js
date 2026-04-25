import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from '@aws-sdk/client-s3';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'townhall';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://cdn.townhall.gg';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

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
  export: {
    folder: 'exports',
    maxSize: 50 * 1024 * 1024, // 50MB
    allowedTypes: ['application/json'],
  },
};

const generateFilename = (originalName, uploadType) => {
  const ext = originalName.split('.').pop().toLowerCase();
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${uploadType}-${timestamp}-${random}.${ext}`;
};

// path: users/{userId}/{type}/{filename}
const getKeyPath = (userId, uploadType, filename) => {
  const config = UPLOAD_TYPES[uploadType];
  if (!config) throw new Error(`Invalid upload type: ${uploadType}`);
  return `users/${userId}/${config.folder}/${filename}`;
};

// upload a file buffer to R2, returns { url, key }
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

// Upload arbitrary data to R2 (for non-image files like data exports since we are doing 30d keep so they can only get one per 30d window?)
export async function uploadRawFile(buffer, key, contentType, cacheControl) {
  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: cacheControl || 'private, max-age=2592000', // 30 days
  });

  await r2Client.send(command);

  return {
    url: `${R2_PUBLIC_URL}/${key}`,
    key,
  };
}

// Find the most recent data export for a user (if it exists and is < 30 days old)
export async function getLatestExport(userId) {
  const prefix = `users/${userId}/exports/`;

  const listCommand = new ListObjectsV2Command({
    Bucket: R2_BUCKET_NAME,
    Prefix: prefix,
  });

  const response = await r2Client.send(listCommand);
  if (!response.Contents || response.Contents.length === 0) return null;

  // Sort by last modified descending to get newest first
  const sorted = response.Contents.sort((a, b) => b.LastModified - a.LastModified);
  const latest = sorted[0];

  // Parse timestamp from the key: exports/export-{timestamp}.json
  const match = latest.Key.match(/export-(\d+)\.json$/);
  if (!match) return null;

  const exportTimestamp = parseInt(match[1], 10);
  const ageMs = Date.now() - exportTimestamp;
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  if (ageMs > thirtyDaysMs) return null;

  return {
    url: `${R2_PUBLIC_URL}/${latest.Key}`,
    key: latest.Key,
    timestamp: exportTimestamp,
    ageMs,
  };
}

export async function deleteFile(key) {
  const command = new DeleteObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
  });

  await r2Client.send(command);
}

export async function deleteFileByUrl(url) {
  if (!url || !url.startsWith(R2_PUBLIC_URL)) {
    return; // Not an R2 URL, ignore
  }

  const key = url.replace(`${R2_PUBLIC_URL}/`, '');
  await deleteFile(key);
}

export async function deleteAllUserFiles(userId) {
  const prefix = `users/${userId}/`;
  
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

export function isR2Configured() {
  return !!(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);
}

export { R2_PUBLIC_URL };
