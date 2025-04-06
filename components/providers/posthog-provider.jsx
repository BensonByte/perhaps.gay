import { useEffect } from 'react';
import posthog from 'posthog-js';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';

export default function PostHogProvider({ children }) {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    // Initialize PostHog
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      api_host:
        process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      // Enable debug mode in development
      loaded: (posthog) => {
        if (process.env.NODE_ENV === 'development') posthog.debug();
      },
      capture_pageview: false, // Disable automatic pageview capture, we'll handle this manually
    });

    // Identify user when session changes
    if (session?.user) {
      posthog.identify(session.user.id, {
        email: session.user.email,
        name: session.user.name,
      });
    }

    // Track page views
    const handleRouteChange = () => {
      posthog.capture('$pageview');
    };

    // Add router events listener
    router.events.on('routeChangeComplete', handleRouteChange);

    return () => {
      // Remove router events listener
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events, session]);

  return children;
}
