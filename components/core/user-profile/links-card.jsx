import { motion } from 'framer-motion';
import Image from 'next/image';
import { getApexDomain } from '@/utils/helpers';
import { GOOGLE_FAVICON_URL } from '@/utils/constants';

const LinkCard = ({ url, title, buttonStyle, theme, registerClicks, index, isFeatured = false }) => {
  const isTransparent = buttonStyle?.includes('bg-transparent');
  const hasShadowProp = buttonStyle?.includes('shadow');
  const isGlass = buttonStyle?.includes('glass');
  const isNeon = buttonStyle?.includes('neon');
  const isGradient = buttonStyle?.includes('gradient');

  const style = {
    background: isTransparent 
      ? 'transparent' 
      : isGlass 
        ? 'rgba(255, 255, 255, 0.1)'
        : isGradient
          ? buttonStyle?.includes('gradient-blue')
            ? 'linear-gradient(135deg, #60A5FA, #2563EB)'
            : buttonStyle?.includes('gradient-purple')
              ? 'linear-gradient(135deg, #A855F7, #7C3AED)'
              : 'linear-gradient(135deg, #F97316, #EC4899)'
          : theme?.secondary || 'rgba(31, 41, 55, 0.4)',
    border: isGlass 
      ? '1px solid rgba(255, 255, 255, 0.2)'
      : isNeon
        ? 'none'
        : `1.5px solid ${theme?.neutral || 'rgba(255, 255, 255, 0.1)'}`,
    boxShadow: hasShadowProp 
      ? `5px 5px 0 0 ${theme?.neutral || 'rgba(255, 255, 255, 0.1)'}`
      : isNeon
        ? '0 0 15px rgba(59, 130, 246, 0.5)'
        : isFeatured
          ? '0 0 30px rgba(147, 51, 234, 0.2)'
          : 'none',
    backdropFilter: isGlass ? 'blur(8px)' : 'none',
  };

  const apexDomain = getApexDomain(url);

  const handleClick = async (e) => {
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
        ${buttonStyle || ''}
        ${isFeatured ? 'featured-link' : ''}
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
            style={{ color: theme?.accent || '#FFFFFF' }}
            className="text-lg font-semibold"
          >
            {title}
          </h3>
        </div>
      </div>
    </motion.a>
  );
};

export default LinkCard;
