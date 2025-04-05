/* eslint-disable @next/next/no-img-element */
import LinkCard from '@/components/core/user-profile/links-card';
import * as Avatar from '@radix-ui/react-avatar';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState, useRef } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import useUser from '@/hooks/useUser';
import Loader from '@/components/utils/loading-spinner';
import NotFound from '@/components/utils/not-found';
import useLinks from '@/hooks/useLinks';
import Script from 'next/script';
import { SocialCards } from '@/components/core/user-profile/social-cards';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import Announcements from '@/components/core/user-profile/announcements';
import ContactInfo from '@/components/core/user-profile/contact-info';
import { BsGlobe, BsCheckCircleFill, BsShieldFill, BsStarFill, BsAwardFill, BsVolumeUp, BsVolumeMute } from 'react-icons/bs';
import AdultContentModal from '@/components/core/user-profile/adult-content-modal';
import PromoBanner from '@/components/core/user-profile/promo-banner';
import { STAFF_HANDLES, PARTNER_HANDLES, EARLY_SUPPORTER_HANDLES, VERIFIED_HANDLES } from '@/utils/constants';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import * as AlertDialog from '@radix-ui/react-alert-dialog';

// Fetch functions
const fetchUser = async (handle) => {
  const { data } = await axios.get(`/api/users/${handle}`);
  return data;
};

const fetchLinks = async (handle) => {
  const { data } = await axios.get(`/api/users/${handle}/links`);
  return data;
};

const fetchAnnouncements = async (userId) => {
  const { data } = await axios.get(`/api/announcements?userId=${userId}`);
  return data;
};

