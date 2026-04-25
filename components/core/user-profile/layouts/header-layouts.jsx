import { motion } from 'framer-motion';
import Image from 'next/image';
import { Eye } from 'lucide-react';
import { BadgeGroup } from '@/components/ui/badge';
import { SocialCards } from '../social-cards';
import { DiscordStatusBadge } from './discord-layouts';
import {
  STAFF_HANDLES,
  PARTNER_HANDLES,
  EARLY_SUPPORTER_HANDLES,
  VERIFIED_HANDLES,
} from '@/utils/constants';

const HeaderLayout = ({
  layout = 'centered',
  user,
  handle,
  theme,
  links = [],
  onSocialClick,
  isLinkVisible,
  discordId,
  discordLayout,
}) => {
  const socialLinks = links?.filter((link) => link.isSocial && !link.archived && isLinkVisible?.(link)) || [];
  
  const avatarShape = user.profilePictureShape === 'circle'
    ? 'rounded-full'
    : user.profilePictureShape === 'square'
    ? 'rounded-lg'
    : 'rounded-full';

  // Show Discord status in header if layout is "header"
  const showDiscordInHeader = discordLayout === 'header' && discordId && user.showDiscordPresence;

  const commonProps = {
    user,
    handle,
    theme,
    avatarShape,
    socialLinks,
    onSocialClick,
    discordId: showDiscordInHeader ? discordId : null,
  };

  switch (layout) {
    case 'left_aligned':
      return <LeftAlignedHeader {...commonProps} />;
    case 'right_aligned':
      return <RightAlignedHeader {...commonProps} />;
    case 'banner':
      return <BannerHeader {...commonProps} />;
    case 'minimal':
      return <MinimalHeader {...commonProps} />;
    case 'card':
      return <CardHeader {...commonProps} />;
    case 'centered':
    default:
      return <CenteredHeader {...commonProps} />;
  }
};

// Centered Layout (Default)
const CenteredHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="text-center mb-10"
  >
    {/* Avatar */}
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative w-24 h-24 mx-auto mb-5"
    >
      <Image
        src={user.image || '/placeholder.png'}
        alt={user.name || user.handle}
        fill
        className={`object-cover ${avatarShape}`}
        style={{ border: `3px solid ${theme.palette[1]}` }}
      />
    </motion.div>

    {/* Name and badges */}
    <NameBadges user={user} handle={handle} theme={theme} justify="center" />

    {/* Pronouns or Company */}
    <PronounsCompany user={user} theme={theme} align="center" />

    {/* Discord Status (if integrated) */}
    {discordId && (
      <div className="flex justify-center mb-3">
        <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="badge" />
      </div>
    )}

    {/* Bio */}
    <Bio user={user} theme={theme} align="center" />

    {/* Views */}
    <ViewsCount user={user} theme={theme} justify="center" />

    {/* Social Links */}
    <SocialLinksRow socialLinks={socialLinks} theme={theme} onSocialClick={onSocialClick} justify="center" />
  </motion.div>
);

// Left Aligned Layout
const LeftAlignedHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="mb-10"
  >
    <div className="flex items-start gap-5">
      {/* Avatar */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-20 h-20 flex-shrink-0"
      >
        <Image
          src={user.image || '/placeholder.png'}
          alt={user.name || user.handle}
          fill
          className={`object-cover ${avatarShape}`}
          style={{ border: `3px solid ${theme.palette[1]}` }}
        />
      </motion.div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <NameBadges user={user} handle={handle} theme={theme} justify="start" />
        <PronounsCompany user={user} theme={theme} align="left" />
        {discordId && (
          <div className="mb-2">
            <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="default" />
          </div>
        )}
        <Bio user={user} theme={theme} align="left" maxWidth={false} />
        <ViewsCount user={user} theme={theme} justify="start" />
      </div>
    </div>
    
    <SocialLinksRow socialLinks={socialLinks} theme={theme} onSocialClick={onSocialClick} justify="start" className="mt-5" />
  </motion.div>
);

