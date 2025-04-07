import { useEffect, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';
import Link from 'next/link';

export default function MaintenanceBanner() {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Convert times to UTC for comparison
    const startTime = new Date('2025-04-07T02:39:00-05:00'); // 2:39 AM CST
    const endTime = new Date('2025-04-07T07:30:00-05:00'); // 7:30 AM CST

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
    <div className="bg-green-50 border-b border-green-200">
      <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-x-3">
          <CheckCircle
            className="h-5 w-5 text-green-400"
            aria-hidden="true"
          />
          <p className="text-sm text-green-800">
            Database migration completed successfully. All systems are operating normally. If you have any issues, please{' '}
            <Link
              href="/support"
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              contact us
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
