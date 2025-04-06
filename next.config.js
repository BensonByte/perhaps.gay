/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'lh3.googleusercontent.com', // Google profile pictures
      'avatars.githubusercontent.com', // GitHub profile pictures
      's.gravatar.com', // Gravatar images
      'www.google.com', // Google favicons
      't0.gstatic.com', // Google static assets
      't1.gstatic.com',
      't2.gstatic.com',
      't3.gstatic.com',
      'i.imgur.com',
      'imgur.com',
    ],
  },
};

module.exports = nextConfig;
