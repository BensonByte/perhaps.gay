import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { CheckCircle, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';
import Link from 'next/link';
import axios from 'axios';

/** Routes where we do not show the maintenance banner (e.g. public profiles). */
const HIDE_BANNER_PATHS = ['/[handle]'];

export default function MaintenanceBanner() {
  const router = useRouter();
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  const hideOnThisPage = HIDE_BANNER_PATHS.includes(router.pathname);

  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const { data } = await axios.get('/api/maintenance-banner');
        setBannerData(data);

        if (data.isActive) {
          trackEvent('maintenance_banner_shown', {
            type: data.type,
            message: data.message,
            startTime: data.startTime,
            endTime: data.endTime,
          });
        }
      } catch (error) {
        // Silently fail
      } finally {
        setLoading(false);
      }
    };

    fetchBannerData();
    const interval = setInterval(fetchBannerData, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  if (loading || !bannerData || !bannerData.isActive || dismissed || hideOnThisPage) return null;

  const typeConfig = {
    success: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      text: 'text-emerald-700',
      icon: <CheckCircle className="w-4 h-4 text-emerald-500" />,
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      text: 'text-amber-700',
      icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-100',
      text: 'text-red-700',
      icon: <XCircle className="w-4 h-4 text-red-500" />,
    },
    info: {
      bg: 'bg-gray-100',
      border: 'border-gray-200',
      text: 'text-gray-700',
      icon: <Info className="w-4 h-4 text-gray-500" />,
    },
  };

  const config = typeConfig[bannerData.type] || typeConfig.info;

  const renderMessage = (message) => {
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    if (!linkRegex.test(message)) return message;

    const parts = [];
    let lastIndex = 0;
    let match;
    linkRegex.lastIndex = 0;

    while ((match = linkRegex.exec(message)) !== null) {
      if (match.index > lastIndex) {
        parts.push(message.substring(lastIndex, match.index));
      }
      const [fullMatch, text, url] = match;
      parts.push(
        <Link
          key={match.index}
          href={url}
          className="underline underline-offset-2 hover:no-underline font-medium"
          target="_blank"
          rel="noopener noreferrer"
        >
          {text}
        </Link>
      );
      lastIndex = match.index + fullMatch.length;
    }

    if (lastIndex < message.length) {
      parts.push(message.substring(lastIndex));
    }

    return parts;
  };

  const customStyles = {};
  if (bannerData.customBgColor)
    customStyles.backgroundColor = bannerData.customBgColor;
  if (bannerData.customBorderColor)
    customStyles.borderColor = bannerData.customBorderColor;

  const textStyles = {};
  if (bannerData.customTextColor) textStyles.color = bannerData.customTextColor;
  if (bannerData.isBold) textStyles.fontWeight = '500';

  return (
    <div
      className={`${!bannerData.customBgColor ? config.bg : ''} border-b ${
        !bannerData.customBorderColor ? config.border : ''
      }`}
      style={customStyles}
    >
      <div
        className={`${
          bannerData.isFullWidth ? '' : 'max-w-screen-xl'
        } mx-auto px-4 py-2.5`}
      >
        <div className="flex items-center justify-center gap-2">
          {config.icon}
          <p
            className={`text-sm ${
              !bannerData.customTextColor ? config.text : ''
            }`}
            style={textStyles}
          >
            {renderMessage(bannerData.message)}
          </p>
          <button
            onClick={() => setDismissed(true)}
            className="ml-2 p-1 rounded hover:bg-black/5 transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
