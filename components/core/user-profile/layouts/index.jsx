import { motion } from 'framer-motion';
import LinkCard from '../links-card';

// Layout wrapper component that renders links in different layouts
const LinksLayout = ({
  links,
  layout = 'list',
  theme,
  buttonStyle,
  headingFont,
  bodyFont,
  onLinkClick,
}) => {
  if (!links || links.length === 0) return null;

  const renderLink = (link, index, customProps = {}) => (
    <LinkCard
      key={link.id}
      title={link.title}
      url={link.url}
      theme={theme}
      buttonStyle={buttonStyle}
      isFeatured={link.isFeatured}
      registerClicks={() => onLinkClick(link.id)}
      headingFont={headingFont}
      bodyFont={bodyFont}
      index={index}
      {...customProps}
    />
  );

  // List Layout - Default full-width vertical stack
  if (layout === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="space-y-3"
      >
        {links.map((link, index) => renderLink(link, index))}
      </motion.div>
    );
  }

  // Compact Layout - Tighter spacing, smaller elements
  if (layout === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="space-y-1.5"
      >
        {links.map((link, index) => (
          <CompactLinkCard
            key={link.id}
            link={link}
            theme={theme}
            buttonStyle={buttonStyle}
            headingFont={headingFont}
            onLinkClick={onLinkClick}
            index={index}
          />
        ))}
      </motion.div>
    );
  }

  // Grid Layout - 2-column uniform grid
  if (layout === 'grid') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        {links.map((link, index) => (
          <GridLinkCard
            key={link.id}
            link={link}
            theme={theme}
            buttonStyle={buttonStyle}
            headingFont={headingFont}
            onLinkClick={onLinkClick}
            index={index}
          />
        ))}
      </motion.div>
    );
  }

  // Bento Layout - Mixed sizes based on featured/embed status
  if (layout === 'bento') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        {links.map((link, index) => {
          const isLarge = link.isFeatured || isEmbeddableUrl(link.url);
          return (
            <BentoLinkCard
              key={link.id}
              link={link}
              theme={theme}
              buttonStyle={buttonStyle}
              headingFont={headingFont}
              bodyFont={bodyFont}
              onLinkClick={onLinkClick}
              index={index}
              isLarge={isLarge}
            />
          );
        })}
      </motion.div>
    );
  }

  // Cards Layout - Larger cards with prominent thumbnails
  if (layout === 'cards') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="space-y-4"
      >
        {links.map((link, index) => (
          <CardLinkCard
            key={link.id}
            link={link}
            theme={theme}
            buttonStyle={buttonStyle}
            headingFont={headingFont}
            bodyFont={bodyFont}
            onLinkClick={onLinkClick}
            index={index}
          />
        ))}
      </motion.div>
    );
  }

  // Fallback to list
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="space-y-3"
    >
      {links.map((link, index) => renderLink(link, index))}
    </motion.div>
  );
};

// Helper to check if URL is embeddable (YouTube, Spotify, etc.)
const isEmbeddableUrl = (url) => {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    return (
      hostname.includes('youtube.com') ||
      hostname.includes('youtu.be') ||
      hostname.includes('spotify.com') ||
      hostname.includes('soundcloud.com') ||
      hostname.includes('twitch.tv')
    );
  } catch {
    return false;
  }
};

// Get apex domain for favicon
const getApexDomain = (url) => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return '';
  }
};

// Compact Link Card - Smaller, tighter version
const CompactLinkCard = ({ link, theme, buttonStyle, headingFont, onLinkClick, index }) => {
  const handleClick = async (e) => {
    e.preventDefault();
    try {
      await onLinkClick(link.id);
      window.location.href = link.url;
    } catch (error) {
      console.error('Failed to handle click:', error);
    }
  };

  return (
    <motion.a
      href={link.url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      className="flex items-center w-full px-3 py-2 rounded-lg transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
      style={{
        backgroundColor: theme?.palette[1] || '#f5f5f5',
        border: `1px solid ${theme?.palette[2]}10`,
      }}
    >
      <img
        src={`https://www.google.com/s2/favicons?domain=${getApexDomain(link.url)}&sz=32`}
        alt=""
        className="w-4 h-4 rounded mr-2"
      />
      <span
        className="flex-1 text-sm font-medium truncate"
        style={{
          color: theme?.palette[2] || '#1f2937',
          fontFamily: headingFont || 'Inter',
        }}
      >
        {link.title}
      </span>
    </motion.a>
  );
};

// Grid Link Card - Square card for grid layout
const GridLinkCard = ({ link, theme, buttonStyle, headingFont, onLinkClick, index }) => {
  const handleClick = async (e) => {
    e.preventDefault();
    try {
      await onLinkClick(link.id);
      window.location.href = link.url;
    } catch (error) {
      console.error('Failed to handle click:', error);
    }
  };

  return (
    <motion.a
      href={link.url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay: index * 0.04 }}
      className="flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] aspect-square"
      style={{
        backgroundColor: theme?.palette[1] || '#f5f5f5',
        border: `1px solid ${theme?.palette[2]}10`,
      }}
    >
      <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/50 flex items-center justify-center mb-3">
        <img
          src={`https://www.google.com/s2/favicons?domain=${getApexDomain(link.url)}&sz=64`}
          alt=""
          className="w-6 h-6 rounded"
        />
      </div>
      <span
        className="text-center text-sm font-medium line-clamp-2"
        style={{
          color: theme?.palette[2] || '#1f2937',
          fontFamily: headingFont || 'Inter',
        }}
      >
        {link.title}
      </span>
    </motion.a>
  );
};

