/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  env: {
    NEXT_PUBLIC_GIT_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA || '',
    NEXT_PUBLIC_GIT_COMMIT_REF: process.env.VERCEL_GIT_COMMIT_REF || process.env.VERCEL_GIT_REF || '',
    NEXT_PUBLIC_GIT_COMMIT_MESSAGE: process.env.VERCEL_GIT_COMMIT_MESSAGE || '',
    NEXT_PUBLIC_BUILD_TIME: process.env.VERCEL_BUILD_COMPLETED_AT || new Date().toISOString(),
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV || '',
    NEXT_PUBLIC_VERCEL_URL: process.env.VERCEL_URL || '',
    NEXT_PUBLIC_VERCEL_DEPLOYMENT_ID: process.env.VERCEL_DEPLOYMENT_ID || '',
  },
  async rewrites() {
    return [
      { source: '/robots.txt', destination: '/api/robots' },
      { source: '/sitemap.xml', destination: '/api/sitemap' },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' }, // Google
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' }, // GitHub
      { protocol: 'https', hostname: 's.gravatar.com' }, // Gravatar
      { protocol: 'https', hostname: 'www.google.com' },
      { protocol: 'https', hostname: '*.gstatic.com' },
      { protocol: 'https', hostname: 'i.imgur.com' }, // Imgur
      { protocol: 'https', hostname: 'imgur.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }, // Unsplash
      { protocol: 'https', hostname: 'cdn.discordapp.com' }, // Discord
      { protocol: 'https', hostname: 'media.discordapp.net' }, // Discord
      { protocol: 'https', hostname: 'i.scdn.co' }, // Spotify
      { protocol: 'https', hostname: '*.scdn.co' }, // Spotify
      { protocol: 'https', hostname: 'static-cdn.jtvnw.net' }, // Twitch
      { protocol: 'https', hostname: 'i.ytimg.com' }, // YouTube
      { protocol: 'https', hostname: 'steamcdn-a.akamaihd.net' }, // Steam
      { protocol: 'https', hostname: 'cdn.cloudflare.steamstatic.com' }, // Steam
      { protocol: 'https', hostname: 'cdn.townhall.gg' }, // R2
    ],
  },
};

module.exports = nextConfig;