const ProfilePage = () => {
  const router = useRouter();
  const { handle } = router.query;
  const [mounted, setMounted] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);
  const [showAdultModal, setShowAdultModal] = useState(false);
  const [showRedirectWarning, setShowRedirectWarning] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(100);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const playerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get user data using the existing useUser hook
  const { data: fetchedUser, isLoading } = useQuery({
    queryKey: ['users', handle],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/users/${handle}`);
        return response.data;
      } catch (error) {
        if (error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!handle,
  });

  // Show redirect warning if user has a redirectUrl set
  useEffect(() => {
    if (fetchedUser?.redirectUrl) {
      setShowRedirectWarning(true);
    } else {
      setShowRedirectWarning(false);
    }
  }, [fetchedUser]);

  const handleRedirectConfirm = () => {
    setShowRedirectWarning(false);
    // Small delay to show "Redirecting..." message
    setTimeout(() => {
      if (fetchedUser?.redirectUrl) {
        window.location.href = fetchedUser.redirectUrl;
      }
    }, 500);
  };

  const handleRedirectCancel = () => {
    window.close();
    // Fallback in case window.close() is blocked by the browser
    setTimeout(() => {
      router.push('/');
    }, 100);
  };

  // Get user's links using the existing useLinks hook
  const { data: userLinks } = useLinks(fetchedUser?.id);

  // Get announcements
  const { data: announcements } = useQuery(
    ['announcements', fetchedUser?.id],
    () => fetchAnnouncements(fetchedUser?.id),
    { enabled: !!fetchedUser?.id }
  );

  // Function to handle volume change
  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    // If volume is 0, mute the player, otherwise unmute
    setIsMuted(newVolume === 0);
    // Update YouTube player volume
    if (playerRef.current?.contentWindow) {
      playerRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'setVolume',
          args: [newVolume]
        }),
        '*'
      );
    }
  };

  // Function to handle mute toggle
  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    if (playerRef.current?.contentWindow) {
      playerRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: isMuted ? 'unMute' : 'mute',
          args: []
        }),
        '*'
      );
    }
  };

  if (!mounted) return null;
  
  // Show loading screen while checking handle
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white mt-4 text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Show NotFound with handle for non-existent users
  if (!fetchedUser) {
    return <NotFound handle={handle} />;
  }

  // Show redirect warning if there's a redirect URL
  if (fetchedUser?.redirectUrl) {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center">
        <div className="text-center">
          {showRedirectWarning ? (
            <AlertDialog.Root open={showRedirectWarning}>
              <AlertDialog.Trigger />
              <CustomAlert
                title="External Redirect Warning"
                desc={`${fetchedUser.name || fetchedUser.handle} has set their profile to redirect to:\n\n${fetchedUser.redirectUrl}`}
                action={handleRedirectConfirm}
                confirmMsg="Continue to Site"
                close={handleRedirectCancel}
              />
            </AlertDialog.Root>
          ) : (
            <p className="text-white mt-4 text-lg">Redirecting...</p>
          )}
        </div>
      </div>
    );
  }

  // Redirect to suspended page if account is suspended
  if (fetchedUser.isSuspended) {
    router.push(`/suspended?handle=${handle}`);
    return null;
  }

  const handleRegisterClick = async (linkId) => {
    try {
      await axios.post(`/api/links/${linkId}/click`);
      return true;
    } catch (error) {
      console.error('Failed to register click:', error);
      return false;
    }
  };

  // If adult content and no consent, show the modal
  if (fetchedUser.isAdultContent && !hasConsented) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AdultContentModal 
          isOpen={true}
          onClose={() => router.back()}
          onConfirm={() => setHasConsented(true)}
        />
      </div>
    );
  }

  const theme = fetchedUser.themePalette || {
    name: 'Light',
    palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8']
  };

  const buttonStyle = fetchedUser.buttonStyle || 'rounded-md';

  const featuredLinks = userLinks?.filter(link => link.isFeatured && !link.archived && !link.isSocial);
  const regularLinks = userLinks?.filter(link => !link.isFeatured && !link.archived && !link.isSocial);

  return (
    <>
      <Head>
        <title>{fetchedUser?.name || fetchedUser?.handle} | vibez.lol</title>
        <meta name="description" content={fetchedUser.bio || `Check out ${fetchedUser.name || fetchedUser.handle}'s links`} />
        <meta property="og:image" content={fetchedUser.image || '/default-avatar.png'} />
      </Head>

      {/* YouTube Player */}
      {fetchedUser.musicUrl && (
        <>
          <style jsx>{`
            /* Custom slider styles */
            input[type="range"] {
              -webkit-appearance: none;
              appearance: none;
              background: transparent;
              cursor: pointer;
              width: 100px;
              margin: 0;
            }

            /* Track styles */
            input[type="range"]::-webkit-slider-runnable-track {
              background: rgba(255, 255, 255, 0.2);
              height: 3px;
              border-radius: 1.5px;
            }

            input[type="range"]::-moz-range-track {
              background: rgba(255, 255, 255, 0.2);
              height: 3px;
              border-radius: 1.5px;
            }

            /* Thumb styles */
            input[type="range"]::-webkit-slider-thumb {
              -webkit-appearance: none;
              appearance: none;
              margin-top: -5px;
              background-color: white;
              height: 12px;
              width: 12px;
              border-radius: 50%;
              border: none;
              transition: all 0.2s ease;
            }

            input[type="range"]::-moz-range-thumb {
              border: none;
              border-radius: 50%;
              background-color: white;
              height: 12px;
              width: 12px;
              transition: all 0.2s ease;
            }

            /* Hover effects */
            input[type="range"]:hover::-webkit-slider-thumb {
              box-shadow: 0 0 0 8px rgba(255, 255, 255, 0.1);
            }

            input[type="range"]:hover::-moz-range-thumb {
              box-shadow: 0 0 0 8px rgba(255, 255, 255, 0.1);
            }

            /* Container for vertical slider */
            .vertical-slider-container {
              height: 120px;
              width: 40px;
              padding: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              position: relative;
            }

            /* Vertical slider */
            .vertical-slider {
              width: 90px;
              transform: rotate(-90deg);
              transform-origin: center;
              position: absolute;
              left: 50%;
              top: 50%;
              margin: 0;
              transform: translate(-50%, -50%) rotate(-90deg);
            }
          `}</style>

          <div className="fixed opacity-0 pointer-events-none" style={{ zIndex: -1 }}>
            <iframe
              ref={playerRef}
              width="1"
              height="1"
              src={`${fetchedUser.musicUrl.replace('watch?v=', 'embed/')}?autoplay=1&controls=0&mute=${isMuted ? 1 : 0}&enablejsapi=1&loop=1&playlist=${fetchedUser.musicUrl.split('v=')[1].split('&')[0]}&origin=${encodeURIComponent(window.location.origin)}`}
              allow="autoplay"
              title="Background Music"
              onLoad={() => {
                setPlayerReady(true);
                // Initialize volume after player is ready
                if (playerRef.current?.contentWindow) {
                  playerRef.current.contentWindow.postMessage(
                    JSON.stringify({
                      event: 'command',
                      func: 'setVolume',
                      args: [volume]
                    }),
                    '*'
                  );
                }
              }}
            />
          </div>
          
          {/* Music Control Button with Volume Slider */}
          {playerReady && (
            <div className="fixed bottom-4 right-4 z-50">
              {/* Volume Slider */}
              <div 
                className={`absolute bottom-0 right-0 pb-14 transition-all duration-300 ease-in-out transform ${
                  showVolumeSlider 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-black/80 backdrop-blur-sm rounded-full shadow-lg vertical-slider-container">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                    className="vertical-slider"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>

              {/* Mute/Unmute Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.target === e.currentTarget || e.target.tagName === 'svg' || e.target.tagName === 'path') {
                    setShowVolumeSlider(!showVolumeSlider);
                  }
                  handleMuteToggle();
                }}
                className="bg-black/80 text-white p-3 rounded-full shadow-lg hover:bg-black/90 transition-all duration-200 backdrop-blur-sm"
                aria-label={isMuted ? "Unmute music" : "Mute music"}
              >
                {isMuted ? (
                  <BsVolumeMute className="w-5 h-5" />
                ) : (
                  <BsVolumeUp className="w-5 h-5" />
                )}
              </button>
            </div>
          )}
        </>
      )}

      <div 
        className="min-h-screen w-full relative"
        style={{
          backgroundColor: theme.palette[0],
          backgroundImage: fetchedUser.backgroundImage ? `url(${fetchedUser.backgroundImage})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* Add a semi-transparent overlay if background image exists */}
        {fetchedUser.backgroundImage && (
          <div 
            className="absolute inset-0"
            style={{
              backgroundColor: `${theme.palette[0]}dd`, // Add semi-transparency to theme color
              backdropFilter: 'blur(2px)'
            }}
          />
        )}

        {/* Main content container with relative positioning to appear above overlay */}
        <div className="relative z-10">
          <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
            {/* Profile Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center mb-8"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-32 h-32 mx-auto mb-4"
              >
                <Image
                  src={fetchedUser.image || '/default-avatar.png'}
                  alt={fetchedUser.name || fetchedUser.handle}
                  fill
                  className="rounded-full object-cover border-4"
                  style={{ borderColor: `${theme.palette[3]}40` }}
                />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-center gap-2"
              >
                <h1
                  className="text-3xl font-bold"
                  style={{ color: theme.palette[2] }}
                >
                  {fetchedUser.name || fetchedUser.handle}
                </h1>
                <div className="flex items-center gap-2">
                  {STAFF_HANDLES.includes(handle) && fetchedUser.isStaff && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                      className="relative group"
                    >
                      <BsShieldFill 
                        className="text-blue-500 text-2xl" 
                      />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                      Staff
                      </div>
                    </motion.div>
                  )}
                  {PARTNER_HANDLES.includes(handle) && fetchedUser.isPartner && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                      className="relative group"
                    >
                      <BsStarFill 
                        className="text-purple-500 text-2xl" 
                      />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                      Partner
                      </div>
                    </motion.div>
                  )}
                  {EARLY_SUPPORTER_HANDLES.includes(handle) && fetchedUser.isEarlySupporter && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                      className="relative group"
                    >
                      <BsAwardFill 
                        className="text-amber-500 text-2xl" 
                      />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                        Early Supporter
                      </div>
                    </motion.div>
                  )}
                  {VERIFIED_HANDLES.includes(handle) && fetchedUser.isVerified && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: "spring" }}
                      className="relative group"
                    >
                      <BsCheckCircleFill 
                        className="text-blue-500 text-2xl" 
                      />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Verified Profile
                      </div>
                    </motion.div>
                  )}
                  {fetchedUser.isPro && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: "spring" }}
                      className="relative group"
                    >
                      <div className="bg-gradient-to-r from-amber-400 to-yellow-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md hover:shadow-lg transition-shadow">
                        PRO
                      </div>
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                        This user is a Pro Member.
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
              
              {fetchedUser.pronouns && 
               fetchedUser.pronouns !== 'prefer_not_to_say' && 
               !fetchedUser.isCompany && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg mb-2"
                  style={{ color: `${theme.palette[2]}99` }}
                >
                  {Array.isArray(fetchedUser.pronouns) 
                    ? fetchedUser.pronouns.join(' • ')
                    : fetchedUser.pronouns.split('|').join(' • ')}
                </motion.p>
              )}
              
              {fetchedUser.isCompany && fetchedUser.companyName && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg mb-2"
                  style={{ color: `${theme.palette[2]}99` }}
                >
                  {fetchedUser.companyName}
                </motion.p>
              )}
              
              {fetchedUser.bio && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="max-w-lg mx-auto mb-4"
                  style={{ color: `${theme.palette[2]}CC` }}
                >
                  {fetchedUser.bio}
                </motion.p>
              )}

              {/* Social Links */}
              {userLinks?.some(link => link.isSocial && !link.archived) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="flex flex-wrap justify-center gap-3 mb-8"
                >
                  {userLinks
                    .filter(link => link.isSocial && !link.archived)
                    .map((link) => (
                      <SocialCards
                        key={link.id}
                        title={link.title}
                        url={link.url}
                        color={theme.palette[2]}
                        registerClicks={() => handleRegisterClick(link.id)}
                      />
                    ))}
                </motion.div>
              )}
            </motion.div>

            {/* Show promo banner for non-PRO accounts */}
            {!fetchedUser.hasPurchasedPro && (
              <PromoBanner theme={theme} />
            )}

            {/* Shouts (formerly Announcements) */}
            {announcements?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <h2 
                  className="text-2xl font-bold mb-4"
                  style={{ color: theme.palette[2] }}
                >
                  Shouts
                </h2>
                <div className="space-y-4">
                  {announcements.map((announcement) => (
                    <div
                      key={announcement.id}
                      className="p-4 rounded-lg"
                      style={{ 
                        backgroundColor: `${theme.palette[1]}`,
                        border: `1px solid ${theme.palette[2]}20`
                      }}
                    >
                      <p style={{ color: theme.palette[2] }}>{announcement.content}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Contact Information Section */}
            {fetchedUser?.contactInfo && (fetchedUser.contactInfo.email || fetchedUser.contactInfo.phone || fetchedUser.contactInfo.location || fetchedUser.contactInfo.website) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mb-8"
              >
                <h2 
                  className="text-2xl font-bold mb-4"
                  style={{ color: theme.palette[2] }}
                >
                  Contact
                </h2>
                <div className="grid gap-4">
                  {fetchedUser.contactInfo.email && (
                    <a
                      href={`mailto:${fetchedUser.contactInfo.email}`}
                      className="flex items-center gap-3 p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                      style={{ 
                        backgroundColor: theme.palette[1],
                        color: theme.palette[2],
                        border: `1px solid ${theme.palette[2]}20`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.palette[2]}10` }}>
                          ✉️
                        </div>
                        <span className="font-medium">{fetchedUser.contactInfo.email}</span>
                      </div>
                    </a>
                  )}
                  {fetchedUser.contactInfo.phone && (
                    <a
                      href={`tel:${fetchedUser.contactInfo.phone}`}
                      className="flex items-center gap-3 p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                      style={{ 
                        backgroundColor: theme.palette[1],
                        color: theme.palette[2],
                        border: `1px solid ${theme.palette[2]}20`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.palette[2]}10` }}>
                          📞
                        </div>
                        <span className="font-medium">{fetchedUser.contactInfo.phone}</span>
                      </div>
                    </a>
                  )}
                  {fetchedUser.contactInfo.location && (
                    <div
                      className="flex items-center gap-3 p-4 rounded-xl"
                      style={{ 
                        backgroundColor: theme.palette[1],
                        color: theme.palette[2],
                        border: `1px solid ${theme.palette[2]}20`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.palette[2]}10` }}>
                          📍
                        </div>
                        <span className="font-medium">{fetchedUser.contactInfo.location}</span>
                      </div>
                    </div>
                  )}
                  {fetchedUser.contactInfo.website && (
                    <a
                      href={fetchedUser.contactInfo.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                      style={{ 
                        backgroundColor: theme.palette[1],
                        color: theme.palette[2],
                        border: `1px solid ${theme.palette[2]}20`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${theme.palette[2]}10` }}>
                          🌐
                        </div>
                        <span className="font-medium">{fetchedUser.contactInfo.website}</span>
                      </div>
                    </a>
                  )}
                </div>
              </motion.div>
            )}

            {/* Featured Links */}
            {featuredLinks?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <h2 
                  className="text-2xl font-bold mb-4"
                  style={{ color: theme.palette[2] }}
                >
                  Featured
                </h2>
                <div className="grid gap-4">
                  {featuredLinks.map((link, index) => (
                    <LinkCard
                      key={link.id}
                      url={link.url}
                      title={link.title}
                      buttonStyle={buttonStyle}
                      theme={{
                        accent: theme.palette[2],
                        secondary: theme.palette[1],
                        neutral: theme.palette[3]
                      }}
                      registerClicks={() => handleRegisterClick(link.id)}
                      index={index}
                      isFeatured={true}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Regular Links */}
            {regularLinks?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-8"
              >
                <h2 
                  className="text-2xl font-bold mb-4"
                  style={{ color: theme.palette[2] }}
                >
                  Links
                </h2>
                <div className="grid gap-4">
                  {regularLinks.map((link, index) => (
                    <LinkCard
                      key={link.id}
                      url={link.url}
                      title={link.title}
                      buttonStyle={buttonStyle}
                      theme={{
                        accent: theme.palette[2],
                        secondary: theme.palette[1],
                        neutral: theme.palette[3]
                      }}
                      registerClicks={() => handleRegisterClick(link.id)}
                      index={index}
                      isFeatured={false}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            <motion.footer
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-12 pb-8"
            >
              <a
                href="https://vibez.lol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm transition-colors"
                style={{ 
                  color: `${theme.palette[2]}99`,
                  ':hover': { color: theme.palette[2] }
                }}
              >
              </a>
            </motion.footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