// Right Aligned Layout
const RightAlignedHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="mb-10"
  >
    <div className="flex items-start gap-5">
      {/* Content */}
      <div className="flex-1 min-w-0 text-right">
        <NameBadges user={user} handle={handle} theme={theme} justify="end" />
        <PronounsCompany user={user} theme={theme} align="right" />
        {discordId && (
          <div className="flex justify-end mb-2">
            <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="default" />
          </div>
        )}
        <Bio user={user} theme={theme} align="right" maxWidth={false} />
        <ViewsCount user={user} theme={theme} justify="end" />
      </div>

      {/* Avatar */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-20 h-20 flex-shrink-0"
      >
        <Image
          src={user.image || '/placeholder.png'}
          alt={user.name || user.handle}
          fill
          className={`object-cover ${avatarShape}`}
          style={{ border: `3px solid ${theme.palette[1]}` }}
        />
      </motion.div>
    </div>
    
    <SocialLinksRow socialLinks={socialLinks} theme={theme} onSocialClick={onSocialClick} justify="end" className="mt-5" />
  </motion.div>
);

// Banner Layout
const BannerHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="mb-10 -mx-5 -mt-16"
  >
    {/* Banner Background */}
    <div
      className="h-32 w-full relative"
      style={{
        backgroundColor: theme.palette[3],
        background: `linear-gradient(135deg, ${theme.palette[3]}40, ${theme.palette[3]}80)`,
      }}
    />
    
    {/* Content overlapping banner */}
    <div className="px-5 -mt-12">
      {/* Avatar */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-24 h-24 mx-auto mb-4"
      >
        <Image
          src={user.image || '/placeholder.png'}
          alt={user.name || user.handle}
          fill
          className={`object-cover ${avatarShape}`}
          style={{ border: `4px solid ${theme.palette[0]}` }}
        />
      </motion.div>

      <div className="text-center">
        <NameBadges user={user} handle={handle} theme={theme} justify="center" />
        <PronounsCompany user={user} theme={theme} align="center" />
        {discordId && (
          <div className="flex justify-center mb-3">
            <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="badge" />
          </div>
        )}
        <Bio user={user} theme={theme} align="center" />
        <ViewsCount user={user} theme={theme} justify="center" />
        <SocialLinksRow socialLinks={socialLinks} theme={theme} onSocialClick={onSocialClick} justify="center" />
      </div>
    </div>
  </motion.div>
);

// Minimal Layout
const MinimalHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="mb-8"
  >
    <div className="flex items-center gap-4">
      {/* Small Avatar */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-14 h-14 flex-shrink-0"
      >
        <Image
          src={user.image || '/placeholder.png'}
          alt={user.name || user.handle}
          fill
          className={`object-cover ${avatarShape}`}
          style={{ border: `2px solid ${theme.palette[1]}` }}
        />
      </motion.div>

      {/* Name only */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h1
            className="text-xl font-semibold truncate"
            style={{
              color: theme.palette[2],
              fontFamily: user.headingFont || 'Inter',
            }}
          >
            {user.name || user.handle}
          </h1>
          <BadgeGroup
            isStaff={STAFF_HANDLES.includes(handle) && user.isStaff}
            isPartner={PARTNER_HANDLES.includes(handle) && user.isPartner}
            isEarlySupporter={EARLY_SUPPORTER_HANDLES.includes(handle) && user.isEarlySupporter}
            isVerified={VERIFIED_HANDLES.includes(handle) && user.isVerified}
            isPro={user.isPro}
            variant="minimal"
            size="sm"
          />
          {discordId && (
            <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="minimal" />
          )}
        </div>
        {user.bio && (
          <p
            className="text-sm mt-0.5 truncate"
            style={{
              color: `${theme.palette[2]}99`,
              fontFamily: user.bodyFont || 'Inter',
            }}
          >
            {user.bio}
          </p>
        )}
      </div>

      {/* Views inline */}
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-full text-xs flex-shrink-0"
        style={{
          backgroundColor: `${theme.palette[2]}08`,
          color: `${theme.palette[2]}90`,
          fontFamily: user.bodyFont || 'Inter',
        }}
      >
        <Eye className="w-3 h-3" />
        <span>{user.totalViews?.toLocaleString() || '0'}</span>
      </div>
    </div>

    {/* Social links in a row */}
    {socialLinks.length > 0 && (
      <div className="flex gap-2 mt-4 flex-wrap">
        {socialLinks.map((link) => (
          <SocialCards
            key={link.id}
            title={link.title}
            url={link.url}
            color={theme.palette[2]}
            registerClicks={() => onSocialClick?.(link.id)}
          />
        ))}
      </div>
    )}
  </motion.div>
);

// Card Layout
const CardHeader = ({ user, handle, theme, avatarShape, socialLinks, onSocialClick, discordId }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="mb-10"
  >
    <div
      className="rounded-2xl p-6 text-center"
      style={{
        backgroundColor: theme.palette[1],
        border: `1px solid ${theme.palette[2]}10`,
      }}
    >
      {/* Avatar */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-20 h-20 mx-auto mb-4"
      >
        <Image
          src={user.image || '/placeholder.png'}
          alt={user.name || user.handle}
          fill
          className={`object-cover ${avatarShape}`}
          style={{ border: `3px solid ${theme.palette[0]}` }}
        />
      </motion.div>

      <NameBadges user={user} handle={handle} theme={theme} justify="center" />
      <PronounsCompany user={user} theme={theme} align="center" />
      {discordId && (
        <div className="flex justify-center mb-3">
          <DiscordStatusBadge discordId={discordId} theme={theme} bodyFont={user.bodyFont} variant="badge" />
        </div>
      )}
      <Bio user={user} theme={theme} align="center" />
      <ViewsCount user={user} theme={theme} justify="center" />
      <SocialLinksRow socialLinks={socialLinks} theme={theme} onSocialClick={onSocialClick} justify="center" />
    </div>
  </motion.div>
);

// Shared Components
const NameBadges = ({ user, handle, theme, justify = 'center' }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.1 }}
    className={`flex items-center gap-2 flex-wrap justify-${justify}`}
  >
    <h1
      className="text-2xl font-semibold"
      style={{
        color: theme.palette[2],
        fontFamily: user.headingFont || 'Inter',
      }}
    >
      {user.name || user.handle}
    </h1>
    <BadgeGroup
      isStaff={STAFF_HANDLES.includes(handle) && user.isStaff}
      isPartner={PARTNER_HANDLES.includes(handle) && user.isPartner}
      isEarlySupporter={EARLY_SUPPORTER_HANDLES.includes(handle) && user.isEarlySupporter}
      isVerified={VERIFIED_HANDLES.includes(handle) && user.isVerified}
      isPro={user.isPro}
      variant="minimal"
      size="md"
    />
  </motion.div>
);

