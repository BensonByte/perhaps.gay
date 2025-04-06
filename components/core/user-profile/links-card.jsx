import { motion } from 'framer-motion';
import Image from 'next/image';
import { getApexDomain } from '@/utils/helpers';
import { GOOGLE_FAVICON_URL } from '@/utils/constants';

// Domains that are completely blocked from being added
export const BLOCKED_DOMAINS = [
  '.ru',
  'temu.com'
];

// Domains that show warning but can be added
const UNSAFE_DOMAINS = [
  'onlyfans.com',
];

// Helper function to check if a URL is from a blocked domain
export const isBlockedDomain = (url) => {
  try {
    const urlDomain = new URL(url).hostname.toLowerCase();
    return BLOCKED_DOMAINS.some(domain => {
      // If it's a TLD (starts with a dot), check if domain ends with it
      if (domain.startsWith('.')) {
        return urlDomain.endsWith(domain);
      }
      // Otherwise check exact match or subdomain
      return urlDomain === domain || urlDomain.endsWith(`.${domain}`);
    });
  } catch {
    return false;
  }
};

const LinkCard = ({ url, title, buttonStyle, theme, registerClicks, index, isFeatured = false, headingFont }) => {
  const isTransparent = buttonStyle?.includes('bg-transparent');
  const hasShadowProp = buttonStyle?.includes('shadow');
  const isGlass = buttonStyle?.includes('glass');
  const isNeon = buttonStyle?.includes('neon');
  const isGradient = buttonStyle?.includes('gradient');

  const isUnsafe = (() => {
    try {
      const urlDomain = new URL(url).hostname.toLowerCase();
      return UNSAFE_DOMAINS.some(domain => 
        urlDomain === domain || urlDomain.endsWith(`.${domain}`)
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
        if (path.includes('/track/') || path.includes('/album/') || path.includes('/playlist/')) {
          return {
            type: 'spotify',
            url: `https://open.spotify.com/embed${path}`,
            height: 152
          };
        }
      }

      // Apple Music
      if (hostname === 'music.apple.com') {
        return {
          type: 'apple-music',
          url: url.replace('music.apple.com', 'embed.music.apple.com'),
          height: 175
        };
      }

      // YouTube
      if (hostname === 'www.youtube.com' || hostname === 'youtube.com' || hostname === 'youtu.be') {
        let videoId = '';
        
        // Handle youtu.be links
        if (hostname === 'youtu.be') {
          videoId = path.slice(1);
        } 
        // Handle youtube.com/shorts
        else if (path.includes('/shorts/')) {
          videoId = path.split('/shorts/')[1];
        }
        // Handle youtube.com/v/ format
        else if (path.includes('/v/')) {
          videoId = path.split('/v/')[1];
        }
        // Handle standard watch URLs
        else if (path.includes('/watch')) {
          videoId = searchParams.get('v');
        }
        // Handle embed URLs
        else if (path.includes('/embed/')) {
          videoId = path.split('/embed/')[1];
        }

        // Clean up video ID by removing any extra parameters
        videoId = videoId?.split('?')[0]?.split('&')[0]?.split('#')[0];

        if (videoId) {
          return {
            type: 'youtube',
            url: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`,
            height: 250,
            aspectRatio: '16/9',
            className: 'w-full aspect-video'
          };
        }
      }

      // SoundCloud
      if (hostname === 'soundcloud.com') {
        return {
          type: 'soundcloud',
          url: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`,
          height: 166,
          aspectRatio: '16/9',
          className: 'w-full h-[120px]'
        };
      }

      // Twitch
      if (hostname === 'twitch.tv' || hostname === 'www.twitch.tv') {
        const channel = path.split('/')[1];
        if (channel) {
          return {
            type: 'twitch',
            url: `https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}`,
            height: 315
          };
        }
      }

      return null;
    } catch (error) {
      return null;
    }
  };

  const embedInfo = getEmbedUrl(url);

  const style = {
    background: isTransparent 
      ? 'transparent' 
      : isGradient
        ? buttonStyle?.includes('gradient-blue')
          ? 'linear-gradient(135deg, #60A5FA, #2563EB)'
          : buttonStyle?.includes('gradient-purple')
            ? 'linear-gradient(135deg, #A855F7, #7C3AED)'
            : 'linear-gradient(135deg, #F97316, #EC4899)'
        : isGlass
          ? `${theme?.palette[1]}CC`  // Using the theme color with 80% opacity for glass effect
          : theme?.palette[1] || 'rgba(31, 41, 55, 0.4)',
    border: isGlass 
      ? `1px solid ${theme?.palette[2]}20`
      : isNeon
        ? 'none'
        : `1.5px solid ${theme?.palette[2]}20`,
    boxShadow: hasShadowProp 
      ? `5px 5px 0 0 ${theme?.palette[2]}20`
      : isNeon
        ? '0 0 15px rgba(59, 130, 246, 0.5)'
        : isFeatured
          ? '0 0 30px rgba(147, 51, 234, 0.2)'
          : 'none',
    backdropFilter: isGlass ? 'blur(8px)' : 'none',
  };

  const apexDomain = getApexDomain(url);

  const handleClick = async (e) => {
    if (embedInfo) return; // Don't handle clicks for embeds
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

  // If it's an embeddable URL, render the embed
  if (embedInfo) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
        className={`w-full rounded-xl overflow-hidden ${embedInfo.type === 'soundcloud' ? 'h-[120px]' : ''}`}
        style={{
          boxShadow: isFeatured ? '0 0 30px rgba(147, 51, 234, 0.2)' : 'none',
          aspectRatio: embedInfo.aspectRatio
        }}
      >
        <iframe
          src={embedInfo.url}
          width="100%"
          height={embedInfo.type === 'soundcloud' ? '100%' : embedInfo.height}
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className={`rounded-xl ${embedInfo.className || ''}`}
          allowFullScreen={embedInfo.type === 'youtube' || embedInfo.type === 'twitch'}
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`
        flex items-center w-full p-4 rounded-xl transition-all duration-300
        hover:transform hover:scale-[1.02] hover:shadow-lg
        mb-4 last:mb-0
        ${buttonStyle || ''}
        ${isFeatured ? 'featured-link' : ''}
        relative
      `}
      style={style}
    >
      <div className="flex items-center gap-4 w-full">
        <div className="flex-shrink-0">
          <Image
            src={`https://www.google.com/s2/favicons?domain=${apexDomain}&sz=128`}
            alt={title}
            width={40}
            height={40}
            className="rounded-lg"
            unoptimized
          />
        </div>
        <div className="flex-grow">
          <h3 
            style={{ color: theme?.palette[2] || '#FFFFFF', fontFamily: headingFont || 'Inter' }}
            className="text-lg font-semibold"
          >
            {title}
          </h3>
        </div>
        {isUnsafe && (
          <div 
            className="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30"
            style={{
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)'
            }}
          >
            18+
          </div>
        )}
      </div>
    </motion.a>
  );
};

export default LinkCard;
