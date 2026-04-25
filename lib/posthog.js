import posthog from 'posthog-js';

export const trackEvent = (eventName, properties = {}) => {
  try {
    posthog.capture(eventName, properties);
  } catch (error) {
    console.error('PostHog tracking error:', error);
  }
};

export const isFeatureEnabled = (flagName, defaultValue = false) => {
  try {
    return posthog.isFeatureEnabled(flagName) ?? defaultValue;
  } catch (error) {
    console.error('PostHog feature flag error:', error);
    return defaultValue;
  }
};

export const setUserProperties = (properties) => {
  try {
    posthog.people.set(properties);
  } catch (error) {
    console.error('PostHog user properties error:', error);
  }
};

export const resetPostHog = () => {
  try {
    posthog.reset();
  } catch (error) {
    console.error('PostHog reset error:', error);
  }
};
