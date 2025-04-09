import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import {
  BsArrowLeft,
  BsShare,
  BsFlag,
  BsVolumeMute,
  BsVolumeUp,
} from 'react-icons/bs';
import Loader from '@/components/utils/loading-spinner';
import NotFound from '@/components/utils/not-found';
import { useState, useRef, useEffect } from 'react';
import ReportShoutAlert from '@/components/shared/alerts/report-shout-alert';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';

const ReactPlayer = dynamic(() => import('react-player/lazy'), { ssr: false });

const extractImgurUrls = (text) => {
  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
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
  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.replace(imgurRegex, '').trim();
};

export async function getServerSideProps({ params, req }) {
  try {
    // Get the protocol and host from the request for meta tags
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host;
    const baseUrl = `${protocol}://${host}`;

    // Use relative URL for API call
    const response = await axios.get(`/api/shouts/${params.id}`, {
      baseURL: baseUrl, // This ensures the request works in both development and production
      validateStatus: (status) => status < 500, // Consider only 500+ as errors
    });

    // Handle 404 and other client errors explicitly
    if (!response.data || response.status === 404) {
      console.warn(`Shout not found: ${params.id}`);
      return {
        notFound: true,
      };
    }

    const shout = response.data;

    // Ensure theme data is properly structured with fallback
    const defaultTheme = {
      name: 'Light',
      palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8'],
    };

    // Ensure user and themePalette exist
    if (!shout.user) {
      shout.user = {
        themePalette: defaultTheme,
      };
    } else if (!shout.user.themePalette) {
      shout.user.themePalette = defaultTheme;
    } else if (
      !Array.isArray(shout.user.themePalette.palette) ||
      shout.user.themePalette.palette.length !== 4
    ) {
      console.warn('Invalid theme palette structure, using default theme');
      shout.user.themePalette = defaultTheme;
    }

    return {
      props: {
        shout,
        baseUrl,
        host,
      },
    };
  } catch (error) {
    console.error(
      'Error fetching shout:',
      error?.response?.data || error.message
    );

    // Return 404 for any error to avoid showing error page to users
    return {
      notFound: true,
    };
  }
}

const ShoutPage = ({ shout, baseUrl, host }) => {
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(100);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [showReportAlert, setShowReportAlert] = useState(false);
  const [player, setPlayer] = useState(null);
  const playerRef = useRef(null);
  const playerReadyRef = useRef(false);

  // Update theme handling to be more robust
  const theme = {
    palette: shout?.user?.themePalette?.palette || [
      '#FFFFFF', // Light theme default
      '#F2F2F2',
      '#1F2937',
      '#6170F8',
    ],
  };

  // Ensure theme is properly initialized
  useEffect(() => {
    if (!shout?.user?.themePalette?.palette) {
      console.warn('Theme palette not found, using default theme');
    }
  }, [shout]);

  // Extract first image if present in the content
  const contentImages = extractImgurUrls(shout.content);
  const firstContentImage =
    contentImages.length > 0 ? getImgurImageUrl(contentImages[0]) : null;

  // Use content image if available, otherwise fallback to user's profile picture
  const ogImage =
    firstContentImage || shout.user.image || `${baseUrl}/default-avatar.png`;
  const title = `${shout.user.name || '@' + shout.user.handle} on Vibez.lol`;
  const description = shout.content; // Use full content
  const url = `${baseUrl}/shout/${shout.id}`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${shout.user.name || shout.user.handle}'s Shout`,
          text: shout.content,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    } catch (error) {
      // Ignore share/copy errors
    }
  };

  const handleReport = () => {
    setShowReportAlert(true);
  };

  // Separate effect for YouTube player initialization
  useEffect(() => {
    if (!shout.user.musicUrl) return;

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

        const videoId = shout.user.musicUrl.split('v=')[1]?.split('&')[0];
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
  }, [shout.user.musicUrl]);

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

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content="Vibez.lol" />
        <meta property="og:url" content={url} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:creator" content={`@${shout.user.handle}`} />
        <meta property="twitter:domain" content={host} />
        <meta property="twitter:url" content={url} />
      </Head>

      <div
        className="min-h-screen w-full relative"
        style={{
          backgroundColor: theme.palette[0],
          backgroundImage: shout.user.backgroundImage
            ? `url(${shout.user.backgroundImage})`
            : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* Add background overlay if background image exists */}
        {shout.user.backgroundImage && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: `${theme.palette[0]}dd`,
              backdropFilter: 'blur(2px)',
            }}
          />
        )}

        {/* YouTube Player */}
        {shout.user.musicUrl && (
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
                    onChange={(e) =>
                      handleVolumeChange(parseInt(e.target.value))
                    }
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

        {/* Main content */}
        <div className="relative z-10 max-w-lg mx-auto px-4 min-h-screen flex flex-col items-center justify-center">
          {/* Shout card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl w-full"
            style={{
              backgroundColor: theme.palette[1],
              border: `1px solid ${theme.palette[2]}20`,
            }}
          >
            <div className="flex items-center justify-between p-4">
              <Link
                href={`/${shout.user.handle}`}
                className="flex items-center gap-3"
              >
                <div className="relative w-10 h-10">
                  <Image
                    src={shout.user.image || '/default-avatar.png'}
                    alt={shout.user.name || shout.user.handle}
                    fill
                    className={`object-cover ${
                      shout.user.profilePictureShape === 'circle'
                        ? 'rounded-full'
                        : shout.user.profilePictureShape === 'square'
                        ? 'rounded-none'
                        : 'rounded-full'
                    }`}
                  />
                </div>
                <div>
                  <h3
                    className="font-semibold leading-none"
                    style={{
                      color: theme.palette[2],
                      fontFamily: shout.user.headingFont || 'Inter',
                    }}
                  >
                    {shout.user.name || shout.user.handle}
                  </h3>
                  <p
                    className="text-sm"
                    style={{
                      color: `${theme.palette[2]}99`,
                      fontFamily: shout.user.bodyFont || 'Inter',
                    }}
                  >
                    @{shout.user.handle}
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-2 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: `${theme.palette[2]}99` }}
                  aria-label="Share shout"
                >
                  <BsShare className="w-4 h-4" />
                </button>
                <button
                  onClick={handleReport}
                  className="p-2 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: `${theme.palette[2]}99` }}
                  aria-label="Report shout"
                >
                  <BsFlag className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-4 pb-4">
              <p
                className="whitespace-pre-wrap break-words text-[15px]"
                style={{
                  color: theme.palette[2],
                  fontFamily: shout.user.bodyFont || 'Inter',
                }}
              >
                {removeImgurUrls(shout.content)}
              </p>

              {/* Display imgur images if present */}
              {contentImages.map((url, index) => (
                <div key={index} className="mt-3 rounded-lg overflow-hidden">
                  <Image
                    src={getImgurImageUrl(url)}
                    alt="Shared image"
                    width={500}
                    height={300}
                    className="w-full h-auto"
                  />
                </div>
              ))}
            </div>

            <div
              className="px-4 pb-4"
              style={{
                color: `${theme.palette[2]}80`,
                fontFamily: shout.user.bodyFont || 'Inter',
              }}
            >
              <span className="text-sm">
                {formatDistanceToNow(new Date(shout.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </motion.div>

          {/* Back button */}
          <Link
            href={`/${shout.user.handle}`}
            className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity mt-6"
            style={{ color: theme.palette[2] }}
          >
            <BsArrowLeft className="w-4 h-4" />
            <span>Back to profile</span>
          </Link>
        </div>
      </div>

      <ReportShoutAlert
        isOpen={showReportAlert}
        onClose={() => setShowReportAlert(false)}
        shoutId={shout?.id}
        shoutContent={shout?.content}
        shoutUser={shout?.user?.handle}
      />
    </>
  );
};

export default ShoutPage;
