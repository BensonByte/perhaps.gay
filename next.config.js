/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/15/25 18:29:17 C0T
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Profile pictures
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' }, // Google
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' }, // GitHub
      { protocol: 'https', hostname: 's.gravatar.com' }, // Gravatar
      // Google assets
      { protocol: 'https', hostname: 'www.google.com' },
      { protocol: 'https', hostname: '*.gstatic.com' },
      // Image hosts
      { protocol: 'https', hostname: 'i.imgur.com' },
      { protocol: 'https', hostname: 'imgur.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }, // Unsplash
      // Discord
      { protocol: 'https', hostname: 'cdn.discordapp.com' }, // Avatars & app assets
      { protocol: 'https', hostname: 'media.discordapp.net' }, // External/proxied images
      // Spotify
      { protocol: 'https', hostname: 'i.scdn.co' }, // Album art
      { protocol: 'https', hostname: '*.scdn.co' }, // Other Spotify CDN
      // Streaming platforms (for Discord streaming activity)
      { protocol: 'https', hostname: 'static-cdn.jtvnw.net' }, // Twitch
      { protocol: 'https', hostname: 'i.ytimg.com' }, // YouTube thumbnails
      // Game platforms
      { protocol: 'https', hostname: 'steamcdn-a.akamaihd.net' }, // Steam
      { protocol: 'https', hostname: 'cdn.cloudflare.steamstatic.com' }, // Steam CDN
      // User uploads (Cloudflare R2)
      { protocol: 'https', hostname: 'cdn.townhall.gg' },
    ],
  },
};

module.exports = nextConfig;
