/**
 * @Author: BensonByte
 * @Date:   12/14/25 04:40:12 C8T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 04:40:34 C1T
 */
/**
 * Activity Logger
 * Utility for logging user activities across the application
 */
import { db } from '@/lib/db';

// Activity categories
export const ACTIVITY_CATEGORIES = {
  AUTH: 'auth',
  PROFILE: 'profile',
  LINKS: 'links',
  SETTINGS: 'settings',
  SECURITY: 'security',
  BILLING: 'billing',
  SOCIAL: 'social',
  ADMIN: 'admin',
};

// Activity actions
export const ACTIVITY_ACTIONS = {
  // Auth
  LOGIN: 'login',
  LOGOUT: 'logout',
  LOGIN_FAILED: 'login_failed',
  PASSWORD_RESET_REQUEST: 'password_reset_request',
  PASSWORD_CHANGED: 'password_changed',
  EMAIL_VERIFIED: 'email_verified',

  // Profile
  PROFILE_UPDATED: 'profile_updated',
  AVATAR_CHANGED: 'avatar_changed',
  AVATAR_REMOVED: 'avatar_removed',
  HANDLE_CHANGED: 'handle_changed',
  BIO_UPDATED: 'bio_updated',
  PRONOUNS_UPDATED: 'pronouns_updated',

  // Links
  LINK_CREATED: 'link_created',
  LINK_UPDATED: 'link_updated',
  LINK_DELETED: 'link_deleted',
  LINK_ARCHIVED: 'link_archived',
  LINK_UNARCHIVED: 'link_unarchived',
  LINKS_REORDERED: 'links_reordered',

  // Settings/Customization
  THEME_CHANGED: 'theme_changed',
  CUSTOM_THEME_CREATED: 'custom_theme_created',
  BUTTON_STYLE_CHANGED: 'button_style_changed',
  FONT_CHANGED: 'font_changed',
  BACKGROUND_IMAGE_SET: 'background_image_set',
  BACKGROUND_IMAGE_REMOVED: 'background_image_removed',
  MUSIC_URL_SET: 'music_url_set',
  MUSIC_URL_REMOVED: 'music_url_removed',
  PROFILE_SHAPE_CHANGED: 'profile_shape_changed',
  BUSINESS_MODE_ENABLED: 'business_mode_enabled',
  BUSINESS_MODE_DISABLED: 'business_mode_disabled',
  ADULT_CONTENT_ENABLED: 'adult_content_enabled',
  ADULT_CONTENT_DISABLED: 'adult_content_disabled',

  // Security
  DATA_EXPORT_REQUESTED: 'data_export_requested',
  ACCOUNT_DELETED: 'account_deleted',
  EMAIL_CHANGED: 'email_changed',
  CONTACT_INFO_UPDATED: 'contact_info_updated',

  // Billing
  PRO_UPGRADED: 'pro_upgraded',
  PRO_DOWNGRADED: 'pro_downgraded',
  PRO_BADGE_SHOWN: 'pro_badge_shown',
  PRO_BADGE_HIDDEN: 'pro_badge_hidden',
  GIFT_CODE_REDEEMED: 'gift_code_redeemed',

  // Social
  SHOUT_CREATED: 'shout_created',
  SHOUT_DELETED: 'shout_deleted',
  COMMENT_POSTED: 'comment_posted',

  // Badges
  BADGE_ENABLED: 'badge_enabled',
  BADGE_DISABLED: 'badge_disabled',
};

