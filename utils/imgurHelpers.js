// Function to extract imgur URLs from text
export const extractImgurUrls = (text) => {
  if (!text) return [];

  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.match(imgurRegex) || [];
};

// Function to convert imgur URLs to direct image URLs if needed
export const getImgurImageUrl = (url) => {
  if (!url) return '';

  // If it's already a direct image URL, return it
  if (url.match(/\.(jpg|jpeg|png|gif)$/i)) {
    return url;
  }

  // Convert imgur.com URLs to i.imgur.com direct URLs
  const id = url.split('/').pop();
  return `https://i.imgur.com/${id}.jpg`;
};

// Function to remove imgur URLs from text
export const removeImgurUrls = (text) => {
  if (!text) return '';

  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.replace(imgurRegex, '').trim();
};
