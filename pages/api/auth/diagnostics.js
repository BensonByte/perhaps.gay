import { getToken } from "next-auth/jwt";

export default async function handler(req, res) {
  // Get the auth token
  const token = await getToken({ 
    req,
    secret: process.env.NEXTAUTH_SECRET
  });
  
  // Gather environment information
  const environmentInfo = {
    NODE_ENV: process.env.NODE_ENV,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    TRUSTED_HOSTS: process.env.NEXT_PUBLIC_TRUSTED_HOSTS,
    VERCEL_URL: process.env.VERCEL_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    host: req.headers.host,
    referer: req.headers.referer,
    userAgent: req.headers['user-agent'],
  };
  
  // Request cookies (safely redacted)
  const cookies = {};
  Object.keys(req.cookies || {}).forEach(key => {
    cookies[key] = key.includes('token') || key.includes('session') 
      ? `${req.cookies[key].substring(0, 10)}...`  // Redact sensitive values
      : req.cookies[key];
  });
  
  // Headers that might affect auth (safely redacted)
  const relevantHeaders = {};
  ['host', 'origin', 'referer', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto'].forEach(header => {
    if (req.headers[header]) {
      relevantHeaders[header] = req.headers[header];
    }
  });
  
  // Build the response
  const diagnosticData = {
    authenticated: !!token,
    timestamp: new Date().toISOString(),
    environment: environmentInfo,
    cookies,
    relevantHeaders,
    tokenInfo: token ? {
      sub: token.sub,
      email: token.email,
      name: token.name,
      iat: token.iat,
      exp: token.exp,
      // Add other non-sensitive token info
    } : null
  };
  
  return res.status(200).json(diagnosticData);
} 