const PronounsCompany = ({ user, theme, align = 'center' }) => {
  if (user.isCompany && user.companyName) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className={`text-sm mt-1 text-${align}`}
        style={{
          color: `${theme.palette[2]}80`,
          fontFamily: user.bodyFont || 'Inter',
        }}
      >
        {user.companyName}
      </motion.p>
    );
  }

  if (user.pronouns && user.pronouns !== 'prefer_not_to_say' && !user.isCompany) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className={`text-sm mt-1 text-${align}`}
        style={{
          color: `${theme.palette[2]}80`,
          fontFamily: user.bodyFont || 'Inter',
        }}
      >
        {Array.isArray(user.pronouns)
          ? user.pronouns.join(' · ')
          : user.pronouns.split('|').join(' · ')}
      </motion.p>
    );
  }

  return null;
};

const Bio = ({ user, theme, align = 'center', maxWidth = true }) => {
  if (!user.bio) return null;

  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className={`${maxWidth ? 'max-w-sm mx-auto' : ''} mt-3 text-sm leading-relaxed text-${align}`}
      style={{
        color: `${theme.palette[2]}cc`,
        fontFamily: user.bodyFont || 'Inter',
      }}
    >
      {user.bio}
    </motion.p>
  );
};

const ViewsCount = ({ user, theme, justify = 'center' }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.25 }}
    className={`flex items-center gap-1.5 mt-4 justify-${justify}`}
  >
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{
        backgroundColor: `${theme.palette[2]}08`,
        color: `${theme.palette[2]}90`,
        fontFamily: user.bodyFont || 'Inter',
      }}
    >
      <Eye className="w-3.5 h-3.5" />
      <span>{user.totalViews?.toLocaleString() || '0'} views</span>
    </div>
  </motion.div>
);

const SocialLinksRow = ({ socialLinks, theme, onSocialClick, justify = 'center', className = '' }) => {
  if (!socialLinks || socialLinks.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`flex flex-wrap gap-3 mt-5 justify-${justify} ${className}`}
    >
      {socialLinks.map((link) => (
        <SocialCards
          key={link.id}
          title={link.title}
          url={link.url}
          color={theme.palette[2]}
          registerClicks={() => onSocialClick?.(link.id)}
        />
      ))}
    </motion.div>
  );
};

export default HeaderLayout;
