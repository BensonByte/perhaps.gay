import ccTLDs from './constants/ccltds';
import { SECOND_LEVEL_DOMAINS, SPECIAL_APEX_DOMAINS } from './constants/index';
import ms from 'ms';

export const getApexDomain = (url) => {
  let domain;
  try {
    domain = new URL(url).hostname;
  } catch (e) {
    return '';
  }

  // Remove www. if present
  domain = domain.replace(/^www\./, '');

  // special apex domains (e.g. youtu.be)
  if (SPECIAL_APEX_DOMAINS[domain]) return SPECIAL_APEX_DOMAINS[domain];

  const parts = domain.split('.');

  // If we have less than 2 parts, return the domain as is
  if (parts.length < 2) return domain;

  // For domains with more than 2 parts
  if (parts.length > 2) {
    // Check for second-level TLDs only if we have the necessary data
    if (SECOND_LEVEL_DOMAINS && ccTLDs) {
      if (
        SECOND_LEVEL_DOMAINS.has(parts[parts.length - 2]) &&
        ccTLDs.has(parts[parts.length - 1])
      ) {
        return parts.slice(-3).join('.');
      }
    }
    // otherwise, it's a subdomain, so we return the last 2 parts
    return parts.slice(-2).join('.');
  }

  // if it's a normal domain (e.g. dub.sh), we return the domain
  return domain;
};

// Verify the URL entered by user
export const validDomainRegex = new RegExp(
  /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
);

// Get time link was added
export const timeAgo = (timestamp) => {
  if (!timestamp) return 'Just now';
  const diff = Date.now() - new Date(timestamp).getTime();
  if (diff < 60000) {
    // less than 1 second
    return 'Just now';
  } else if (diff > 82800000) {
    // more than 23 hours – similar to how Twitter displays timestamps
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year:
        new Date(timestamp).getFullYear() !== new Date().getFullYear()
          ? 'numeric'
          : undefined,
    });
  }
  return ms(diff);
};

export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

// courtesy of chatgpt
export const getInitials = (name) => {
  const words = name.split(' ');
  const initials = words.map((word) => word.charAt(0).toUpperCase());
  return initials.join('');
};

export const signalIframe = () => {
  const iframe = document.getElementById('preview');
  if (iframe) {
    iframe.contentWindow.postMessage('', '*');
  }
};

export const removeHashFromHexColor = (hexColor) => {
  // Use a regular expression to match the # symbol at the beginning
  return hexColor.replace(/^#/, '');
};

export const getCurrentBaseURL = () => {
  if (typeof window !== 'undefined') {
    const baseURL = window.location.origin;
    return baseURL;
  }
};

export const getSocialMediaName = (url) => {
  if (!url) return { name: 'link', icon: '🔗' };

  const hostname = new URL(url).hostname.toLowerCase();

  const socialPlatforms = {
    'twitter.com': { name: 'Twitter', icon: '𝕏' },
    'x.com': { name: 'Twitter', icon: '𝕏' },
    'instagram.com': { name: 'Instagram', icon: '📸' },
    'facebook.com': { name: 'Facebook', icon: '👥' },
    'linkedin.com': { name: 'LinkedIn', icon: '💼' },
    'github.com': { name: 'GitHub', icon: '💻' },
    'youtube.com': { name: 'YouTube', icon: '📺' },
    'twitch.tv': { name: 'Twitch', icon: '🎮' },
    'discord.com': { name: 'Discord', icon: '💬' },
    'discord.gg': { name: 'Discord', icon: '💬' },
    'telegram.me': { name: 'Telegram', icon: '📱' },
    't.me': { name: 'Telegram', icon: '📱' },
    'tiktok.com': { name: 'TikTok', icon: '🎵' },
    'medium.com': { name: 'Medium', icon: '📝' },
    'dev.to': { name: 'Dev.to', icon: '👩‍💻' },
    'dribbble.com': { name: 'Dribbble', icon: '🎨' },
    'behance.net': { name: 'Behance', icon: '🎭' },
    'www.behance.net': { name: 'Behance', icon: '🎭' },
    'pinterest.com': { name: 'Pinterest', icon: '📌' },
    'reddit.com': { name: 'Reddit', icon: '👽' },
    'snapchat.com': { name: 'Snapchat', icon: '👻' },
    'spotify.com': { name: 'Spotify', icon: '🎵' },
    'threads.net': { name: 'Threads', icon: '🧵' },
  };

  // Check if the hostname matches any social platform
  for (const [domain, platform] of Object.entries(socialPlatforms)) {
    if (hostname.includes(domain)) {
      return platform;
    }
  }

  // Default return for unknown platforms
  return { name: 'link', icon: '🔗' };
};

// List of known adult content domains
const ADULT_CONTENT_DOMAINS = ['onlyfans.com', 'pornhub.com', 'xnxx.com'];

export const isAdultContentUrl = (url) => {
  try {
    const domain = new URL(url).hostname.toLowerCase();
    return ADULT_CONTENT_DOMAINS.some((adultDomain) =>
      domain.includes(adultDomain)
    );
  } catch (error) {
    return false;
  }
};
