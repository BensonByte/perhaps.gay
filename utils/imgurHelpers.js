// Regex patterns for supported image hosts
const IMGUR_REGEX = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
const R2_CDN_REGEX = /(https?:\/\/cdn\.townhall\.gg\/[^\s]+)/g;

// Combined pattern for all supported image URLs
const ALL_IMAGE_URLS_REGEX = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?|https?:\/\/cdn\.townhall\.gg\/[^\s]+)/g;

// Function to extract image URLs from text (supports imgur and R2 CDN)
export const extractImgurUrls = (text) => {
  if (!text) return [];
  return text.match(ALL_IMAGE_URLS_REGEX) || [];
};

// Alias for clearer naming
export const extractImageUrls = extractImgurUrls;

// Function to convert URLs to direct image URLs if needed
export const getImgurImageUrl = (url) => {
  if (!url) return '';

  // R2 CDN URLs are already direct - return as-is
  if (url.includes('cdn.townhall.gg')) {
    return url;
  }

  // If it's already a direct image URL with extension, return it
  if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
    return url;
  }

  // Convert imgur.com URLs to i.imgur.com direct URLs
  const id = url.split('/').pop();
  return `https://i.imgur.com/${id}.jpg`;
};

// Alias for clearer naming
export const getImageUrl = getImgurImageUrl;

// Function to remove image URLs from text
export const removeImgurUrls = (text) => {
  if (!text) return '';
  return text.replace(ALL_IMAGE_URLS_REGEX, '').trim();
};

// Alias for clearer naming
export const removeImageUrls = removeImgurUrls;
