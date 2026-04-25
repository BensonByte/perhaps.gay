import { motion } from 'framer-motion';
import Image from 'next/image';
import { getApexDomain } from '@/utils/helpers';
import { Pin } from 'lucide-react';

// Domains that are completely blocked from being added
export const BLOCKED_DOMAINS = ['.ru', 'temu.com'];

// Domains that show warning but can be added
const UNSAFE_DOMAINS = ['onlyfans.com'];

// Helper function to check if a URL is from a blocked domain
export const isBlockedDomain = (url) => {
  try {
    const urlDomain = new URL(url).hostname.toLowerCase();
    return BLOCKED_DOMAINS.some((domain) => {
      if (domain.startsWith('.')) {
        return urlDomain.endsWith(domain);
      }
      return urlDomain === domain || urlDomain.endsWith(`.${domain}`);
    });
  } catch {
    return false;
  }
};

const LinkCard = ({
  url,
  title,
  buttonStyle,
  theme,
  registerClicks,
  index = 0,
  isFeatured = false,
  headingFont,
  bodyFont,
}) => {
  const isTransparent = buttonStyle?.includes('bg-transparent');
  const hasShadowProp = buttonStyle?.includes('shadow');
  const isGlass = buttonStyle?.includes('glass');
  const isNeon = buttonStyle?.includes('neon');
  const isGradient = buttonStyle?.includes('gradient');

  const isUnsafe = (() => {
    try {
      const urlDomain = new URL(url).hostname.toLowerCase();
      return UNSAFE_DOMAINS.some(
        (domain) => urlDomain === domain || urlDomain.endsWith(`.${domain}`)
      );
    } catch {
      return false;
    }
  })();

  // Get embed URL for various platforms
  const getEmbedUrl = (url) => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;
      const path = urlObj.pathname;
      const searchParams = urlObj.searchParams;

      // Spotify
      if (hostname === 'open.spotify.com') {
        if (
          path.includes('/track/') ||
          path.includes('/album/') ||
          path.includes('/playlist/')
        ) {
          return {
            type: 'spotify',
            url: `https://open.spotify.com/embed${path}`,
            height: 152,
          };
        }
      }

      // Apple Music
      if (hostname === 'music.apple.com') {
        return {
          type: 'apple-music',
          url: url.replace('music.apple.com', 'embed.music.apple.com'),
          height: 175,
        };
      }

      // YouTube
      if (
        hostname === 'www.youtube.com' ||
        hostname === 'youtube.com' ||
        hostname === 'youtu.be'
      ) {
        let videoId = '';

        if (hostname === 'youtu.be') {
          videoId = path.slice(1);
        } else if (path.includes('/shorts/')) {
          videoId = path.split('/shorts/')[1];
        } else if (path.includes('/v/')) {
          videoId = path.split('/v/')[1];
        } else if (path.includes('/watch')) {
          videoId = searchParams.get('v');
        } else if (path.includes('/embed/')) {
          videoId = path.split('/embed/')[1];
        }

        videoId = videoId?.split('?')[0]?.split('&')[0]?.split('#')[0];

        if (videoId) {
          return {
            type: 'youtube',
            url: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`,
            height: 250,
            aspectRatio: '16/9',
            className: 'w-full aspect-video',
          };
        }
      }

      // SoundCloud
      if (hostname === 'soundcloud.com') {
        return {
          type: 'soundcloud',
          url: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
            url
          )}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`,
          height: 120,
          className: 'w-full h-[120px]',
        };
      }

      // Twitch
      if (hostname === 'twitch.tv' || hostname === 'www.twitch.tv') {
        const channel = path.split('/')[1];
        if (channel) {
          return {
            type: 'twitch',
            url: `https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}`,
            height: 315,
          };
        }
      }

      return null;
    } catch (error) {
      return null;
    }
  };

  const embedInfo = getEmbedUrl(url);

  const getBackgroundStyle = () => {
    if (isTransparent) return 'transparent';
    if (isGradient) {
      if (buttonStyle?.includes('gradient-blue'))
        return 'linear-gradient(135deg, #60A5FA, #2563EB)';
      if (buttonStyle?.includes('gradient-purple'))
        return 'linear-gradient(135deg, #A855F7, #7C3AED)';
      return 'linear-gradient(135deg, #F97316, #EC4899)';
    }
    if (isGlass) return `${theme?.palette[1]}cc`;
    return theme?.palette[1] || '#f5f5f5';
  };

  const style = {
    background: getBackgroundStyle(),
    border: isGlass
      ? `1px solid ${theme?.palette[2]}15`
      : isNeon
      ? 'none'
      : `1px solid ${theme?.palette[2]}10`,
    boxShadow: hasShadowProp
      ? `4px 4px 0 0 ${theme?.palette[2]}15`
      : isNeon
      ? `0 0 20px ${theme?.palette[3]}40`
      : 'none',
    backdropFilter: isGlass ? 'blur(12px)' : 'none',
  };

  const apexDomain = getApexDomain(url);

  const handleClick = async (e) => {
    if (embedInfo) return;
    e.preventDefault();
    try {
      const success = await registerClicks();
      if (success) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Failed to handle click:', error);
    }
  };

  // Embeddable content
  if (embedInfo) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
        className={`w-full rounded-xl overflow-hidden ${
          embedInfo.type === 'soundcloud' ? 'h-[120px]' : ''
        }`}
        style={{ aspectRatio: embedInfo.aspectRatio }}
      >
        <iframe
          src={embedInfo.url}
          width="100%"
          height={embedInfo.type === 'soundcloud' ? '100%' : embedInfo.height}
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className={`rounded-xl ${embedInfo.className || ''}`}
          allowFullScreen={
            embedInfo.type === 'youtube' || embedInfo.type === 'twitch'
          }
          style={embedInfo.type === 'soundcloud' ? { margin: 0 } : undefined}
        />
      </motion.div>
    );
  }

  return (
    <motion.a
      href={url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`
        flex items-center w-full px-4 py-3.5 rounded-xl transition-all duration-200
        hover:scale-[1.01] active:scale-[0.99]
        ${buttonStyle || ''}
        relative
      `}
      style={style}
    >
      <div className="flex items-center gap-3 w-full">
        <div className="flex-shrink-0 w-9 h-9 rounded-lg overflow-hidden bg-white/50 flex items-center justify-center">
          <Image
            src={`https://www.google.com/s2/favicons?domain=${apexDomain}&sz=64`}
            alt=""
            width={24}
            height={24}
            className="rounded"
            unoptimized
          />
        </div>
        <span
          className="flex-1 font-medium text-[15px]"
          style={{
            color: theme?.palette[2] || '#1f2937',
            fontFamily: headingFont || 'Inter',
          }}
        >
          {title}
        </span>
        {isFeatured && (
          <span
            className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: `${theme?.palette[3]}15`,
              color: theme?.palette[3] || '#f59e0b',
            }}
          >
            <Pin className="w-2.5 h-2.5" />
          </span>
        )}
        {isUnsafe && (
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20">
            18+
          </span>
        )}
      </div>
    </motion.a>
  );
};

export default LinkCard;