// Human-readable descriptions for each action
const ACTION_DESCRIPTIONS = {
  // Auth
  [ACTIVITY_ACTIONS.LOGIN]: 'Signed in to account',
  [ACTIVITY_ACTIONS.LOGOUT]: 'Signed out of account',
  [ACTIVITY_ACTIONS.LOGIN_FAILED]: 'Failed login attempt',
  [ACTIVITY_ACTIONS.PASSWORD_RESET_REQUEST]: 'Requested password reset',
  [ACTIVITY_ACTIONS.PASSWORD_CHANGED]: 'Changed password',
  [ACTIVITY_ACTIONS.EMAIL_VERIFIED]: 'Verified email address',

  // Profile
  [ACTIVITY_ACTIONS.PROFILE_UPDATED]: 'Updated profile information',
  [ACTIVITY_ACTIONS.AVATAR_CHANGED]: 'Changed profile picture',
  [ACTIVITY_ACTIONS.AVATAR_REMOVED]: 'Removed profile picture',
  [ACTIVITY_ACTIONS.HANDLE_CHANGED]: 'Changed username',
  [ACTIVITY_ACTIONS.BIO_UPDATED]: 'Updated bio',
  [ACTIVITY_ACTIONS.PRONOUNS_UPDATED]: 'Updated pronouns',

  // Links
  [ACTIVITY_ACTIONS.LINK_CREATED]: 'Added a new link',
  [ACTIVITY_ACTIONS.LINK_UPDATED]: 'Updated a link',
  [ACTIVITY_ACTIONS.LINK_DELETED]: 'Deleted a link',
  [ACTIVITY_ACTIONS.LINK_ARCHIVED]: 'Archived a link',
  [ACTIVITY_ACTIONS.LINK_UNARCHIVED]: 'Unarchived a link',
  [ACTIVITY_ACTIONS.LINKS_REORDERED]: 'Reordered links',

  // Settings
  [ACTIVITY_ACTIONS.THEME_CHANGED]: 'Changed theme',
  [ACTIVITY_ACTIONS.CUSTOM_THEME_CREATED]: 'Created custom theme',
  [ACTIVITY_ACTIONS.BUTTON_STYLE_CHANGED]: 'Changed button style',
  [ACTIVITY_ACTIONS.FONT_CHANGED]: 'Changed font',
  [ACTIVITY_ACTIONS.BACKGROUND_IMAGE_SET]: 'Set background image',
  [ACTIVITY_ACTIONS.BACKGROUND_IMAGE_REMOVED]: 'Removed background image',
  [ACTIVITY_ACTIONS.MUSIC_URL_SET]: 'Set background music',
  [ACTIVITY_ACTIONS.MUSIC_URL_REMOVED]: 'Removed background music',
  [ACTIVITY_ACTIONS.PROFILE_SHAPE_CHANGED]: 'Changed profile picture shape',
  [ACTIVITY_ACTIONS.BUSINESS_MODE_ENABLED]: 'Enabled business profile',
  [ACTIVITY_ACTIONS.BUSINESS_MODE_DISABLED]: 'Disabled business profile',
  [ACTIVITY_ACTIONS.ADULT_CONTENT_ENABLED]: 'Enabled age restriction',
  [ACTIVITY_ACTIONS.ADULT_CONTENT_DISABLED]: 'Disabled age restriction',

  // Security
  [ACTIVITY_ACTIONS.DATA_EXPORT_REQUESTED]: 'Requested data export',
  [ACTIVITY_ACTIONS.ACCOUNT_DELETED]: 'Deleted account',
  [ACTIVITY_ACTIONS.EMAIL_CHANGED]: 'Changed email address',
  [ACTIVITY_ACTIONS.CONTACT_INFO_UPDATED]: 'Updated contact information',

  // Billing
  [ACTIVITY_ACTIONS.PRO_UPGRADED]: 'Upgraded to PRO',
  [ACTIVITY_ACTIONS.PRO_DOWNGRADED]: 'Downgraded from PRO',
  [ACTIVITY_ACTIONS.PRO_BADGE_SHOWN]: 'Enabled PRO badge visibility',
  [ACTIVITY_ACTIONS.PRO_BADGE_HIDDEN]: 'Disabled PRO badge visibility',
  [ACTIVITY_ACTIONS.GIFT_CODE_REDEEMED]: 'Redeemed gift code',

  // Social
  [ACTIVITY_ACTIONS.SHOUT_CREATED]: 'Posted a shout',
  [ACTIVITY_ACTIONS.SHOUT_DELETED]: 'Deleted a shout',
  [ACTIVITY_ACTIONS.COMMENT_POSTED]: 'Posted a comment',

  // Badges
  [ACTIVITY_ACTIONS.BADGE_ENABLED]: 'Enabled badge',
  [ACTIVITY_ACTIONS.BADGE_DISABLED]: 'Disabled badge',
};

/**
 * Parse user agent string to extract device and browser info
 */
