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
import { useState, useRef } from 'react';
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
    // Get the protocol and host from the request
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host;
    const baseUrl = `${protocol}://${host}`;

    // Fetch shout data
    const response = await axios.get(`${baseUrl}/api/shouts/${params.id}`);
    const shout = response.data;

    if (!shout) {
      return {
        notFound: true,
      };
    }

    return {
      props: {
        shout,
        baseUrl,
        host,
      },
    };
  } catch (error) {
    return {
      notFound: true,
    };
  }
}

const ShoutPage = ({ shout, baseUrl, host }) => {
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [showReportAlert, setShowReportAlert] = useState(false);
  const playerRef = useRef(null);

  const theme = {
    palette: shout?.user?.themePalette?.palette || [
      '#2A303C',
      '#242933',
      '#A6ADBB',
      '#6D68E6',
    ],
  };

  // Extract first image if present in the content
  const contentImages = extractImgurUrls(shout.content);
  const firstContentImage =
    contentImages.length > 0 ? getImgurImageUrl(contentImages[0]) : null;

  // Use content image if available, otherwise fallback to user's profile picture
  const ogImage =
    firstContentImage || shout.user.image || `${baseUrl}/default-avatar.png`;
  const title = `${shout.user.name || '@' + shout.user.handle} on LibreLinks`;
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

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (isMuted) {
      setVolume(0.5);
    } else {
      setVolume(0);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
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
        <meta property="og:site_name" content="LibreLinks" />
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

        {/* Music Player */}
        {shout.user.musicUrl && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-full p-2">
            <button
              onClick={toggleMute}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
              style={{ color: theme.palette[2] }}
            >
              {isMuted ? (
                <BsVolumeMute className="w-5 h-5" />
              ) : (
                <BsVolumeUp className="w-5 h-5" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 accent-current"
              style={{ color: theme.palette[2] }}
            />
            <div className="hidden">
              <ReactPlayer
                ref={playerRef}
                url={shout.user.musicUrl}
                playing={!isMuted}
                volume={volume}
                loop={true}
                width="0"
                height="0"
              />
            </div>
          </div>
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
