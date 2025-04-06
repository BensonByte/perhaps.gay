import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, Share2, Palette, ChevronRight } from 'lucide-react';
import Balancer from 'react-wrap-balancer';
import useCurrentUser from '@/hooks/useCurrentUser';
import Head from 'next/head';

const WelcomePage = () => {
  const router = useRouter();
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    // If user is not pro, redirect to upgrade
    if (!isUserLoading && !currentUser?.hasPurchasedPro) {
      router.push('/onboarding/upgrade');
    }
  }, [currentUser, isUserLoading, router]);

  const features = [
    {
      icon: <Link className="w-5 h-5" />,
      title: "Share Your Links",
      description: "Add all your important links in one place"
    },
    {
      icon: <Palette className="w-5 h-5" />,
      title: "Customize Your Page",
      description: "Make your page unique with themes and styles"
    },
    {
      icon: <Share2 className="w-5 h-5" />,
      title: "Grow Your Audience",
      description: "Share your page anywhere with your custom handle"
    }
  ];

  // If still loading user data, show nothing to prevent flash
  if (isUserLoading) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="welcome"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Head>
          <title>{domain} | Welcome</title>
        </Head>
        <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat" />
        
        <div className="absolute w-full min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          {/* Skip Button */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="absolute top-4 right-4 sm:top-8 sm:right-8"
          >
            <motion.button
              onClick={() => router.push('/admin')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-sm text-gray-500 hover:text-gray-800 transition-colors duration-200 flex items-center gap-1"
            >
              Skip to Dashboard
              <ChevronRight className="w-3 h-3" />
            </motion.button>
          </motion.div>

          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                duration: 0.3,
                type: "spring",
                stiffness: 260,
                damping: 20
              }}
              className="mx-auto h-[35px] w-[35px] bg-slate-900 rounded-xl shadow-lg" 
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="mt-6 text-center"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                <Balancer>Excited to Have You Here! ✨</Balancer>
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                <Balancer>Your all-in-one platform for sharing what matters most</Balancer>
              </p>
            </motion.div>
          </div>

          <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-8"
            >
              {/* Features */}
              <div className="space-y-3">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                    whileHover={{ 
                      scale: 1.02,
                      transition: { duration: 0.2 }
                    }}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{feature.title}</h3>
                      <p className="text-sm text-gray-500">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Get Started Button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
                className="mt-8 flex flex-col items-center space-y-4"
              >
                <div className="w-full space-y-2">
                  <motion.button
                    onClick={() => router.push('/admin')}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-all duration-200"
                  >
                    Get Started
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WelcomePage; 