function parseUserAgent(userAgent) {
  if (!userAgent) return { device: null, browser: null };

  let device = 'desktop';
  let browser = 'unknown';

  // Detect device
  if (/mobile/i.test(userAgent)) {
    device = 'mobile';
  } else if (/tablet|ipad/i.test(userAgent)) {
    device = 'tablet';
  }

  // Detect browser
  if (/chrome/i.test(userAgent) && !/edge|edg/i.test(userAgent)) {
    browser = 'Chrome';
  } else if (/firefox/i.test(userAgent)) {
    browser = 'Firefox';
  } else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) {
    browser = 'Safari';
  } else if (/edge|edg/i.test(userAgent)) {
    browser = 'Edge';
  } else if (/opera|opr/i.test(userAgent)) {
    browser = 'Opera';
  }

  return { device, browser };
}

/**
 * Get client IP from request
 */
function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  const ip = forwarded
    ? forwarded.split(',')[0].trim()
    : req?.socket?.remoteAddress || req?.connection?.remoteAddress;
  return ip || null;
}

/**
 * Log an activity
 * @param {string} userId - User ID
 * @param {string} action - Activity action (from ACTIVITY_ACTIONS)
 * @param {string} category - Activity category (from ACTIVITY_CATEGORIES)
 * @param {object} options - Additional options
 * @param {string} options.description - Custom description (optional, uses default if not provided)
 * @param {object} options.metadata - Additional metadata to store as JSON
 * @param {object} options.req - Request object for extracting IP, user agent, etc.
 */
export async function logActivity(userId, action, category, options = {}) {
  try {
    const { description, metadata, req } = options;

    const userAgent = req?.headers?.['user-agent'] || null;
    const { device, browser } = parseUserAgent(userAgent);
    const ipAddress = getClientIp(req);

    // Get country from headers if available (set by CDN/proxy)
    const country =
      req?.headers?.['cf-ipcountry'] ||
      req?.headers?.['x-vercel-ip-country'] ||
      null;

    await db.activityLog.create({
      data: {
        userId,
        action,
        category,
        description: description || ACTION_DESCRIPTIONS[action] || action,
        metadata: metadata ? JSON.stringify(metadata) : null,
        ipAddress,
        userAgent: userAgent?.substring(0, 500), // Limit length
        device,
        browser,
        country,
      },
    });
  } catch (error) {
    // Don't throw - activity logging should not break the main flow
    console.error('Failed to log activity:', error);
  }
}

/**
 * Get activity logs for a user
 * @param {string} userId - User ID
 * @param {object} options - Query options
 * @param {number} options.limit - Number of records to fetch
 * @param {number} options.offset - Offset for pagination
 * @param {string} options.category - Filter by category
 * @param {Date} options.startDate - Filter by start date
 * @param {Date} options.endDate - Filter by end date
 */
export async function getActivityLogs(userId, options = {}) {
  const { limit = 50, offset = 0, category, startDate, endDate } = options;

  const where = {
    userId,
    ...(category && { category }),
    ...(startDate || endDate
      ? {
          createdAt: {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
          },
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    db.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    db.activityLog.count({ where }),
  ]);

  return { logs, total };
}

/**
 * Get activity summary/stats for a user
 * @param {string} userId - User ID
 */
export async function getActivitySummary(userId) {
  const [totalLogs, recentLogins, categoryBreakdown] = await Promise.all([
    db.activityLog.count({ where: { userId } }),
    db.activityLog.findMany({
      where: { userId, action: ACTIVITY_ACTIONS.LOGIN },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    db.activityLog.groupBy({
      by: ['category'],
      where: { userId },
      _count: { category: true },
    }),
  ]);

  return {
    totalLogs,
    recentLogins,
    categoryBreakdown: categoryBreakdown.reduce((acc, item) => {
      acc[item.category] = item._count.category;
      return acc;
    }, {}),
  };
}

/**
 * Delete old activity logs (for cleanup)
 * @param {number} daysToKeep - Number of days of logs to keep
 */
export async function cleanupOldLogs(daysToKeep = 90) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

  const result = await db.activityLog.deleteMany({
    where: {
      createdAt: { lt: cutoffDate },
    },
  });

  return result.count;
}

export default {
  logActivity,
  getActivityLogs,
  getActivitySummary,
  cleanupOldLogs,
  ACTIVITY_CATEGORIES,
  ACTIVITY_ACTIONS,
};