// Bento Link Card - Variable size based on content
const BentoLinkCard = ({ link, theme, buttonStyle, headingFont, bodyFont, onLinkClick, index, isLarge }) => {
  const handleClick = async (e) => {
    // Allow embeds to work normally
    if (isEmbeddableUrl(link.url)) return;
    e.preventDefault();
    try {
      await onLinkClick(link.id);
      window.location.href = link.url;
    } catch (error) {
      console.error('Failed to handle click:', error);
    }
  };

  // For embeddable content, use the regular LinkCard which handles embeds
  if (isEmbeddableUrl(link.url)) {
    return (
      <div className={isLarge ? 'col-span-2' : ''}>
        <LinkCard
          title={link.title}
          url={link.url}
          theme={theme}
          buttonStyle={buttonStyle}
          isFeatured={link.isFeatured}
          registerClicks={() => onLinkClick(link.id)}
          headingFont={headingFont}
          bodyFont={bodyFont}
          index={index}
        />
      </div>
    );
  }

  return (
    <motion.a
      href={link.url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className={`
        flex items-center rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]
        ${isLarge ? 'col-span-2 px-4 py-4' : 'flex-col justify-center p-4 aspect-square'}
      `}
      style={{
        backgroundColor: theme?.palette[1] || '#f5f5f5',
        border: `1px solid ${theme?.palette[2]}10`,
      }}
    >
      {isLarge ? (
        // Large card - horizontal layout
        <>
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/50 flex items-center justify-center mr-4 flex-shrink-0">
            <img
              src={`https://www.google.com/s2/favicons?domain=${getApexDomain(link.url)}&sz=64`}
              alt=""
              className="w-8 h-8 rounded"
            />
          </div>
          <div className="flex-1 min-w-0">
            <span
              className="font-semibold text-base block truncate"
              style={{
                color: theme?.palette[2] || '#1f2937',
                fontFamily: headingFont || 'Inter',
              }}
            >
              {link.title}
            </span>
            <span
              className="text-xs opacity-60 mt-0.5 block"
              style={{
                color: theme?.palette[2] || '#1f2937',
                fontFamily: bodyFont || 'Inter',
              }}
            >
              {getApexDomain(link.url)}
            </span>
          </div>
        </>
      ) : (
        // Small card - vertical layout
        <>
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/50 flex items-center justify-center mb-3">
            <img
              src={`https://www.google.com/s2/favicons?domain=${getApexDomain(link.url)}&sz=64`}
              alt=""
              className="w-6 h-6 rounded"
            />
          </div>
          <span
            className="text-center text-sm font-medium line-clamp-2"
            style={{
              color: theme?.palette[2] || '#1f2937',
              fontFamily: headingFont || 'Inter',
            }}
          >
            {link.title}
          </span>
        </>
      )}
    </motion.a>
  );
};

// Card Link Card - Large card with thumbnail
const CardLinkCard = ({ link, theme, buttonStyle, headingFont, bodyFont, onLinkClick, index }) => {
  const handleClick = async (e) => {
    if (isEmbeddableUrl(link.url)) return;
    e.preventDefault();
    try {
      await onLinkClick(link.id);
      window.location.href = link.url;
    } catch (error) {
      console.error('Failed to handle click:', error);
    }
  };

  // For embeddable content, use the regular LinkCard
  if (isEmbeddableUrl(link.url)) {
    return (
      <LinkCard
        title={link.title}
        url={link.url}
        theme={theme}
        buttonStyle={buttonStyle}
        isFeatured={link.isFeatured}
        registerClicks={() => onLinkClick(link.id)}
        headingFont={headingFont}
        bodyFont={bodyFont}
        index={index}
      />
    );
  }

  const domain = getApexDomain(link.url);

  return (
    <motion.a
      href={link.url}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="block w-full rounded-2xl overflow-hidden transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
      style={{
        backgroundColor: theme?.palette[1] || '#f5f5f5',
        border: `1px solid ${theme?.palette[2]}10`,
      }}
    >
      {/* Thumbnail area */}
      <div
        className="w-full h-24 flex items-center justify-center"
        style={{
          backgroundColor: `${theme?.palette[2]}08`,
        }}
      >
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/80 flex items-center justify-center shadow-sm">
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
            alt=""
            className="w-10 h-10"
          />
        </div>
      </div>
      {/* Content area */}
      <div className="p-4">
        <h3
          className="font-semibold text-base mb-1"
          style={{
            color: theme?.palette[2] || '#1f2937',
            fontFamily: headingFont || 'Inter',
          }}
        >
          {link.title}
        </h3>
        <p
          className="text-xs opacity-50"
          style={{
            color: theme?.palette[2] || '#1f2937',
            fontFamily: bodyFont || 'Inter',
          }}
        >
          {domain}
        </p>
      </div>
    </motion.a>
  );
};

export default LinksLayout;
