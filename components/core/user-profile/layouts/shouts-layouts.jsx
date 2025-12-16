import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Heart, Share2, ChevronRight, MessageCircle } from 'lucide-react';
import Shouts from '../shouts';

const ShoutsLayout = ({
  layout = 'feed',
  shouts = [],
  user,
  theme,
  isOwner,
  handle,
  session,
}) => {
  if (!shouts?.length) return null;

  switch (layout) {
    case 'compact_list':
      return (
        <CompactListLayout
          shouts={shouts}
          user={user}
          theme={theme}
          isOwner={isOwner}
          handle={handle}
        />
      );
    case 'single_featured':
      return (
        <SingleFeaturedLayout
          shouts={shouts}
          user={user}
          theme={theme}
          isOwner={isOwner}
          handle={handle}
        />
      );
    case 'feed':
    default:
      return (
        <FeedLayout
          shouts={shouts}
          user={user}
          theme={theme}
          isOwner={isOwner}
          handle={handle}
          session={session}
        />
      );
  }
};

// Feed Layout (Original - uses full Shouts component)
const FeedLayout = ({ shouts, user, theme, isOwner, handle, session }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.1 }}
    className="mb-8"
  >
    <Shouts
      shouts={shouts}
      user={session?.user}
      theme={theme}
      isOwner={isOwner}
      handle={handle}
    />
  </motion.div>
);

// Compact List Layout
const CompactListLayout = ({ shouts, theme, handle }) => {
  // Show up to 5 shouts in compact form
  const displayShouts = shouts.slice(0, 5);
  const remainingCount = shouts.length - 5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="mb-8"
    >
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.palette[1],
          border: `1px solid ${theme.palette[2]}10`,
        }}
      >
        {/* Header */}
        <div
          className="px-3 py-2 border-b flex items-center justify-between"
          style={{ borderColor: `${theme.palette[2]}10` }}
        >
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" style={{ color: theme.palette[3] }} />
            <span
              className="text-sm font-medium"
              style={{ color: theme.palette[2] }}
            >
              Shouts
            </span>
          </div>
          <span
            className="text-xs"
            style={{ color: `${theme.palette[2]}60` }}
          >
            {shouts.length} total
          </span>
        </div>

        {/* Shout Items */}
        <div className="divide-y" style={{ borderColor: `${theme.palette[2]}08` }}>
          {displayShouts.map((shout, index) => (
            <CompactShoutItem
              key={shout.id}
              shout={shout}
              theme={theme}
              handle={handle}
              isLast={index === displayShouts.length - 1 && remainingCount <= 0}
            />
          ))}
        </div>

        {/* View More */}
        {remainingCount > 0 && (
          <a
            href={`/${handle}#shouts`}
            className="flex items-center justify-center gap-1 px-3 py-2.5 text-xs font-medium transition-colors hover:bg-black/5"
            style={{ color: theme.palette[3] }}
          >
            View {remainingCount} more shout{remainingCount > 1 ? 's' : ''}
            <ChevronRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </motion.div>
  );
};

const CompactShoutItem = ({ shout, theme }) => {
  const textContent = removeImgurUrls(shout.content);
  const truncatedContent = textContent.length > 80 
    ? textContent.slice(0, 80) + '...' 
    : textContent;

  return (
    <div className="px-3 py-2.5 flex items-start gap-2.5">
      {/* Avatar */}
      <div className="relative w-6 h-6 flex-shrink-0">
        <Image
          src={shout.user?.image || '/placeholder.png'}
          alt={shout.user?.name || shout.user?.handle}
          fill
          className={`object-cover ${
            shout.user?.profilePictureShape === 'square' ? 'rounded' : 'rounded-full'
          }`}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className="text-xs font-medium truncate"
            style={{ color: theme.palette[2] }}
          >
            {shout.user?.name || shout.user?.handle}
          </span>
          <span
            className="text-[10px]"
            style={{ color: `${theme.palette[2]}50` }}
          >
            {formatDistanceToNow(new Date(shout.createdAt), { addSuffix: true })}
          </span>
        </div>
        <p
          className="text-xs mt-0.5 line-clamp-2"
          style={{ color: `${theme.palette[2]}90` }}
        >
          {truncatedContent}
        </p>
      </div>

      {/* Likes */}
      {shout.likes > 0 && (
        <div
          className="flex items-center gap-0.5 text-[10px] flex-shrink-0"
          style={{ color: `${theme.palette[2]}60` }}
        >
          <Heart className="w-3 h-3" />
          {shout.likes}
        </div>
      )}
    </div>
  );
};

// Single Featured Layout
const SingleFeaturedLayout = ({ shouts, user, theme, isOwner, handle }) => {
  const featuredShout = shouts[0]; // Most recent shout
  if (!featuredShout) return null;

  const textContent = removeImgurUrls(featuredShout.content);
  const imgurUrls = extractImgurUrls(featuredShout.content);
  const hasImage = imgurUrls.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="mb-8"
    >
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: theme.palette[1],
          border: `1px solid ${theme.palette[2]}10`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10">
              <Image
                src={featuredShout.user?.image || '/placeholder.png'}
                alt={featuredShout.user?.name || featuredShout.user?.handle}
                fill
                className={`object-cover ${
                  featuredShout.user?.profilePictureShape === 'square'
                    ? 'rounded-lg'
                    : 'rounded-full'
                }`}
              />
            </div>
            <div>
              <p
                className="text-sm font-medium leading-tight"
                style={{ color: theme.palette[2] }}
              >
                {featuredShout.user?.name || featuredShout.user?.handle}
              </p>
              <p
                className="text-xs"
                style={{ color: `${theme.palette[2]}60` }}
              >
                {formatDistanceToNow(new Date(featuredShout.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Share button */}
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/shout/${featuredShout.id}`);
            }}
            className="p-2 rounded-lg transition-colors hover:bg-black/5"
            style={{ color: `${theme.palette[2]}60` }}
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Featured Image */}
        {hasImage && (
          <div className="relative w-full aspect-video bg-black/5">
            <Image
              src={getImgurImageUrl(imgurUrls[0])}
              alt=""
              fill
              className="object-cover"
            />
          </div>
        )}

        {/* Content */}
        <div className="p-3">
          <p
            className="text-sm whitespace-pre-wrap"
            style={{ color: theme.palette[2] }}
          >
            {textContent.length > 200 ? textContent.slice(0, 200) + '...' : textContent}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: `${theme.palette[2]}10` }}>
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-1 text-xs"
                style={{ color: `${theme.palette[2]}70` }}
              >
                <Heart className={`w-4 h-4 ${featuredShout.hasLiked ? 'fill-current text-red-500' : ''}`} />
                <span>{featuredShout.likes || 0}</span>
              </div>
            </div>

            {shouts.length > 1 && (
              <a
                href={`/${handle}#shouts`}
                className="text-xs font-medium flex items-center gap-1"
                style={{ color: theme.palette[3] }}
              >
                View all {shouts.length} shouts
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Helper functions
const extractImgurUrls = (text) => {
  const imgurRegex = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.match(imgurRegex) || [];
};

const getImgurImageUrl = (url) => {
  if (url.match(/\.(jpg|jpeg|png|gif)$/i)) {
    return url;
  }
  const id = url.split('/').pop();
  return `https://i.imgur.com/${id}.jpg`;
};

const removeImgurUrls = (text) => {
  const imgurRegex = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.replace(imgurRegex, '').trim();
};

export default ShoutsLayout;
