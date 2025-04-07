import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';
import Link from 'next/link';

export default function MaintenanceBanner() {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Convert times to UTC for comparison
    const startTime = new Date('2025-04-07T00:30:00-05:00'); // 12:30 AM CST
    const endTime = new Date('2025-04-07T01:30:00-05:00'); // 1:00 AM CST

    const checkTime = () => {
      const now = new Date();
      const isInMaintenanceWindow = now >= startTime && now <= endTime;

      // Only track when the banner becomes visible
      if (isInMaintenanceWindow && !shouldShow) {
        trackEvent('maintenance_banner_shown', {
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          currentTime: now.toISOString(),
        });
      }

      setShouldShow(isInMaintenanceWindow);
    };

    // Check immediately
    checkTime();

    // Check every minute
    const interval = setInterval(checkTime, 60000);

    return () => clearInterval(interval);
  }, [shouldShow]);

  if (!shouldShow) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200">
      <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-x-3">
          <AlertTriangle
            className="h-5 w-5 text-amber-400"
            aria-hidden="true"
          />
          <p className="text-sm text-amber-800">
            We are currently experiencing unusually high traffic. Pages may take
            longer to load than normal.{' '}
            <Link
              href="https://x.com/VibezLinks"
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Check our status page for updates
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
