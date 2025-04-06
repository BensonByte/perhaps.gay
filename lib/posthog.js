import posthog from 'posthog-js';

// Wrapper for PostHog event tracking
export const trackEvent = (eventName, properties = {}) => {
  try {
    posthog.capture(eventName, properties);
  } catch (error) {
    console.error('PostHog tracking error:', error);
  }
};

// Wrapper for PostHog feature flags
export const isFeatureEnabled = (flagName, defaultValue = false) => {
  try {
    return posthog.isFeatureEnabled(flagName) ?? defaultValue;
  } catch (error) {
    console.error('PostHog feature flag error:', error);
    return defaultValue;
  }
};

// Wrapper for PostHog user properties
export const setUserProperties = (properties) => {
  try {
    posthog.people.set(properties);
  } catch (error) {
    console.error('PostHog user properties error:', error);
  }
};

// Wrapper for PostHog reset (useful for logout)
export const resetPostHog = () => {
  try {
    posthog.reset();
  } catch (error) {
    console.error('PostHog reset error:', error);
  }
};
