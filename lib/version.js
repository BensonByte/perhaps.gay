/** App version and build info (Vercel injects at build time). */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0';

export const GIT_COMMIT_SHA = process.env.NEXT_PUBLIC_GIT_COMMIT_SHA || '';
export const GIT_COMMIT_REF = process.env.NEXT_PUBLIC_GIT_COMMIT_REF || '';
export const GIT_COMMIT_MESSAGE = process.env.NEXT_PUBLIC_GIT_COMMIT_MESSAGE || '';
export const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME || '';

/** Vercel deployment (env, URL, deployment id). */
export const VERCEL_ENV = process.env.NEXT_PUBLIC_VERCEL_ENV || '';
export const VERCEL_URL = process.env.NEXT_PUBLIC_VERCEL_URL || '';
export const VERCEL_DEPLOYMENT_ID = process.env.NEXT_PUBLIC_VERCEL_DEPLOYMENT_ID || '';

/** Short commit hash for display (first 7 chars). */
export const GIT_COMMIT_SHORT = GIT_COMMIT_SHA ? GIT_COMMIT_SHA.slice(0, 7) : '';

/** Short deployment id for display (first 8 chars). */
export const VERCEL_DEPLOYMENT_SHORT = VERCEL_DEPLOYMENT_ID ? VERCEL_DEPLOYMENT_ID.slice(0, 8) : '';

/** Human-readable build/commit line for tooltips. */
export function getBuildInfoTooltip() {
  const parts = [`Version ${APP_VERSION}`];
  if (VERCEL_ENV) parts.push(`Env ${VERCEL_ENV}`);
  if (GIT_COMMIT_SHORT) parts.push(`Commit ${GIT_COMMIT_SHORT}`);
  if (GIT_COMMIT_REF) parts.push(`Branch ${GIT_COMMIT_REF}`);
  if (VERCEL_URL) parts.push(`URL ${VERCEL_URL}`);
  if (BUILD_TIME) {
    try {
      const d = new Date(BUILD_TIME);
      parts.push(`Built ${d.toLocaleString()}`);
    } catch {
      parts.push(`Built ${BUILD_TIME}`);
    }
  }
  if (GIT_COMMIT_MESSAGE) parts.push(`"${GIT_COMMIT_MESSAGE.replace(/"/g, "'").slice(0, 60)}${GIT_COMMIT_MESSAGE.length > 60 ? '…' : ''}"`);
  return parts.join('\n');
}

/** Structured build info for custom UI (label + value). */
export function getBuildInfoLines() {
  const lines = [{ label: 'Version', value: APP_VERSION }];
  if (VERCEL_ENV) lines.push({ label: 'Environment', value: VERCEL_ENV });
  if (GIT_COMMIT_SHORT) lines.push({ label: 'Commit', value: GIT_COMMIT_SHORT });
  if (GIT_COMMIT_REF) lines.push({ label: 'Branch', value: GIT_COMMIT_REF });
  if (VERCEL_URL) lines.push({ label: 'URL', value: VERCEL_URL });
  if (VERCEL_DEPLOYMENT_SHORT) lines.push({ label: 'Deployment', value: VERCEL_DEPLOYMENT_SHORT });
  if (BUILD_TIME) {
    try {
      lines.push({ label: 'Built', value: new Date(BUILD_TIME).toLocaleString() });
    } catch {
      lines.push({ label: 'Built', value: BUILD_TIME });
    }
  }
  if (GIT_COMMIT_MESSAGE) {
    const msg = GIT_COMMIT_MESSAGE.replace(/\s+/g, ' ').slice(0, 50);
    lines.push({ label: 'Message', value: msg + (GIT_COMMIT_MESSAGE.length > 50 ? '…' : '') });
  }
  return lines;
}
