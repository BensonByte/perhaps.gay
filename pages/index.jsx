/* eslint-disable @next/next/no-img-element */
import MailQuestion from '@/components/utils/github-star';
import { GithubIcon, GlobeIcon, TwitterIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Balancer from 'react-wrap-balancer';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  BsCheckCircleFill,
  BsShieldFill,
  BsStarFill,
  BsAwardFill,
  BsEye,
  BsPerson,
} from 'react-icons/bs';

// Dynamically import the demo modal with no SSR
const DemoModal = dynamic(() => import('@/components/shared/demo-modal'), {
  ssr: false,
});

const Home = () => {
  const session = useSession();
  const isAuthenticated = session.status === 'authenticated' ? true : false;
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [domain, setDomain] = useState('');
  const [showAllCreators, setShowAllCreators] = useState(false);

  // Replace separate queries with combined query
  const { data: combinedData } = useQuery({
    queryKey: ['homeData'],
    queryFn: async () => {
      const response = await axios.get('/api/popular-creators');
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const stats = combinedData?.stats;
  const popularCreators = combinedData?.popularCreators;

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="home"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Head>
          <title>{domain} | A free link in bio tool</title>
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1, maximum-scale=1"
          />

          {/* <!-- Open Graph (OG) meta tags --> */}
          <meta property="og:url" content="https://vibez.lol" />
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content="The free link in bio tool" />
          <meta property="og:title" content="The free link in bio tool" />
          <meta
            property="og:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />
          <meta property="og:image" content="https://vibez.lol/og.png" />

          {/* <!-- Twitter Card meta tags --> */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:site" content="@inactiveben" />
          <meta name="twitter:creator" content="@inactiveben" />
          <meta property="twitter:domain" content="vibez.lol" />
          <meta property="twitter:url" content="https://vibez.lol" />
          <meta name="twitter:title" content="The free link in bio tool" />
          <meta
            name="twitter:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />
          <meta name="twitter:image" content="https://vibez.lol/og.png" />
          <meta
            name="twitter:image:alt"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- LinkedIn meta tags --> */}
          <meta
            property="og:linkedin:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:linkedin:title"
            content="The free link in bio tool"
          />
          <meta
            property="og:linkedin:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- Facebook meta tags --> */}
          <meta
            property="og:facebook:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:facebook:title"
            content="The free link in bio tool"
          />
          <meta
            property="og:facebook:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- Instagram meta tags --> */}
          <meta
            property="og:instagram:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:instagram:title"
            content="The free link in bio tool"
          />
          <meta
            property="og:instagram:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- Pinterest meta tags --> */}
          <meta
            property="og:pinterest:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:pinterest:title"
            content="The free link in bio tool"
          />
          <meta
            property="og:pinterest:description"
            content="A free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* CSS animations for floating blobs */}
          <style jsx global>{`
            @keyframes float-slow {
              0% {
                transform: translate(0, 0) rotate(0deg);
              }
              25% {
                transform: translate(10px, 10px) rotate(2deg);
              }
              50% {
                transform: translate(0, 20px) rotate(0deg);
              }
              75% {
                transform: translate(-10px, 10px) rotate(-2deg);
              }
              100% {
                transform: translate(0, 0) rotate(0deg);
              }
            }

            @keyframes float-medium {
              0% {
                transform: translate(0, 0) rotate(0deg);
              }
              33% {
                transform: translate(-15px, 15px) rotate(-3deg);
              }
              66% {
                transform: translate(15px, 5px) rotate(3deg);
              }
              100% {
                transform: translate(0, 0) rotate(0deg);
              }
            }

            @keyframes float-fast {
              0% {
                transform: translate(0, 0) rotate(0deg);
              }
              20% {
                transform: translate(8px, -8px) rotate(2deg);
              }
              40% {
                transform: translate(8px, 8px) rotate(4deg);
              }
              60% {
                transform: translate(-8px, 8px) rotate(2deg);
              }
              80% {
                transform: translate(-8px, -8px) rotate(0deg);
              }
              100% {
                transform: translate(0, 0) rotate(0deg);
              }
            }

            @keyframes pulse-size {
              0% {
                transform: scale(1);
              }
              50% {
                transform: scale(1.05);
              }
              100% {
                transform: scale(1);
              }
            }

            .blob-animation-slow {
              animation: float-slow 20s ease-in-out infinite;
            }

            .blob-animation-medium {
              animation: float-medium 15s ease-in-out infinite;
            }

            .blob-animation-fast {
              animation: float-fast 12s ease-in-out infinite;
            }

            .pulse-animation {
              animation: pulse-size 8s ease-in-out infinite;
            }

            /* Fix for descenders in text */
            .hero-title {
              padding-bottom: 0.1em;
              display: inline-block;
              text-decoration-skip-ink: none;
              vertical-align: top;
              box-decoration-break: clone;
              -webkit-box-decoration-break: clone;
              line-height: 1.1;
              padding-top: 0.1em;
              margin-bottom: 0.1em;
              text-rendering: geometricPrecision;
              font-optical-sizing: auto;
              font-kerning: normal;
            }

            h1,
            h2,
            h3,
            .text-balance {
              text-wrap: balance;
              hanging-punctuation: first;
            }
          `}</style>
        </Head>

        <div className="min-h-screen bg-white relative overflow-hidden">
          {/* Enhanced background with grid and gradient effects */}
          <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center bg-repeat opacity-70" />

          {/* Animated colorful gradient blobs */}
          <div className="absolute top-0 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl blob-animation-slow"></div>
          <div className="absolute top-40 -right-40 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl blob-animation-medium"></div>
          <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-emerald-500/20 rounded-full blur-3xl blob-animation-fast pulse-animation"></div>
          <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl blob-animation-medium delay-1000"></div>

          <div className="relative">
            {/* Navigation - Updated with modern styling */}
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="relative z-20 flex items-center justify-between px-4 py-4 sm:py-6 mx-auto max-w-7xl sm:px-6"
            >
              <Link
                className="flex items-center gap-2 font-bold text-base sm:text-xl"
                href="/"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.3,
                    type: 'spring',
                    stiffness: 260,
                    damping: 20,
                  }}
                  className="h-[30px] w-[30px] sm:h-[35px] sm:w-[35px] bg-slate-900 rounded-xl shadow-lg relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-600 to-purple-600 opacity-90"></div>
                </motion.div>
                <h3 className="lg:block">{domain}</h3>
              </Link>

              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <Link
                  className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-sm bg-slate-900 border rounded-xl text-white w-[100px] sm:w-[116px] h-[32px] sm:h-[35px] justify-center font-semibold transition-all duration-200 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 relative overflow-hidden group"
                  href="/admin"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative z-10">
                    {isAuthenticated ? 'Admin' : 'Login'}
                  </span>
                </Link>
              </motion.div>
            </motion.nav>

            {/* Hero Section - Updated with modern styling */}
            <div className="flex flex-col justify-center min-h-[calc(100vh-80px)] px-4 mx-auto max-w-7xl sm:px-6 relative z-10 -mt-6 sm:-mt-10">
              {/* Free Forever Badge - Updated with admin styling */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  type: 'spring',
                  stiffness: 100,
                  damping: 15,
                }}
                className="flex justify-center mb-6 sm:mb-8"
              >
                <Link
                  className="group inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-sm bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl text-gray-700 w-[160px] sm:w-[180px] h-[32px] sm:h-[35px] justify-center transition-all duration-200 hover:scale-[1.01] hover:bg-white focus:outline-none focus:ring-2 focus:ring-gray-200 focus:ring-offset-2 shadow-sm hover:shadow"
                  href="/register"
                >
                  <MailQuestion />
                  <span className="font-medium">Free Forever</span>
                </Link>
              </motion.div>

              {/* Hero Text - Updated with admin-like styling */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-center px-2 sm:px-0"
              >
                <div className="relative">
                  <motion.h1
                    className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 relative z-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      delay: 0.2,
                      type: 'spring',
                      stiffness: 50,
                      damping: 20,
                    }}
                  >
                    <Balancer>
                      <span className="hero-title block leading-tight mb-1">
                        One link to
                      </span>
                      <span className="hero-title block bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-500 relative z-10 py-1 pb-3 leading-none">
                        share everything
                      </span>
                    </Balancer>
                  </motion.h1>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.4,
                    type: 'spring',
                    stiffness: 50,
                    damping: 20,
                  }}
                  className="max-w-md mx-auto mt-4 text-base text-gray-600 sm:text-lg md:text-xl md:max-w-3xl relative z-10 leading-relaxed"
                >
                  <Balancer>
                    {domain} is a free link in bio tool that helps you easily
                    manage your links, transforming your online presence.
                  </Balancer>
                </motion.p>

                {/* Stats - Updated with modern cards */}
                <div className="flex items-center justify-center gap-5 mt-10 flex-wrap relative z-10">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.6,
                      ease: [0.21, 0.45, 0.46, 1],
                    }}
                    whileHover={{
                      y: -5,
                      transition: { duration: 0.2, ease: 'easeOut' },
                    }}
                    className="flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-slate-200 px-5 py-3 rounded-xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="bg-purple-100 p-1.5 rounded-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-4 h-4 text-purple-600"
                      >
                        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                        <path
                          fillRule="evenodd"
                          d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span className="font-semibold text-slate-900 relative z-10">
                      {stats?.totalViews?.toLocaleString() || '0'}
                    </span>
                    <span className="text-gray-600 relative z-10">
                      total views
                    </span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.7,
                      ease: [0.21, 0.45, 0.46, 1],
                    }}
                    whileHover={{
                      y: -5,
                      transition: { duration: 0.2, ease: 'easeOut' },
                    }}
                    className="flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-slate-200 px-5 py-3 rounded-xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="bg-blue-100 p-1.5 rounded-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-4 h-4 text-blue-600"
                      >
                        <path
                          fillRule="evenodd"
                          d="M19.902 4.098a3.75 3.75 0 00-5.304 0l-4.5 4.5a3.75 3.75 0 001.035 6.037.75.75 0 01-.646 1.353 5.25 5.25 0 01-1.449-8.45l4.5-4.5a5.25 5.25 0 117.424 7.424l-1.757 1.757a.75.75 0 11-1.06-1.06l1.757-1.757a3.75 3.75 0 000-5.304zm-7.389 4.267a.75.75 0 011-.353 5.25 5.25 0 011.449 8.45l-4.5 4.5a5.25 5.25 0 11-7.424-7.424l1.757-1.757a.75.75 0 111.06 1.06l-1.757 1.757a3.75 3.75 0 105.304 5.304l4.5-4.5a3.75 3.75 0 00-1.035-6.037.75.75 0 01-.354-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <span className="font-semibold text-slate-900 relative z-10">
                      {stats?.totalLinks?.toLocaleString() || '0'}
                    </span>
                    <span className="text-gray-600 relative z-10">
                      total links
                    </span>
                  </motion.div>
                </div>
              </motion.div>

              {/* CTA Buttons - Updated with admin-like styling */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.9,
                  type: 'spring',
                  stiffness: 50,
                  damping: 15,
                }}
                className="flex justify-center mt-12 relative z-10"
              >
                <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md mx-auto">
                  <motion.span
                    whileHover={{
                      scale: 1.03,
                      boxShadow:
                        '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex w-full"
                  >
                    <Link
                      href="/register"
                      className="w-full py-4 px-8 bg-slate-900 text-white rounded-xl font-medium text-lg transition-all hover:bg-slate-800 shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 flex justify-center items-center relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-90 group-hover:opacity-100 transition-opacity"></div>
                      <span className="relative z-10">Get started</span>
                    </Link>
                  </motion.span>
                  <motion.span
                    whileHover={{
                      scale: 1.03,
                      boxShadow:
                        '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex w-full"
                  >
                    <button
                      onClick={() => setShowDemoModal(true)}
                      className="w-full py-4 px-8 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium text-lg transition-all hover:bg-gray-50 flex justify-center items-center gap-2 hover:shadow-md relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="relative z-10">View demo</span>
                    </button>
                  </motion.span>
                </div>
              </motion.div>
            </div>

            {/* Popular Creators Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-24 px-4 mx-auto max-w-7xl sm:px-6 relative z-10"
            >
              <div className="text-center mb-10">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                  className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900"
                >
                  Featured Creators
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="mt-3 text-slate-600 max-w-2xl mx-auto text-base sm:text-lg"
                >
                  Check out some of our most popular creators
                  <span className="text-sm align-super">1</span>
                </motion.p>
              </div>

              {/* Popular Creators Grid */}
              <div className="flex flex-col items-center">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto w-full px-4 sm:px-6">
                  {!combinedData || combinedData.popularCreators === undefined
                    ? // Show 6 skeleton loaders when loading or on error
                      Array(6)
                        .fill(null)
                        .map((_, index) => (
                          <motion.div
                            key={`skeleton-${index}`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                            className="block p-4 bg-white rounded-2xl border border-slate-200 shadow-sm h-[180px] w-full relative overflow-hidden"
                          >
                            <div className="animate-pulse flex flex-col h-full">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
                                <div className="flex-1">
                                  <div className="h-4 bg-slate-200 rounded w-24 mb-2"></div>
                                  <div className="h-3 bg-slate-200 rounded w-16"></div>
                                </div>
                              </div>
                              <div className="mt-3 flex-1">
                                <div className="h-8 bg-slate-200 rounded w-full"></div>
                              </div>
                              <div className="flex items-center justify-center gap-8 mt-auto pt-2">
                                <div className="h-3 bg-slate-200 rounded w-20"></div>
                                <div className="h-4 w-px bg-slate-200"></div>
                                <div className="h-3 bg-slate-200 rounded w-24"></div>
                              </div>
                            </div>
                          </motion.div>
                        ))
                    : combinedData.popularCreators
                        ?.slice(0, showAllCreators ? 6 : 3)
                        .map((creator, index) =>
                          creator ? (
                            <motion.div
                              key={creator.handle}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              whileHover={{ y: -5, scale: 1.02 }}
                              transition={{ duration: 0.2 }}
                              className="w-full"
                            >
                              <Link
                                href={`/${creator.handle}`}
                                className="block p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 group relative overflow-hidden h-[180px] w-full"
                              >
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative h-full flex flex-col">
                                  <div className="flex items-center gap-3 flex-shrink-0">
                                    <div className="relative w-12 h-12 flex-shrink-0">
                                      <Image
                                        src={
                                          creator.image || '/default-avatar.png'
                                        }
                                        alt={creator.name || creator.handle}
                                        fill
                                        className={`object-cover ${
                                          creator.profilePictureShape ===
                                          'circle'
                                            ? 'rounded-full'
                                            : creator.profilePictureShape ===
                                              'square'
                                            ? 'rounded-none'
                                            : 'rounded-full'
                                        }`}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1 flex-wrap">
                                        <h3 className="font-semibold text-slate-900 truncate max-w-[120px]">
                                          {creator.name || creator.handle}
                                        </h3>
                                        <div className="flex items-center gap-0.5 flex-shrink-0">
                                          {creator.isVerified && (
                                            <BsCheckCircleFill className="text-blue-500 w-4 h-4" />
                                          )}
                                          {creator.isStaff && (
                                            <BsShieldFill className="text-blue-500 w-4 h-4" />
                                          )}
                                          {creator.isPartner && (
                                            <BsStarFill className="text-purple-500 w-4 h-4" />
                                          )}
                                          {creator.isEarlySupporter && (
                                            <BsAwardFill className="text-amber-500 w-4 h-4" />
                                          )}
                                        </div>
                                      </div>
                                      <p className="text-sm text-slate-500 truncate">
                                        @{creator.handle}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="mt-3 flex-1 relative">
                                    <p className="text-sm text-slate-600 line-clamp-2 absolute inset-0">
                                      {creator.bio || 'No bio yet'}
                                    </p>
                                  </div>
                                  <div className="flex items-center justify-center text-sm text-slate-500 mt-auto pt-2 flex-shrink-0 w-full">
                                    <div className="flex items-center gap-4 sm:gap-6">
                                      <div className="flex items-center gap-1 whitespace-nowrap">
                                        <BsEye className="w-4 h-4 flex-shrink-0" />
                                        <span className="truncate">
                                          {creator.totalViews.toLocaleString()}{' '}
                                          views
                                        </span>
                                      </div>
                                      <div className="h-4 w-px bg-slate-200 flex-shrink-0"></div>
                                      <div className="flex items-center gap-1 whitespace-nowrap">
                                        <BsPerson className="w-4 h-4 flex-shrink-0" />
                                        <span className="truncate">
                                          {creator.followers >= 1000000
                                            ? `${(
                                                creator.followers / 1000000
                                              ).toFixed(1)}M`
                                            : creator.followers >= 1000
                                            ? `${Math.floor(
                                                creator.followers / 1000
                                              )}K`
                                            : creator.followers.toLocaleString()}{' '}
                                          followers
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </motion.div>
                          ) : (
                            <motion.div
                              key={`skeleton-${index}`}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.2 }}
                              className="block p-4 bg-white rounded-2xl border border-slate-200 shadow-sm h-[180px] w-full relative overflow-hidden"
                            >
                              <div className="animate-pulse flex flex-col h-full">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
                                  <div className="flex-1">
                                    <div className="h-4 bg-slate-200 rounded w-24 mb-2"></div>
                                    <div className="h-3 bg-slate-200 rounded w-16"></div>
                                  </div>
                                </div>
                                <div className="mt-3 flex-1">
                                  <div className="h-8 bg-slate-200 rounded w-full"></div>
                                </div>
                                <div className="flex items-center justify-center gap-8 mt-auto pt-2">
                                  <div className="h-3 bg-slate-200 rounded w-20"></div>
                                  <div className="h-4 w-px bg-slate-200"></div>
                                  <div className="h-3 bg-slate-200 rounded w-24"></div>
                                </div>
                              </div>
                            </motion.div>
                          )
                        )}
                </div>

                {popularCreators?.length > 3 && (
                  <div className="mt-6 flex flex-col items-center gap-2">
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                      onClick={() => setShowAllCreators(!showAllCreators)}
                      className="px-6 py-2 text-sm font-medium text-slate-700 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <span className="relative z-10 flex items-center gap-2">
                        {showAllCreators ? (
                          <>
                            Show less
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="w-4 h-4"
                            >
                              <path
                                fillRule="evenodd"
                                d="M14.77 12.79a.75.75 0 01-1.06-.02L10 8.832 6.29 12.77a.75.75 0 11-1.08-1.04l4.25-4.5a.75.75 0 011.08 0l4.25 4.5a.75.75 0 01-.02 1.06z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </>
                        ) : (
                          <>
                            View more
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="w-4 h-4"
                            >
                              <path
                                fillRule="evenodd"
                                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </>
                        )}
                      </span>
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Screenshot Section - Redesigned with modern styling */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="relative mt-16 sm:mt-24 mb-20 sm:mb-32"
            >
              {/* Colorful background elements */}
              <div className="absolute inset-x-0 top-40 bottom-0 bg-gradient-to-b from-slate-50 via-slate-100 to-slate-900/90 -z-10" />
              <div className="absolute left-1/4 top-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -z-10 blob-animation-medium"></div>
              <div className="absolute right-1/4 bottom-40 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl -z-10 blob-animation-slow"></div>

              <div className="text-center mb-10">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.9 }}
                  className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700"
                >
                  Beautiful, customizable profiles
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1 }}
                  className="mt-3 text-slate-700 max-w-2xl mx-auto text-base sm:text-lg"
                >
                  A powerful link in bio tool that puts you in control of your
                  online presence
                </motion.p>
              </div>

              <div className="px-4 mx-auto max-w-6xl sm:px-6">
                <motion.div
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 1,
                    delay: 1.1,
                    type: 'spring',
                    stiffness: 40,
                    damping: 20,
                  }}
                  className="overflow-hidden rounded-2xl shadow-xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50"
                >
                  <div className="p-2 bg-slate-50 border-b flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <div className="mx-auto text-xs text-slate-500 font-medium">
                      {domain}/admin
                    </div>
                  </div>
                  <Image
                    className="w-full"
                    src="/assets/new_shot.png"
                    alt="App screenshot"
                    height={700}
                    width={1200}
                    priority
                  />
                </motion.div>
              </div>

              <div className="flex justify-center mt-12">
                <motion.a
                  href="/register"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.2 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="inline-flex items-center gap-2 text-white px-5 py-3 rounded-xl font-medium relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-purple-500 transition-colors duration-300"></div>
                  <span className="relative z-10">Get your profile</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="relative z-10"
                  >
                    <path
                      d="M6.00156 13.4016L4.60156 12.0016L8.60156 8.00156L4.60156 4.00156L6.00156 2.60156L11.4016 8.00156L6.00156 13.4016Z"
                      fill="currentColor"
                    />
                  </svg>
                </motion.a>
              </div>
            </motion.div>
          </div>

          {/* Footer - Redesigned with modern styling */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="bg-slate-900 pt-16 pb-12 relative overflow-hidden"
          >
            {/* Grid background effect */}
            <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-repeat opacity-10" />

            {/* Glow effect */}
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/30 rounded-full blur-3xl blob-animation-slow"></div>
            <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-sky-500/20 rounded-full blur-3xl blob-animation-medium"></div>
            <div className="absolute top-1/3 left-1/3 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl blob-animation-fast pulse-animation"></div>

            <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8 relative">
              {/* Logo and social section */}
              <div className="flex flex-col md:flex-row md:justify-between items-center mb-12 gap-8">
                <div className="flex flex-col items-center md:items-start">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-[35px] w-[35px] bg-white rounded-xl shadow-sm relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-600 to-purple-600 opacity-90"></div>
                    </div>
                    <h3 className="text-white font-bold text-xl">{domain}</h3>
                  </div>
                  <p className="text-gray-400 text-sm max-w-xs text-center md:text-left">
                    The free link in bio tool that helps you share everything in
                    one place.
                  </p>
                </div>

                <div className="flex flex-col items-center md:items-end gap-4">
                  <div className="flex items-center gap-3">
                    <a
                      href="https://x.com/InactiveBen"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter"
                      className="bg-white/10 p-2.5 rounded-full text-white hover:bg-white/20 transition-colors duration-200"
                    >
                      <TwitterIcon className="w-5 h-5" />
                    </a>
                    <a
                      href="https://github.com/BensonByte"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="bg-white/10 p-2.5 rounded-full text-white hover:bg-white/20 transition-colors duration-200"
                    >
                      <GithubIcon className="w-5 h-5" />
                    </a>
                    <a
                      href={`https://${domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Website"
                      className="bg-white/10 p-2.5 rounded-full text-white hover:bg-white/20 transition-colors duration-200"
                    >
                      <GlobeIcon className="w-5 h-5" />
                    </a>
                  </div>
                  <Link
                    href="/register"
                    className="text-sm font-medium text-white bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-200"
                  >
                    Get Started
                  </Link>
                </div>
              </div>

              {/* Links section */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12 mb-16">
                {/* Product */}
                <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
                    Product
                  </h3>
                  <ul className="space-y-3">
                    <li>
                      <Link
                        href="/admin"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Features
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/onboarding/upgrade"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Pricing
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/admin"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Dashboard
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Company */}
                <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
                    Company
                  </h3>
                  <ul className="space-y-3">
                    <li>
                      <Link
                        href="/about"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        About
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/support"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Support
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/appeals"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Appeals
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Legal */}
                <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
                    Legal
                  </h3>
                  <ul className="space-y-3">
                    <li>
                      <Link
                        href="/privacy"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Privacy Policy
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/terms"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Terms of Service
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/returns"
                        className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                      >
                        Refund Policy
                        <span className="translate-x-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-150">
                          →
                        </span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex flex-col gap-2 w-full sm:w-auto">
                  <p className="text-gray-500 text-xs text-center sm:text-left">
                    <span className="text-sm">1 - </span> Popular profiles may
                    include fan accounts of celebrities who have not personally
                    signed up. These profiles are curated based on engagement
                    and views, but may not be officially affiliated with the
                    celebrity.
                  </p>
                  <p className="text-gray-500 text-sm">
                    &copy; {new Date().getFullYear()} {domain}. All rights
                    reserved.
                  </p>
                </div>
                <p className="text-gray-500 text-sm flex items-center gap-1">
                  Made with
                  <span className="text-red-400 animate-pulse">❤️</span>
                  by{' '}
                  <a
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                    target="_blank"
                    rel="noopener noreferrer"
                    href="https://twitter.com/InactiveBen"
                  >
                    @InactiveBen
                  </a>
                </p>
              </div>
            </div>
          </motion.footer>
        </div>
      </motion.div>
      <DemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
      />
    </AnimatePresence>
  );
};

export default Home;
