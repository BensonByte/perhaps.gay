/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C1T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 15:22:16 C6T
 */
/**
 * Process and optionally compress an image
 * GIFs are passed through unchanged to preserve animation
 * Other images are resized and compressed as JPEG
 */
export async function processImage(dataUrl) {
  // Check if it's a GIF - preserve GIFs as-is to keep animation
  if (dataUrl.startsWith('data:image/gif')) {
    return dataUrl;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      // Calculate new dimensions while maintaining aspect ratio
      let width = img.width;
      let height = img.height;
      const maxDimension = 400; // Reduced from 800 to 400

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      // Create canvas and draw resized image
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Check original format and try to preserve PNG transparency
      const isPng = dataUrl.startsWith('data:image/png');
      const isWebp = dataUrl.startsWith('data:image/webp');
      
      let outputFormat = 'image/jpeg';
      let quality = 0.6;
      
      if (isPng) {
        outputFormat = 'image/png';
        quality = undefined; // PNG doesn't use quality parameter
      } else if (isWebp) {
        outputFormat = 'image/webp';
        quality = 0.7;
      }

      // Convert with appropriate format
      const compressedDataUrl = canvas.toDataURL(outputFormat, quality);
      resolve(compressedDataUrl);
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = dataUrl;
  });
} 