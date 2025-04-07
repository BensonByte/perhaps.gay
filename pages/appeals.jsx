import { useCallback, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { TinyLoader } from '@/components/utils/tiny-loader';
import { useRouter } from 'next/router';
import Balancer from 'react-wrap-balancer';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import confetti from 'canvas-confetti';
import Head from 'next/head';

const fireConfetti = () => {
  const count = 200;
  const defaults = {
    origin: { y: 0.7 }
  };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio)
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });

  fire(0.2, {
    spread: 60,
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
};

const AppealsPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [handle, setHandle] = useState('');
  const [reason, setReason] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [domain, setDomain] = useState('');
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  // Auto-fill user details if available
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (session?.user?.email) {
        setEmail(session.user.email);
        
        try {
          const response = await axios.get('/api/current');
          if (response.data) {
            setHandle(response.data.handle || '');
          }
        } catch (error) {
          console.error('Error fetching user details:', error);
        }
      }
    };

    fetchUserDetails();
  }, [session]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.post('/api/appeals', {
        email,
        handle,
        reason,
        additionalInfo
      });
      
      // Show success animations and messages
      fireConfetti();
      toast.success('Appeal submitted successfully');
      
      // Clear form
      setReason('');
      setAdditionalInfo('');
      
      // Redirect after a delay
      setTimeout(() => {
        router.push('/');
      }, 2000);
    } catch (error) {
      console.error('Appeal submission error:', error);
      const errorMessage = error.response?.data?.rateLimitReached
        ? 'You\'ve reached the maximum number of submissions. Please try again later.'
        : error.response?.data?.error || 'Failed to submit appeal. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <Head>
        <title>{`${domain} | Account Appeal`}</title>
      </Head>
      <div
        className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center 
              [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat"
      />

      <div className="absolute inset-0 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.div 
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="mx-auto flex justify-center" 
            >
              <AlertTriangle className="w-8 h-8 text-amber-500" />
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-4 text-2xl font-bold leading-9 tracking-tight text-gray-900"
            >
              <Balancer>Account Appeal</Balancer>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-2 text-gray-600"
            >
              <Balancer>Please provide details about why your account should be unsuspended. We'll review your appeal as soon as possible.</Balancer>
            </motion.p>
          </motion.div>

          <div className="mt-4">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-medium leading-6 text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    placeholder="Enter your email address"
                    disabled={!!session?.user?.email}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-sm font-medium leading-6 text-gray-700">
                    Links Handle
                  </label>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    required
                    className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    placeholder="Enter your Links handle"
                    disabled={!!handle && !!session?.user?.email}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-sm font-medium leading-6 text-gray-700">
                    Reason for Appeal
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                    rows={3}
                    className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    placeholder="Explain why you believe your account should be unsuspended"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <label className="block text-sm font-medium leading-6 text-gray-700">
                    Additional Information
                  </label>
                  <textarea
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    rows={3}
                    className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    placeholder="Any additional context that might help your case (optional)"
                  />
                </motion.div>
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="mt-6"
              >
                <motion.button
                  disabled={isLoading}
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full justify-center rounded-md bg-slate-900 px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 transition-colors duration-200"
                >
                  {isLoading ? (
                    <div className="flex justify-center w-[100px]">
                      <TinyLoader color="white" size={20} stroke={2} />
                    </div>
                  ) : (
                    <span className="text-md">Submit Appeal</span>
                  )}
                </motion.button>
              </motion.div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppealsPage;