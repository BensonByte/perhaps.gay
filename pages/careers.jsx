import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowRight, Inbox } from 'lucide-react';
import Balancer from 'react-wrap-balancer';
import Link from 'next/link';

const CareersPage = () => {
  const [domain, setDomain] = useState('');
  const router = useRouter();

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="absolute top-4 right-4 sm:top-8 sm:right-8"
      >
        <Link href="/">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="text-sm text-gray-500 hover:text-gray-800 transition-colors duration-200 flex items-center gap-1"
          >
            Back to Home
            <ChevronRight className="w-3 h-3" />
          </motion.button>
        </Link>
      </motion.div>

      <motion.div
        key="careers"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div
          className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center 
                [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat"
        />
        <div className="absolute w-full min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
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
                <Balancer>Careers at {domain}</Balancer>
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                <Balancer>Building the future of link sharing</Balancer>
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
                className="flex flex-col items-center text-center p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                  <Inbox className="w-6 h-6 text-slate-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Open Positions
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  We don't have any open positions at the moment, but we're always looking for talented individuals to join our team.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
                className="mt-8 flex flex-col items-center space-y-4"
              >
                <div className="w-full space-y-2">
                  <motion.a
                    href="mailto:careers@trackly.works?subject=Future Opportunities"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-all duration-200"
                  >
                    Join Our Talent Pool
                    <span className="ml-2">✨</span>
                  </motion.a>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.8 }}
                    className="text-center text-xs text-gray-500"
                  >
                    We'll keep your application for future opportunities
                  </motion.p>
                </div>
                
                <motion.button
                  onClick={() => router.push('/')}
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors inline-flex items-center gap-1"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.9 }}
                  whileHover={{ 
                    x: 3,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  Back to homepage
                  <motion.span
                    initial={{ x: -3, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 1 }}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.span>
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CareersPage; 