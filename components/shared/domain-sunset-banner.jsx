import { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

const SUNSET_DOMAINS = ['localhost', 'linkhub.lol', 'librelinks.bio'];
const SUNSET_DATE = 'April 4, 2026';
const PRIMARY_DOMAIN = 'vibez.lol';

export default function DomainSunsetBanner() {
  const [visible, setVisible] = useState(false);
  const [currentDomain, setCurrentDomain] = useState('');
  const [daysLeft, setDaysLeft] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hostname = window.location.hostname;
    const isSunsetDomain = SUNSET_DOMAINS.some(d => hostname === d || hostname.endsWith('.' + d));

    if (!isSunsetDomain) return;

    const now = new Date();
    const sunset = new Date('2026-04-04');
    if (now > sunset) return;

    const days = Math.ceil((sunset - now) / (1000 * 60 * 60 * 24));
    setDaysLeft(days);
    setCurrentDomain(hostname === 'localhost' ? 'localhost:3000' : hostname);
    setVisible(true);
  }, []);

  if (!visible) return null;

  const isUrgent = daysLeft !== null && daysLeft <= 14;

  return (
    <div
      className="relative z-[9999]"
      style={{ position: 'sticky', top: 0 }}
    >
      <div className={`${isUrgent ? 'bg-red-600' : 'bg-amber-500'} text-white`}>
        <div className="max-w-screen-xl mx-auto px-4 py-3">
          <div className="flex items-center justify-center gap-2 text-center">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <p className="text-sm font-semibold">
              {currentDomain} is shutting down {SUNSET_DATE}.
              {daysLeft !== null && (
                <span className={`${isUrgent ? 'text-red-100' : 'text-amber-100'} font-normal`}>
                  {' '}({daysLeft} day{daysLeft === 1 ? '' : 's'} remaining)
                </span>
              )}
              {' '}—{' '}
              <a
                href={`https://${PRIMARY_DOMAIN}/admin/settings`}
                className="underline underline-offset-2 hover:no-underline"
              >
                Switch to {PRIMARY_DOMAIN} now
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
