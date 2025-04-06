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

// Dynamically import the demo modal with no SSR
const DemoModal = dynamic(() => import('@/components/shared/demo-modal'), {
  ssr: false,
});

export const metadata = {
  title: 'vibez.lol',
  description:
    'vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence.',
};

const Home = () => {
  const session = useSession();
  const isAuthenticated = session.status === 'authenticated' ? true : false;
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [domain, setDomain] = useState('');

  const { data: stats } = useQuery({
    queryKey: ['totalStats'],
    queryFn: async () => {
      const response = await axios.get('/api/stats/total-stats');
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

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
          <title>vibez.lol | A free link in bio tool</title>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
          {/* <!-- Open Graph (OG) meta tags --> */}
          <meta property="og:url" content="https://vibez.lol/" />
          <meta property="og:url" content="https://vibez.lol/" />
          <meta property="og:url" content="https://www.vibez.lol/" />
          <meta property="og:type" content="website" />
          <meta
            property="og:site_name"
            content="vibez.lol - The free link in bio tool"
          />
          <meta property="og:title" content="vibez.lol" />
          <meta
            property="og:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />
          <meta
            property="og:image"
            itemprop="image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:image"
            itemprop="image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:image"
            itemprop="image"
            content="https://www.vibez.lol/og.png"
          />

          {/* <!-- Twitter Card meta tags --> */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:site" content="@urdadx" />
          <meta name="twitter:creator" content="@urdadx" />
          <meta
            property="twitter:domain"
            content="https://vibez.lol/"
          />
          <meta property="twitter:domain" content="https://vibez.lol/" />
          <meta property="twitter:domain" content="https://www.vibez.lol/" />
          <meta property="twitter:url" content="https://vibez.lol/" />
          <meta name="twitter:title" content="vibez.lol" />
          <meta
            name="twitter:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />
          <meta
            name="twitter:image"
            content="https://vibez.lol/og.png"
          />
          <meta name="twitter:image" content="https://vibez.lol/og.png" />
          <meta name="twitter:image" content="https://www.vibez.lol/og.png" />
          <meta
            data-rh="true"
            name="twitter:image:alt"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- LinkedIn meta tags --> */}
          <meta
            property="og:linkedin:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:linkedin:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:linkedin:image"
            content="https://www.vibez.lol/og.png"
          />
          <meta property="og:linkedin:title" content="vibez.lol" />
          <meta
            property="og:linkedin:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence." 
          />

          {/* <!-- Facebook meta tags --> */}
          <meta
            property="og:facebook:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:facebook:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:facebook:image"
            content="https://www.vibez.lol/og.png"
          />
          <meta property="og:facebook:title" content="vibez.lol" />
          <meta
            property="og:facebook:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- Instagram meta tags --> */}
          <meta
            property="og:instagram:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:instagram:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:instagram:image"
            content="https://www.vibez.lol/og.png"
          />
          <meta property="og:instagram:title" content="vibez.lol" />
          <meta
            property="og:instagram:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />

          {/* <!-- Pinterest meta tags --> */}
          <meta
            property="og:pinterest:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:pinterest:image"
            content="https://vibez.lol/og.png"
          />
          <meta
            property="og:pinterest:image"
            content="https://www.vibez.lol/og.png"
          />
          <meta property="og:pinterest:title" content="vibez.lol" />
          <meta
            property="og:pinterest:description"
            content="vibez.lol is a free link in bio tool that helps you easily manage your links, transforming your online presence."
          />
        </Head>

        <div className="min-h-screen bg-white">
          {/* Background pattern */}
          <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat" />
          
          <div className="relative">
            {/* Navigation */}
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="relative flex items-center justify-between px-4 py-4 sm:py-6 mx-auto max-w-7xl sm:px-6"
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
                    type: "spring",
                    stiffness: 260,
                    damping: 20
                  }}
                  className="h-[30px] w-[30px] sm:h-[35px] sm:w-[35px] bg-slate-900 rounded-xl shadow-lg" 
                />
                <h3 className="lg:block">{domain}</h3>
              </Link>

              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <Link
                  className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-sm bg-slate-900 border rounded-xl text-white w-[100px] sm:w-[116px] h-[32px] sm:h-[35px] justify-center font-semibold transition-all duration-200 hover:scale-[1.01] hover:shadow-lg"
                  href="/admin"
                >
                  {isAuthenticated ? 'Admin' : 'Login'}
                </Link>
              </motion.div>
            </motion.nav>

            {/* Hero Section */}
            <div className="px-4 mx-auto mt-8 sm:mt-16 max-w-7xl sm:px-6">
              {/* Free Forever Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="flex justify-center mb-6 sm:mb-8"
              >
                <a
                  className="group inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-sm bg-gray-50 border rounded-xl text-gray-500 w-[160px] sm:w-[180px] h-[32px] sm:h-[35px] justify-center transition-all duration-200 hover:scale-[1.01] hover:bg-gray-100"
                  href="/signup"
                >
                  <MailQuestion />
                  Free Forever
                </a>
              </motion.div>

              {/* Hero Text */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="text-center px-2 sm:px-0"
              >
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 md:text-5xl lg:text-6xl">
                  <Balancer>
                    <span className="block">One link to</span>
                    <span className="hero-title block">share everything</span>
                  </Balancer>
                </h1>

                {/* Stats */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 mt-4 text-gray-500 flex-wrap">
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.4 }}
                    className="flex items-center gap-1.5"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                      <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold text-sm sm:text-base">{stats?.totalViews?.toLocaleString() || '0'}</span>
                    <span className="text-sm sm:text-base">total views</span>
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                    className="flex items-center gap-1.5"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                      <path fillRule="evenodd" d="M19.902 4.098a3.75 3.75 0 00-5.304 0l-4.5 4.5a3.75 3.75 0 001.035 6.037.75.75 0 01-.646 1.353 5.25 5.25 0 01-1.449-8.45l4.5-4.5a5.25 5.25 0 117.424 7.424l-1.757 1.757a.75.75 0 11-1.06-1.06l1.757-1.757a3.75 3.75 0 000-5.304zm-7.389 4.267a.75.75 0 011-.353 5.25 5.25 0 011.449 8.45l-4.5 4.5a5.25 5.25 0 11-7.424-7.424l1.757-1.757a.75.75 0 111.06 1.06l-1.757 1.757a3.75 3.75 0 105.304 5.304l4.5-4.5a3.75 3.75 0 00-1.035-6.037.75.75 0 01-.354-1z" clipRule="evenodd" />
                    </svg>
                    <span className="font-semibold text-sm sm:text-base">{stats?.totalLinks?.toLocaleString() || '0'}</span>
                    <span className="text-sm sm:text-base">total links</span>
                  </motion.span>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.6 }}
                  className="max-w-md mx-auto mt-4 sm:mt-6 text-sm sm:text-base text-gray-500 sm:text-lg md:text-xl md:max-w-3xl px-4 sm:px-0"
                >
                  <Balancer>
                    vibez.lol is a free link in bio tool that helps you
                    easily manage your links, transforming your online presence.
                  </Balancer>
                </motion.p>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
                className="flex justify-center mt-6 sm:mt-8"
              >
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto px-4 sm:px-0">
                  <motion.span
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex rounded-xl shadow w-full sm:w-auto"
                  >
                    <Link legacyBehavior href="/register">
                      <a className="inline-flex items-center px-4 py-2 font-medium text-base sm:text-lg gradient-btn border border-transparent rounded-xl text-white w-full sm:w-[190px] h-[45px] sm:h-[50px] justify-center hover:shadow-lg transition-all duration-200">
                        Get started
                      </a>
                    </Link>
                  </motion.span>
                  <motion.span
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex rounded-xl w-full sm:w-auto"
                  >
                    <button
                      onClick={() => setShowDemoModal(true)}
                      className="inline-flex items-center px-4 py-2 font-medium text-base sm:text-lg border border-gray-200 rounded-xl text-gray-600 w-full sm:w-[190px] h-[45px] sm:h-[50px] justify-center hover:bg-gray-50 transition-all duration-200"
                    >
                      View demo
                    </button>
                  </motion.span>
                </div>
              </motion.div>
            </div>

            {/* Screenshot Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="relative mt-12 sm:mt-16"
            >
              <div className="absolute inset-0 flex flex-col" aria-hidden="true">
                <div className="flex-1" />
                <div className="flex-1 w-full bg-slate-900" />
              </div>
              <div className="px-4 mx-auto max-w-7xl sm:px-6">
                <Image
                  className="relative rounded-xl shadow-2xl"
                  src="/assets/new_shot.png"
                  alt="App screenshot"
                  height={700}
                  width={1200}
                  priority
                />
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 1 }}
            className="bg-slate-900"
          >
            <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
                {/* Company Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-[30px] w-[30px] bg-white rounded-xl" />
                    <h3 className="text-white font-bold text-lg">{domain}</h3>
                  </div>
                  <p className="text-gray-400 text-sm">
                    The free link in bio tool that helps you share everything in one place.
                  </p>
                  <div className="flex items-center gap-4">
                    <a
                      href="https://x.com/InactiveBen"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter"
                      className="text-gray-400 hover:text-emerald-500 transition-colors duration-200"
                    >
                      <TwitterIcon className="w-5 h-5" />
                    </a>
                    <a
                      href="https://github.com/BensonByte"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="text-gray-400 hover:text-emerald-500 transition-colors duration-200"
                    >
                      <GithubIcon className="w-5 h-5" />
                    </a>
                    <a
                      href={`https://${domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Website"
                      className="text-gray-400 hover:text-emerald-500 transition-colors duration-200"
                    >
                      <GlobeIcon className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* Product */}
                <div>
                  <h3 className="text-white font-semibold mb-4">Product</h3>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/admin" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Features
                      </Link>
                    </li>
                    <li>
                      <Link href="/onboarding/upgrade" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Pricing
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Company */}
                <div>
                  <h3 className="text-white font-semibold mb-4">Company</h3>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/support" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Support
                      </Link>
                    </li>
                    <li>
                      <Link href="/appeals" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Appeals
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Legal */}
                <div>
                  <h3 className="text-white font-semibold mb-4">Legal</h3>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/privacy" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link href="/terms" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Terms of Service
                      </Link>
                    </li>
                    <li>
                      <Link href="/returns" className="text-gray-400 hover:text-emerald-500 text-sm transition-colors duration-200">
                        Returns & Refunds
                        </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-gray-800">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <p className="text-gray-400 text-sm">
                    © {new Date().getFullYear()} {domain}. All rights reserved.
                  </p>
                  <p className="text-gray-400 text-sm">
                    Made with ❤️ by{' '}
                    <a
                      className="hover:text-emerald-500 transition-colors duration-200"
                      target="_blank"
                      rel="noopener noreferrer"
                      href="https://twitter.com/InactiveBen"
                    >
                      @InactiveBen
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
      <DemoModal isOpen={showDemoModal} onClose={() => setShowDemoModal(false)} />
    </AnimatePresence>
  );
};

export default Home;
