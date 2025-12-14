/**
 * @Author: BensonByte
 * @Date:   12/14/25 02:52:53 C5T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 02:53:20 C0T
 */
/**
 * Analytics utility functions for extracting user agent data
 */

/**
 * Get device type from user agent
 */
export function getDeviceType(userAgent) {
  if (!userAgent) return 'Unknown';

  const ua = userAgent.toLowerCase();

  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'Tablet';
  }

  if (
    /mobile|iphone|ipod|android|blackberry|opera mini|iemobile|wpdesktop/i.test(
      ua
    )
  ) {
    return 'Mobile';
  }

  return 'Desktop';
}

/**
 * Get browser name from user agent
 */
export function getBrowserName(userAgent) {
  if (!userAgent) return 'Unknown';

  const ua = userAgent.toLowerCase();

  if (ua.includes('firefox')) return 'Firefox';
  if (ua.includes('edg/')) return 'Edge';
  if (ua.includes('chrome') && !ua.includes('edg/')) return 'Chrome';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari';
  if (ua.includes('opera') || ua.includes('opr/')) return 'Opera';
  if (ua.includes('trident') || ua.includes('msie')) return 'IE';

  return 'Other';
}

/**
 * Get country from request headers (works with Vercel, Cloudflare, etc.)
 */
export function getCountryFromHeaders(headers) {
  // Vercel
  if (headers['x-vercel-ip-country']) {
    return getCountryName(headers['x-vercel-ip-country']);
  }

  // Cloudflare
  if (headers['cf-ipcountry']) {
    return getCountryName(headers['cf-ipcountry']);
  }

  // AWS CloudFront
  if (headers['cloudfront-viewer-country']) {
    return getCountryName(headers['cloudfront-viewer-country']);
  }

  // Generic geo header
  if (headers['x-geo-country']) {
    return getCountryName(headers['x-geo-country']);
  }

  return null;
}

/**
 * Convert country code to country name
 */
function getCountryName(code) {
  if (!code) return null;

  const countries = {
    US: 'United States',
    GB: 'United Kingdom',
    CA: 'Canada',
    AU: 'Australia',
    DE: 'Germany',
    FR: 'France',
    JP: 'Japan',
    CN: 'China',
    IN: 'India',
    BR: 'Brazil',
    MX: 'Mexico',
    ES: 'Spain',
    IT: 'Italy',
    NL: 'Netherlands',
    RU: 'Russia',
    KR: 'South Korea',
    SE: 'Sweden',
    NO: 'Norway',
    DK: 'Denmark',
    FI: 'Finland',
    PL: 'Poland',
    IE: 'Ireland',
    NZ: 'New Zealand',
    SG: 'Singapore',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    PH: 'Philippines',
    ID: 'Indonesia',
    MY: 'Malaysia',
    TH: 'Thailand',
    VN: 'Vietnam',
    AR: 'Argentina',
    CL: 'Chile',
    CO: 'Colombia',
    PE: 'Peru',
    ZA: 'South Africa',
    EG: 'Egypt',
    NG: 'Nigeria',
    KE: 'Kenya',
    AE: 'UAE',
    SA: 'Saudi Arabia',
    IL: 'Israel',
    TR: 'Turkey',
    UA: 'Ukraine',
    CZ: 'Czech Republic',
    AT: 'Austria',
    CH: 'Switzerland',
    BE: 'Belgium',
    PT: 'Portugal',
    GR: 'Greece',
    RO: 'Romania',
    HU: 'Hungary',
  };

  return countries[code.toUpperCase()] || code;
}

/**
 * Get operating system from user agent
 */
export function getOS(userAgent) {
  if (!userAgent) return 'Unknown';

  const ua = userAgent.toLowerCase();

  if (ua.includes('windows')) return 'Windows';
  if (ua.includes('mac os') || ua.includes('macos')) return 'macOS';
  if (ua.includes('linux') && !ua.includes('android')) return 'Linux';
  if (ua.includes('android')) return 'Android';
  if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS';
  if (ua.includes('chromeos')) return 'ChromeOS';

  return 'Other';
}
