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
import {
  BsGlobe,
  BsCheckCircleFill,
  BsShieldFill,
  BsStarFill,
  BsAwardFill,
  BsVolumeUp,
  BsVolumeMute,
  BsEye,
} from 'react-icons/bs';
import AdultContentModal from '@/components/core/user-profile/adult-content-modal';
import PromoBanner from '@/components/core/user-profile/promo-banner';
import {
  STAFF_HANDLES,
  PARTNER_HANDLES,
  EARLY_SUPPORTER_HANDLES,
  VERIFIED_HANDLES,
} from '@/utils/constants';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import ReportAlert from '@/components/shared/alerts/report-alert';
import Shouts from '@/components/core/user-profile/shouts';
import { useSession } from 'next-auth/react';
import { HANDLE_REDIRECTS } from '@/utils/constants';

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

  // Check for handle redirect first
  useEffect(() => {
    if (handle && HANDLE_REDIRECTS[handle]) {
      window.location.href = HANDLE_REDIRECTS[handle];
      return;
    }
  }, [handle]);

  const [mounted, setMounted] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);
  const [showAdultModal, setShowAdultModal] = useState(false);
  const [showRedirectWarning, setShowRedirectWarning] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(100);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [domain, setDomain] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [player, setPlayer] = useState(null);
  const playerRef = useRef(null);
  const playerReadyRef = useRef(false);
  const { data: session } = useSession();
  const [viewRecorded, setViewRecorded] = useState(false);

  const { data: user, isLoading: isLoadingUser } = useQuery(
    ['user', handle],
    async () => {
      const response = await axios.get(`/api/users/${handle}`);

      // Handle special redirects
      if (response.data.isSpecialRedirect && response.data.redirectUrl) {
        router.push(response.data.redirectUrl);
        return null;
      }

      // Only increment view if not the profile owner
      if (session?.user?.id !== response.data.id) {
        try {
          const viewResponse = await axios.post(`/api/users/${handle}/view`);
          // Update the user data with new view count
          return {
            ...response.data,
            totalViews: viewResponse.data.totalViews,
          };
        } catch (error) {
          console.error('Failed to record view:', error);
        }
      }
      return response.data;
    },
    {
      enabled: !!handle,
      staleTime: 1000 * 60 * 5, // Cache for 5 minutes
      refetchOnWindowFocus: false,
    }
  );

  useEffect(() => {
    setMounted(true);
    // Get the current domain
    setDomain(window.location.host);
    // Check if user is on mobile
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
  }, []);

  // Separate effect for YouTube player initialization
  useEffect(() => {
    if (!user?.musicUrl) return;

    let playerInstance = null;

    const loadYouTubeAPI = () => {
      return new Promise((resolve) => {
        if (window.YT && window.YT.Player) {
          resolve();
          return;
        }

        window.onYouTubeIframeAPIReady = () => {
          resolve();
        };

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
      });
    };

    const initializePlayer = async () => {
      try {
        await loadYouTubeAPI();

        const videoId = user.musicUrl.split('v=')[1]?.split('&')[0];
        if (!videoId) return;

        if (player) {
          player.destroy();
        }

        // Different configuration for mobile
        const playerConfig = {
          width: '1',
          height: '1',
          videoId: videoId,
          playerVars: {
            autoplay: isMobile ? 0 : 1, // Don't autoplay on mobile
            controls: 0,
            disablekb: 1,
            enablejsapi: 1,
            loop: 1,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            mute: 1,
            playlist: videoId,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              playerReadyRef.current = true;
              setPlayerReady(true);
              setPlayer(event.target);
              event.target.setVolume(volume);

              // On mobile, we don't auto-start
              if (!isMobile) {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              // Handle mobile playback states
              if (event.data === window.YT.PlayerState.PLAYING) {
                setPlayerLoaded(true);
              } else if (
                event.data === window.YT.PlayerState.PAUSED ||
                event.data === window.YT.PlayerState.ENDED
              ) {
                // On mobile, if playback stops, try to resume if not muted
                if (isMobile && !isMuted && playerReadyRef.current) {
                  setTimeout(() => {
                    event.target.playVideo();
                  }, 1000);
                }
              }
            },
            onError: (error) => {
              console.error('YouTube player error:', error);
              playerReadyRef.current = false;
              setPlayerReady(false);
            },
          },
        };

        playerInstance = new window.YT.Player('youtube-player', playerConfig);
      } catch (error) {
        console.error('Failed to initialize YouTube player:', error);
        playerReadyRef.current = false;
        setPlayerReady(false);
      }
    };

    initializePlayer();

    return () => {
      playerReadyRef.current = false;
      if (playerInstance) {
        playerInstance.destroy();
      }
      if (player) {
        player.destroy();
      }
      setPlayer(null);
      setPlayerReady(false);
      setPlayerLoaded(false);
    };
  }, [user?.musicUrl, isMobile]); // Add isMobile to dependencies

  // Use the data from the consolidated request
  const links = user?.links || [];
  const socialLinks = user?.socialLinks || [];
  const shouts = user?.shouts || [];

  // Show redirect warning if user has a redirectUrl set
  useEffect(() => {
    if (user?.redirectUrl) {
      setShowRedirectWarning(true);
    } else {
      setShowRedirectWarning(false);
    }
  }, [user]);

  const handleRedirectConfirm = () => {
    setShowRedirectWarning(false);
    // Small delay to show "Redirecting..." message
    setTimeout(() => {
      if (user?.redirectUrl) {
        window.location.href = user.redirectUrl;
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

  // Function to handle volume change
  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    try {
      if (player && playerReadyRef.current) {
        player.setVolume(newVolume);
        if (newVolume === 0) {
          player.mute();
          setIsMuted(true);
        } else if (isMuted) {
          player.unMute();
          setIsMuted(false);
        }
      }
    } catch (error) {
      console.error('Failed to change volume:', error);
    }
  };

  // Function to handle mute toggle
  const handleMuteToggle = () => {
    try {
      if (!player || !playerReadyRef.current) {
        console.log('Player not ready yet');
        return;
      }

      const newMutedState = !isMuted;
      setIsMuted(newMutedState);

      if (newMutedState) {
        player.mute();
        if (isMobile) {
          player.pauseVideo();
        }
      } else {
        player.unMute();
        player.playVideo();
        player.setVolume(volume);

        // For mobile, we need to explicitly start playback
        if (isMobile) {
          // Small delay to ensure unmute happens first
          setTimeout(() => {
            player.playVideo();
          }, 100);
        }
      }

      if (!playerLoaded) {
        setPlayerLoaded(true);
      }
    } catch (error) {
      console.error('Failed to toggle mute:', error);
    }
  };

  // Check if the current user is the profile owner
  const isOwner = session?.user?.id === user?.id;

  if (!mounted) return null;

  if (isLoadingUser) {
    return (
      <div className="fixed inset-0 bg-black/90 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white mt-4 text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <NotFound handle={handle} />;
  }

  // Redirect to suspended page if account is suspended
  if (user.isSuspended) {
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
  if (user.isAdultContent && !hasConsented) {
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

  const theme = user.themePalette || {
    name: 'Light',
    palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8'],
  };

  const buttonStyle = user.buttonStyle || 'rounded-md';

  const featuredLinks = links?.filter(
    (link) => link.isFeatured && !link.archived && !link.isSocial
  );
  const regularLinks = links?.filter(
    (link) => !link.isFeatured && !link.archived && !link.isSocial
  );

  return (
    <>
      <Head>
        <title>
          {user?.name || user?.handle} | {domain}
        </title>
        <meta
          name="description"
          content={user.bio || `Check out ${user.name || user.handle}'s links`}
        />
        <meta
          property="og:image"
          content={user.image || '/default-avatar.png'}
        />
        {/* Load custom fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Source+Sans+Pro:wght@400;600;700&family=Gochi+Hand&family=Lato:wght@400;700&family=Raleway:wght@400;500;700&family=Oswald:wght@400;500;700&family=Nunito:wght@400;500;700&family=Merriweather:wght@400;700&family=Ubuntu:wght@400;500;700&family=Quicksand:wght@400;500;700&family=Josefin+Sans:wght@400;500;700&family=Pacifico&family=Dancing+Script:wght@400;700&family=Comfortaa:wght@400;700&family=Righteous&display=swap"
          rel="stylesheet"
        />

        {/* Custom scrollbar styles based on user theme */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
          /* Custom scrollbar for the profile page */
          body::-webkit-scrollbar {
            width: 10px;
            height: 10px;
          }
          
          body::-webkit-scrollbar-track {
            background: ${theme.palette[2]}80;
          }
          
          body::-webkit-scrollbar-thumb {
            background: ${theme.palette[3]}90;
            border-radius: 6px;
            transition: all 0.2s ease;
          }
          
          body::-webkit-scrollbar-thumb:hover {
            background: ${theme.palette[3]};
          }
          
          /* For Firefox */
          html {
            scrollbar-width: thin;
            scrollbar-color: ${theme.palette[0]}90 ${theme.palette[1]}80;
          }
        `,
          }}
        />
      </Head>

      {/* Redirect Warning Dialog */}
      <AlertDialog.Root
        open={showRedirectWarning}
        onOpenChange={setShowRedirectWarning}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-6 w-[90vw] max-w-[500px] shadow-xl z-50">
            <AlertDialog.Title className="text-xl font-semibold text-gray-900 mb-2">
              External Redirect
            </AlertDialog.Title>
            <AlertDialog.Description className="text-gray-600 mb-6">
              You are about to be redirected to:
              <div className="mt-2 p-3 bg-gray-50 rounded-lg break-all">
                <span className="font-medium text-gray-900">
                  {user.redirectUrl}
                </span>
              </div>
              <div className="mt-4 flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p>
                  Please note that you are leaving Trackly. We are not
                  responsible for external websites.
                </p>
              </div>
            </AlertDialog.Description>
            <div className="flex gap-3 justify-end">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={handleRedirectCancel}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  onClick={handleRedirectConfirm}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Continue to Site
                </button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>

      {/* YouTube Player */}
      {user.musicUrl && (
        <>
          <style jsx>{`
            /* Custom slider styles */
            input[type='range'] {
              -webkit-appearance: none;
              appearance: none;
              background: transparent;
              cursor: pointer;
              width: 100px;
              margin: 0;
            }

            /* Track styles */
            input[type='range']::-webkit-slider-runnable-track {
              background: rgba(255, 255, 255, 0.2);
              height: 3px;
              border-radius: 1.5px;
            }

            input[type='range']::-moz-range-track {
              background: rgba(255, 255, 255, 0.2);
              height: 3px;
              border-radius: 1.5px;
            }

            /* Thumb styles */
            input[type='range']::-webkit-slider-thumb {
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

            input[type='range']::-moz-range-thumb {
              border: none;
              border-radius: 50%;
              background-color: white;
              height: 12px;
              width: 12px;
              transition: all 0.2s ease;
            }

            /* Hover effects */
            input[type='range']:hover::-webkit-slider-thumb {
              box-shadow: 0 0 0 8px rgba(255, 255, 255, 0.1);
            }

            input[type='range']:hover::-moz-range-thumb {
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

          {/* YouTube Player Container */}
          <div
            id="youtube-player"
            className="fixed opacity-0 pointer-events-none"
            style={{ zIndex: -1 }}
          ></div>

          {/* Music Control Button with Volume Slider */}
          <div className="fixed bottom-4 right-4 z-50">
            {/* Volume Slider */}
            <div
              className={`absolute bottom-0 right-0 pb-14 transition-all duration-300 ease-in-out transform ${
                showVolumeSlider && playerLoaded && playerReady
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
                if (
                  e.target === e.currentTarget ||
                  e.target.tagName === 'svg' ||
                  e.target.tagName === 'path'
                ) {
                  if (playerReady) {
                    setShowVolumeSlider(!showVolumeSlider);
                  }
                }
                handleMuteToggle();
              }}
              className={`bg-black/80 text-white p-3 rounded-full shadow-lg hover:bg-black/90 transition-all duration-200 backdrop-blur-sm ${
                !playerReady ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={!playerReady}
              aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            >
              {isMuted ? (
                <BsVolumeMute className="w-5 h-5" />
              ) : (
                <BsVolumeUp className="w-5 h-5" />
              )}
            </button>
          </div>
        </>
      )}

      <div
        className="min-h-screen w-full relative"
        style={{
          backgroundColor: theme.palette[0],
          backgroundImage: user.backgroundImage
            ? `url(${user.backgroundImage})`
            : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          // Add CSS variables for theme colors that can be accessed by the iframe
          '--theme-primary': theme.palette[0],
          '--theme-secondary': theme.palette[1],
          '--theme-text': theme.palette[2],
          '--theme-accent': theme.palette[3],
        }}
      >
        {/* Add a semi-transparent overlay if background image exists */}
        {user.backgroundImage && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: `${theme.palette[0]}dd`, // Add semi-transparency to theme color
              backdropFilter: 'blur(2px)',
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
              className="text-center mb-8 relative"
            >
              {/* Add views counter in top right */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="absolute top-0 right-0 flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg"
                style={{
                  backgroundColor: `${theme.palette[2]}10`,
                  color: theme.palette[2],
                  fontFamily: user.bodyFont || 'Inter',
                }}
              >
                <BsEye className="w-4 h-4" />
                <span>{user.totalViews?.toLocaleString() || '0'}</span>
              </motion.div>

              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative w-32 h-32 mx-auto mb-4"
              >
                <style jsx global>{`
                  .profile-image-container {
                    width: 100%;
                    height: 100%;
                    position: relative;
                    overflow: hidden;
                  }
                `}</style>
                <div className="profile-image-container">
                  <Image
                    src={user.image || '/default-avatar.png'}
                    alt={user.name || user.handle}
                    fill
                    className={`object-cover border-4 ${
                      user.profilePictureShape === 'circle'
                        ? 'rounded-full'
                        : user.profilePictureShape === 'square'
                        ? 'rounded-none'
                        : 'rounded-full' // default to circle if not set
                    }`}
                    style={{
                      borderColor: `${theme.palette[3]}40`,
                      objectFit: 'cover',
                      objectPosition: 'center',
                    }}
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-center gap-2"
              >
                <h1
                  className="text-3xl font-bold"
                  style={{
                    color: theme.palette[2],
                    fontFamily: user.headingFont || 'Inter',
                  }}
                >
                  {user.name || user.handle}
                </h1>
                <div className="flex items-center gap-2">
                  {STAFF_HANDLES.includes(handle) && user.isStaff && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="relative group"
                    >
                      <BsShieldFill className="text-blue-500 text-2xl" />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                        Staff
                      </div>
                    </motion.div>
                  )}
                  {PARTNER_HANDLES.includes(handle) && user.isPartner && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="relative group"
                    >
                      <BsStarFill className="text-purple-500 text-2xl" />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                        Partner
                      </div>
                    </motion.div>
                  )}
                  {EARLY_SUPPORTER_HANDLES.includes(handle) &&
                    user.isEarlySupporter && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                        className="relative group"
                      >
                        <BsAwardFill className="text-amber-500 text-2xl" />
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                          Early Supporter
                        </div>
                      </motion.div>
                    )}
                  {VERIFIED_HANDLES.includes(handle) && user.isVerified && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="relative group"
                    >
                      <BsCheckCircleFill className="text-blue-500 text-2xl" />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Verified Profile
                      </div>
                    </motion.div>
                  )}
                  {user.isPro && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: 'spring' }}
                      className="relative group"
                    >
                      <div
                        className="bg-gradient-to-r from-amber-400 to-yellow-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md hover:shadow-lg transition-shadow"
                        style={{
                          fontFamily: `"${user.headingFont}", sans-serif`,
                        }}
                      >
                        PRO
                      </div>
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl backdrop-blur-sm">
                        This user is a Pro Member.
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {user.pronouns &&
                user.pronouns !== 'prefer_not_to_say' &&
                !user.isCompany && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg mb-2"
                    style={{
                      color: `${theme.palette[2]}99`,
                      fontFamily: user.bodyFont || 'Inter',
                    }}
                  >
                    {Array.isArray(user.pronouns)
                      ? user.pronouns.join(' • ')
                      : user.pronouns.split('|').join(' • ')}
                  </motion.p>
                )}

              {user.isCompany && user.companyName && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg mb-2"
                  style={{
                    color: `${theme.palette[2]}99`,
                    fontFamily: user.bodyFont || 'Inter',
                  }}
                >
                  {user.companyName}
                </motion.p>
              )}

              {user.bio && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="max-w-lg mx-auto mb-4"
                  style={{
                    color: `${theme.palette[2]}CC`,
                    fontFamily: user.bodyFont || 'Inter',
                  }}
                >
                  {user.bio}
                </motion.p>
              )}
              {/* Social Links */}
              {links?.some((link) => link.isSocial && !link.archived) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="flex flex-wrap justify-center gap-3 mb-8"
                >
                  {links
                    .filter((link) => link.isSocial && !link.archived)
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
            {!user.hasPurchasedPro && (
              <PromoBanner
                theme={theme}
                headingFont={user.headingFont}
                bodyFont={user.bodyFont}
              />
            )}

            {/* Shouts */}
            {shouts?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <h2
                  className="text-2xl font-bold mb-4"
                  style={{
                    color: theme.palette[2],
                    fontFamily: user.headingFont || 'Inter',
                  }}
                >
                  Shouts
                </h2>
                <Shouts
                  shouts={shouts}
                  user={session?.user}
                  theme={theme}
                  isOwner={isOwner}
                  handle={handle}
                />
              </motion.div>
            )}

            {/* Featured Links */}
            {links?.filter((link) => !link.isSocial && !link.archived).length >
              0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <h2
                  className="text-2xl font-bold mb-4"
                  style={{
                    color: theme.palette[2],
                    fontFamily: user.headingFont || 'Inter',
                  }}
                >
                  Links
                </h2>
                <div className="grid gap-4">
                  {links
                    .filter((link) => !link.isSocial && !link.archived)
                    .map((link) => (
                      <LinkCard
                        key={link.id}
                        title={link.title}
                        url={link.url}
                        theme={theme}
                        buttonStyle={buttonStyle}
                        isFeatured={link.isFeatured}
                        registerClicks={() => handleRegisterClick(link.id)}
                        headingFont={user.headingFont}
                        bodyFont={user.bodyFont}
                      />
                    ))}
                </div>
              </motion.div>
            )}

            {/* Contact Information Section */}
            {user?.contactInfo &&
              (user.contactInfo.email ||
                user.contactInfo.phone ||
                user.contactInfo.location ||
                user.contactInfo.website) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="mb-8"
                >
                  <h2
                    className="text-2xl font-bold mb-4"
                    style={{
                      color: theme.palette[2],
                      fontFamily: user.headingFont || 'Inter',
                    }}
                  >
                    Contact
                  </h2>
                  <ContactInfo
                    contactInfo={user.contactInfo}
                    theme={theme}
                    headingFont={user.headingFont}
                    bodyFont={user.bodyFont}
                  />
                </motion.div>
              )}

            <motion.footer
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-12 pb-8 flex flex-col items-center gap-4"
            >
              <AlertDialog.Root>
                <AlertDialog.Trigger asChild>
                  <button
                    className="text-sm py-2 px-4 rounded-lg transition-all duration-200 hover:opacity-80"
                    style={{
                      backgroundColor: `${theme.palette[2]}15`,
                      color: theme.palette[2],
                      border: `1px solid ${theme.palette[2]}20`,
                      fontFamily: user.bodyFont || 'Inter',
                    }}
                  >
                    Report Profile
                  </button>
                </AlertDialog.Trigger>
                <ReportAlert handle={user.handle} />
              </AlertDialog.Root>
            </motion.footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
