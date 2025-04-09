import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';
import Link from 'next/link';
import axios from 'axios';

export default function MaintenanceBanner() {
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBannerData = async () => {
      // console.log('Fetching maintenance banner data...');
      try {
        // console.log('Making API call to /api/maintenance-banner');
        const { data } = await axios.get('/api/maintenance-banner');
        // console.log('Banner data received:', data);
        setBannerData(data);

        // Only track when the banner is active
        if (data.isActive) {
          trackEvent('maintenance_banner_shown', {
            type: data.type,
            message: data.message,
            startTime: data.startTime,
            endTime: data.endTime,
          });
        }
      } catch (error) {
        // console.error('Failed to fetch maintenance banner data:', error);
        // console.error('Error details:', error.message, error.response?.data);
      } finally {
        setLoading(false);
      }
    };

    fetchBannerData();

    // Check every minute for updates
    const interval = setInterval(fetchBannerData, 60000);

    return () => clearInterval(interval);
  }, []);

  if (loading || !bannerData || !bannerData.isActive) return null;

  // Determine icon and styling based on type
  const getTypeStyles = () => {
    const typeStyles = {
      success: {
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        textColor: 'text-green-800',
        icon: (
          <CheckCircle className="h-5 w-5 text-green-400" aria-hidden="true" />
        ),
      },
      warning: {
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        textColor: 'text-yellow-800',
        icon: (
          <AlertTriangle
            className="h-5 w-5 text-yellow-400"
            aria-hidden="true"
          />
        ),
      },
      error: {
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        textColor: 'text-red-800',
        icon: <XCircle className="h-5 w-5 text-red-400" aria-hidden="true" />,
      },
      info: {
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        textColor: 'text-blue-800',
        icon: <Info className="h-5 w-5 text-blue-400" aria-hidden="true" />,
      },
    };

    // Default to info if the type is invalid
    return typeStyles[bannerData.type] || typeStyles.info;
  };

  // Function to parse and render message with links
  const renderMessageWithLinks = (message) => {
    // Check if the message contains markdown-style links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

    if (!linkRegex.test(message)) {
      // If no links, just return the message
      return message;
    }

    // Split the message by links
    const parts = [];
    let lastIndex = 0;
    let match;

    // Reset regex
    linkRegex.lastIndex = 0;

    // Find all links in the message
    while ((match = linkRegex.exec(message)) !== null) {
      // Add text before the link
      if (match.index > lastIndex) {
        parts.push(message.substring(lastIndex, match.index));
      }

      // Add the link
      const [fullMatch, text, url] = match;
      parts.push(
        <Link
          key={match.index}
          href={url}
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {text}
        </Link>
      );

      lastIndex = match.index + fullMatch.length;
    }

    // Add any remaining text
    if (lastIndex < message.length) {
      parts.push(message.substring(lastIndex));
    }

    return parts;
  };

  const { bgColor, borderColor, textColor, icon } = getTypeStyles();

  // Generate custom inline styles if custom colors are provided
  const getCustomStyles = () => {
    const styles = {};

    if (bannerData.customBgColor) {
      styles.backgroundColor = bannerData.customBgColor;
    }

    if (bannerData.customBorderColor) {
      styles.borderColor = bannerData.customBorderColor;
    }

    return styles;
  };

  // Generate custom text styles
  const getCustomTextStyles = () => {
    const styles = {};

    if (bannerData.customTextColor) {
      styles.color = bannerData.customTextColor;
    }

    if (bannerData.isBold) {
      styles.fontWeight = 'bold';
    }

    return styles;
  };

  return (
    <div
      className={`${!bannerData.customBgColor ? bgColor : ''} border-b ${
        !bannerData.customBorderColor ? borderColor : ''
      }`}
      style={getCustomStyles()}
    >
      <div
        className={`${
          bannerData.isFullWidth ? '' : 'max-w-7xl'
        } mx-auto py-3 px-3 sm:px-6 lg:px-8`}
      >
        <div className="flex items-center justify-center gap-x-3">
          {icon}
          <p
            className={`text-sm ${
              !bannerData.customTextColor ? textColor : ''
            }`}
            style={getCustomTextStyles()}
          >
            {renderMessageWithLinks(bannerData.message)}
          </p>
        </div>
      </div>
    </div>
  );
}
