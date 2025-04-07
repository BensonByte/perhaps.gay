export function isValidDataUrl(str) {
  if (!str) return false;
  
  const dataUrlPattern = /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i;
  if (!dataUrlPattern.test(str)) return false;

  const base64Data = str.split(',')[1];
  if (!base64Data) return false;

  try {
    // Check if it's valid base64
    window.atob(base64Data);
    return true;
  } catch (e) {
    return false;
  }
} 