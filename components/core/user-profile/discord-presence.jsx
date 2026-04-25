import { motion } from 'framer-motion';
import useDiscordPresence, { getStatusColor, getStatusLabel } from '@/hooks/useDiscordPresence';
import Image from 'next/image';

// Activity type icons/labels
const ACTIVITY_TYPES = {
  0: 'Playing',
  1: 'Streaming',
  2: 'Listening to',
  3: 'Watching',
  4: '', // Custom Status
  5: 'Competing in',
};

const DiscordPresence = ({ discordId, theme, bodyFont }) => {
  const { data, isLoading, error } = useDiscordPresence(discordId);

  if (isLoading) {
    return (
      <div className="animate-pulse flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: `${theme.palette[2]}08` }}>
        <div className="w-10 h-10 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-200 rounded w-24" />
          <div className="h-2 bg-gray-200 rounded w-32" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return null; // Silently fail - don't show anything if Lanyard fails
  }

  const { discord_status, discord_user, activities, listening_to_spotify, spotify } = data;
  
  // Get the main activity (skip custom status which is type 4)
  const mainActivity = activities?.find(a => a.type !== 4);
  const customStatus = activities?.find(a => a.type === 4);
  
  const statusColor = getStatusColor(discord_status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: `${theme.palette[2]}06`,
        border: `1px solid ${theme.palette[2]}10`,
      }}
    >
      {/* Header - Discord user info */}
      <div className="flex items-center gap-3 p-3">
        {/* Avatar with status indicator */}
        <div className="relative">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
            {discord_user?.avatar ? (
              <Image
                src={`https://cdn.discordapp.com/avatars/${discord_user.id}/${discord_user.avatar}.${discord_user.avatar.startsWith('a_') ? 'gif' : 'png'}?size=64`}
                alt={discord_user.username}
                width={40}
                height={40}
                className="object-cover"
              />
            ) : (
              <div 
                className="w-full h-full flex items-center justify-center text-white text-sm font-medium"
                style={{ backgroundColor: '#5865F2' }}
              >
                {discord_user?.username?.[0]?.toUpperCase() || 'D'}
              </div>
            )}
          </div>
          {/* Status dot */}
          <div
            className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2"
            style={{
              backgroundColor: statusColor,
              borderColor: theme.palette[0],
            }}
          />
        </div>

        {/* User info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="font-medium text-sm truncate"
              style={{ color: theme.palette[2], fontFamily: bodyFont }}
            >
              {discord_user?.global_name || discord_user?.username}
            </span>
            <span
              className="text-xs px-1.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${statusColor}20`,
                color: statusColor,
                fontFamily: bodyFont,
              }}
            >
              {getStatusLabel(discord_status)}
            </span>
          </div>
          {customStatus?.state && (
            <p
              className="text-xs truncate mt-0.5"
              style={{ color: `${theme.palette[2]}70`, fontFamily: bodyFont }}
            >
              {customStatus.emoji?.name && `${customStatus.emoji.name} `}
              {customStatus.state}
            </p>
          )}
        </div>

        {/* Discord logo */}
        <svg
          className="w-5 h-5 flex-shrink-0"
          viewBox="0 0 127.14 96.36"
          fill={`${theme.palette[2]}40`}
        >
          <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
        </svg>
      </div>

      {/* Spotify Activity */}
      {listening_to_spotify && spotify && (
        <div
          className="flex items-center gap-3 px-3 py-2.5 border-t"
          style={{ borderColor: `${theme.palette[2]}10` }}
        >
          {/* Album art */}
          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
            {spotify.album_art_url ? (
              <Image
                src={spotify.album_art_url}
                alt={spotify.album}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#1DB954] flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                </svg>
              </div>
            )}
            {/* Spotify icon overlay */}
            <div className="absolute bottom-0.5 right-0.5 w-4 h-4 bg-[#1DB954] rounded-full flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
          </div>

          {/* Song info */}
          <div className="flex-1 min-w-0">
            <p
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: '#1DB954', fontFamily: bodyFont }}
            >
              Listening to Spotify
            </p>
            <p
              className="text-sm font-medium truncate mt-0.5"
              style={{ color: theme.palette[2], fontFamily: bodyFont }}
            >
              {spotify.song}
            </p>
            <p
              className="text-xs truncate"
              style={{ color: `${theme.palette[2]}70`, fontFamily: bodyFont }}
            >
              by {spotify.artist}
            </p>
          </div>
        </div>
      )}

      {/* Game/Other Activity (only show if not listening to Spotify) */}
      {!listening_to_spotify && mainActivity && (
        <div
          className="flex items-center gap-3 px-3 py-2.5 border-t"
          style={{ borderColor: `${theme.palette[2]}10` }}
        >
          {/* Activity icon */}
          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
            {mainActivity.assets?.large_image ? (
              <Image
                src={
                  mainActivity.assets.large_image.startsWith('mp:external')
                    ? mainActivity.assets.large_image.replace('mp:external/', 'https://media.discordapp.net/external/')
                    : `https://cdn.discordapp.com/app-assets/${mainActivity.application_id}/${mainActivity.assets.large_image}.png`
                }
                alt={mainActivity.name}
                fill
                className="object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: theme.palette[3] }}
              >
                <span className="text-white text-lg font-bold">
                  {mainActivity.name?.[0]?.toUpperCase() || '?'}
                </span>
              </div>
            )}
          </div>

          {/* Activity info */}
          <div className="flex-1 min-w-0">
            <p
              className="text-xs font-medium uppercase tracking-wide"
              style={{ color: theme.palette[3], fontFamily: bodyFont }}
            >
              {ACTIVITY_TYPES[mainActivity.type] || 'Playing'}
            </p>
            <p
              className="text-sm font-medium truncate mt-0.5"
              style={{ color: theme.palette[2], fontFamily: bodyFont }}
            >
              {mainActivity.name}
            </p>
            {(mainActivity.details || mainActivity.state) && (
              <p
                className="text-xs truncate"
                style={{ color: `${theme.palette[2]}70`, fontFamily: bodyFont }}
              >
                {mainActivity.details || mainActivity.state}
              </p>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default DiscordPresence;
