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
import { AlertTriangle, Eye, Volume2, VolumeX } from 'lucide-react';
import Image from 'next/image';
import Announcements from '@/components/core/user-profile/announcements';
import ContactInfo from '@/components/core/user-profile/contact-info';
import { BadgeGroup, ProBadge, BadgeIcon } from '@/components/ui/badge';
import ShareButton from '@/components/ui/share-button';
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

    // Load YouTube API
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

        // Destroy existing player if any
        if (player) {
          player.destroy();
        }

        playerInstance = new window.YT.Player('youtube-player', {
          width: '1',
          height: '1',
          videoId: videoId,
          playerVars: {
            autoplay: 1,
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
              // Ensure initial mute state is set
              if (isMuted) {
                event.target.mute();
              }
            },
            onStateChange: (event) => {
              // -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
              if (event.data === 1) {
                setPlayerLoaded(true);
              }
            },
            onError: (error) => {
              console.error('YouTube player error:', error);
              playerReadyRef.current = false;
              setPlayerReady(false);
            },
          },
        });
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
  }, [user?.musicUrl]);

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
      } else {
        player.unMute();
        player.playVideo();
        player.setVolume(volume);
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
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ backgroundColor: '#fafafa' }}
      >
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
          <p className="text-gray-500 mt-3 text-sm">Loading...</p>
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
          {domain} | {user?.name}
        </title>
        <meta
          name="description"
          content={user?.bio || `${user?.name}'s profile`}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Redirect Warning Dialog */}
      <AlertDialog.Root
        open={showRedirectWarning}
        onOpenChange={setShowRedirectWarning}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 w-[90vw] max-w-md shadow-2xl z-50">
            <AlertDialog.Title className="text-lg font-semibold text-gray-900">
              External Redirect
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-sm text-gray-600">
              You are about to be redirected to:
              <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100 break-all">
                <span className="text-sm font-medium text-gray-900">
                  {user.redirectUrl}
                </span>
              </div>
              <div className="mt-3 flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-100">
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>
                  Please note that you are leaving Trackly. We are not
                  responsible for external websites.
                </p>
              </div>
            </AlertDialog.Description>
            <div className="mt-5 flex gap-3 justify-end">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={handleRedirectCancel}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  onClick={handleRedirectConfirm}
                  className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Continue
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
            input[type='range'] {
              -webkit-appearance: none;
              appearance: none;
              background: transparent;
              cursor: pointer;
              width: 80px;
            }
            input[type='range']::-webkit-slider-runnable-track {
              background: rgba(255, 255, 255, 0.2);
              height: 3px;
              border-radius: 2px;
            }
            input[type='range']::-webkit-slider-thumb {
              -webkit-appearance: none;
              margin-top: -4px;
              background: white;
              height: 10px;
              width: 10px;
              border-radius: 50%;
            }
            .vertical-slider-container {
              height: 100px;
              width: 36px;
              padding: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .vertical-slider {
              width: 80px;
              transform: rotate(-90deg);
            }
          `}</style>

          <div
            id="youtube-player"
            className="fixed opacity-0 pointer-events-none"
            style={{ zIndex: -1 }}
          ></div>

          {/* Music Control */}
          <div className="fixed bottom-4 right-4 z-50">
            <div
              className={`absolute bottom-0 right-0 pb-12 transition-all duration-200 ${
                showVolumeSlider && playerLoaded && playerReady
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2 pointer-events-none'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-black/80 backdrop-blur rounded-full vertical-slider-container">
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
              className={`w-10 h-10 flex items-center justify-center bg-black/70 text-white rounded-full backdrop-blur transition-all ${
                !playerReady
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-black/80'
              }`}
              disabled={!playerReady}
              aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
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
          '--theme-primary': theme.palette[0],
          '--theme-secondary': theme.palette[1],
          '--theme-text': theme.palette[2],
          '--theme-accent': theme.palette[3],
        }}
      >
        {/* Background overlay */}
        {user.backgroundImage && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: `${theme.palette[0]}e6`,
              backdropFilter: 'blur(1px)',
            }}
          />
        )}

        {/* Share Button */}
        <div className="absolute top-4 right-4 z-20">
          <ShareButton
            url={`${
              typeof window !== 'undefined' ? window.location.origin : ''
            }/${handle}`}
            title={`Check out ${user?.name || handle}'s profile`}
          />
        </div>

        {/* Main content */}
        <div className="relative z-10">
          <div className="max-w-lg mx-auto px-5 py-16">
            {/* Profile Header */}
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
                  src={user.image || '/default-avatar.png'}
                  alt={user.name || user.handle}
                  fill
                  className={`object-cover ${
                    user.profilePictureShape === 'circle'
                      ? 'rounded-full'
                      : user.profilePictureShape === 'square'
                      ? 'rounded-lg'
                      : 'rounded-full'
                  }`}
                  style={{
                    border: `3px solid ${theme.palette[1]}`,
                  }}
                />
              </motion.div>

              {/* Name and badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="flex items-center justify-center gap-2 flex-wrap"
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
                  isEarlySupporter={
                    EARLY_SUPPORTER_HANDLES.includes(handle) &&
                    user.isEarlySupporter
                  }
                  isVerified={
                    VERIFIED_HANDLES.includes(handle) && user.isVerified
                  }
                  isPro={user.isPro}
                  variant="icon"
                  size="md"
                />
              </motion.div>

              {/* Pronouns or Company */}
              {user.pronouns &&
                user.pronouns !== 'prefer_not_to_say' &&
                !user.isCompany && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="text-sm mt-1"
                    style={{
                      color: `${theme.palette[2]}80`,
                      fontFamily: user.bodyFont || 'Inter',
                    }}
                  >
                    {Array.isArray(user.pronouns)
                      ? user.pronouns.join(' · ')
                      : user.pronouns.split('|').join(' · ')}
                  </motion.p>
                )}

              {user.isCompany && user.companyName && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className="text-sm mt-1"
                  style={{
                    color: `${theme.palette[2]}80`,
                    fontFamily: user.bodyFont || 'Inter',
                  }}
                >
                  {user.companyName}
                </motion.p>
              )}

              {/* Bio */}
              {user.bio && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="max-w-sm mx-auto mt-3 text-sm leading-relaxed"
                  style={{
                    color: `${theme.palette[2]}cc`,
                    fontFamily: user.bodyFont || 'Inter',
                  }}
                >
                  {user.bio}
                </motion.p>
              )}

              {/* Views */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
                className="flex items-center justify-center gap-1.5 mt-4"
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

              {/* Social Links */}
              {links?.some((link) => link.isSocial && !link.archived) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-wrap justify-center gap-3 mt-5"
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

            {/* Promo banner for non-PRO */}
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
            )}

            {/* Links */}
            {links?.filter((link) => !link.isSocial && !link.archived).length >
              0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="space-y-3"
              >
                {links
                  .filter((link) => !link.isSocial && !link.archived)
                  .map((link, index) => (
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
                      index={index}
                    />
                  ))}
              </motion.div>
            )}

            {/* Contact Information */}
            {user?.contactInfo &&
              (user.contactInfo.email ||
                user.contactInfo.phone ||
                user.contactInfo.location ||
                user.contactInfo.website) && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="mt-8"
                >
                  <ContactInfo
                    contactInfo={user.contactInfo}
                    theme={theme}
                    headingFont={user.headingFont}
                    bodyFont={user.bodyFont}
                  />
                </motion.div>
              )}

            {/* Footer */}
            <motion.footer
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center mt-16 pb-8 space-y-4"
            >
              <AlertDialog.Root>
                <AlertDialog.Trigger asChild>
                  <button
                    className="text-xs px-3 py-1.5 rounded-full transition-colors"
                    style={{
                      backgroundColor: `${theme.palette[2]}08`,
                      color: `${theme.palette[2]}60`,
                      fontFamily: user.bodyFont || 'Inter',
                    }}
                  >
                    Report Profile
                  </button>
                </AlertDialog.Trigger>
                <ReportAlert handle={user.handle} />
              </AlertDialog.Root>

              {/* Powered by - only for free users */}
              {!user.isPro && (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[11px] opacity-50 hover:opacity-70 transition-opacity"
                  style={{
                    color: theme.palette[2],
                    fontFamily: user.bodyFont || 'Inter',
                  }}
                >
                  <span>Create your own free page</span>
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>
              )}
            </motion.footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
