// simplified RFC 5322
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HANDLE_REGEX = /^[a-zA-Z0-9_]+$/;

const URL_REGEX = /^https?:\/\/.+/;

export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  if (email.length > 254) return false; // RFC 5321
  return EMAIL_REGEX.test(email.trim().toLowerCase());
}

export function isValidHandle(handle) {
  if (!handle || typeof handle !== 'string') return false;
  if (handle.length < 3 || handle.length > 30) return false;
  return HANDLE_REGEX.test(handle);
}

export function isValidUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (url.length > 2048) return false; // Reasonable URL length limit
  try {
    new URL(url);
    return URL_REGEX.test(url);
  } catch {
    return false;
  }
}

export function sanitizeString(str, maxLength = 1000) {
  if (!str || typeof str !== 'string') return '';
  return str
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, ''); // Basic XSS prevention
}

export function sanitizeHtml(str, maxLength = 5000) {
  if (!str || typeof str !== 'string') return '';
  return str
    .trim()
    .slice(0, maxLength)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/javascript:/gi, '');
}

export function validateBio(bio, maxLength = 500) {
  if (bio === undefined || bio === null) return { valid: true, value: null };
  if (typeof bio !== 'string') return { valid: false, error: 'Bio must be a string' };
  const sanitized = sanitizeString(bio, maxLength);
  return { valid: true, value: sanitized };
}

export function validateName(name, maxLength = 100) {
  if (name === undefined || name === null) return { valid: true, value: null };
  if (typeof name !== 'string') return { valid: false, error: 'Name must be a string' };
  const sanitized = sanitizeString(name, maxLength);
  if (sanitized.length < 1) return { valid: false, error: 'Name cannot be empty' };
  return { valid: true, value: sanitized };
}

export function isValidId(id) {
  if (!id || typeof id !== 'string') return false;
  // accepts CUID, UUID, or Mongo ObjectId
  return /^c[a-z0-9]{24,}$/i.test(id) || 
         /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
         /^[0-9a-f]{24}$/i.test(id);
}

// in-memory rate limiter; swap to Redis in prod
const rateLimitStore = new Map();

export function checkRateLimit(key, maxRequests = 10, windowMs = 60000) {
  const now = Date.now();
  const record = rateLimitStore.get(key);
  
  if (!record) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }
  
  if (now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }
  
  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, retryAfter: record.resetTime - now };
  }
  
  record.count++;
  return { allowed: true, remaining: maxRequests - record.count };
}

setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime + 60000) {
      rateLimitStore.delete(key);
    }
  }
}, 60000);

export function validateMethod(req, allowedMethods) {
  return allowedMethods.includes(req.method);
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function isJsonRequest(req) {
  const contentType = req.headers['content-type'] || '';
  return contentType.includes('application/json');
}
