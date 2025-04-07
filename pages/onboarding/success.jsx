import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, ChevronRight, Check } from 'lucide-react';
import Balancer from 'react-wrap-balancer';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import Head from 'next/head';

const SuccessPage = () => {
  const router = useRouter();
  const { session_id } = router.query;
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [error, setError] = useState(null);
  const [domain, setDomain] = useState('');
  const {
    data: currentUser,
    isLoading: isUserLoading,
    mutate,
  } = useCurrentUser();

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    // Only redirect if no session_id and we're not in the middle of verifying
    if (!session_id && !isVerifying) {
      router.replace('/onboarding/upgrade');
    }
  }, [session_id, isVerifying, router]);

  useEffect(() => {
    // Trigger confetti only after verification
    if (isVerified) {
      confetti({
        particleCount: 100,
        spread: 50,
        origin: { y: 0.5 },
        gravity: 1.2,
        scalar: 0.8,
        colors: ['#FFD700', '#FFA500', '#FF69B4'],
        ticks: 200,
        shapes: ['circle'],
        disableForReducedMotion: true,
      });
    }
  }, [isVerified]);

  useEffect(() => {
    if (session_id) {
      const verifyPayment = async () => {
        try {
          setIsVerifying(true);
          setError(null);
          const response = await axios.post('/api/verify-payment', {
            sessionId: session_id,
          });
          console.log('Verification response:', response.data);
          if (response.data.success) {
            // Only call mutate if it exists
            if (mutate) {
              await mutate();
            }
            setIsVerified(true);
            toast.success('Welcome to PRO! 🎉');
          } else {
            throw new Error('Verification failed');
          }
        } catch (error) {
          console.error('Error verifying payment:', error);
          setError(error.response?.data?.error || 'Failed to verify payment');
          toast.error(
            error.response?.data?.error ||
              'Failed to verify payment. Please contact support.'
          );
        } finally {
          setIsVerifying(false);
        }
      };
      verifyPayment();
    }
  }, [session_id, mutate]);

  // Show success state if user is already PRO
  useEffect(() => {
    if (currentUser?.isPro && !isVerified) {
      setIsVerified(true);
      setIsVerifying(false);
    }
  }, [currentUser, isVerified]);

  // If still loading user data or no session_id, show nothing to prevent flash
  if (isUserLoading || !session_id) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="success"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen bg-gradient-to-b from-slate-50 to-white"
      >
        <Head>
          <title>{domain} | Payment Success</title>
        </Head>
        <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat opacity-50" />

        <div className="absolute w-full min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.5,
                type: 'spring',
                stiffness: 260,
                damping: 20,
              }}
              className="mx-auto h-16 w-16 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-xl flex items-center justify-center"
            >
              {isVerifying ? (
                <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Crown className="w-8 h-8 text-amber-400" />
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="mt-6 text-center"
            >
              <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                <Balancer>
                  {isVerifying
                    ? 'Verifying Payment...'
                    : isVerified
                    ? "You're Now PRO! ✨"
                    : 'Uh oh,'}
                </Balancer>
              </h2>
              <p className="mt-3 text-base leading-6 text-gray-600">
                <Balancer>
                  {isVerifying
                    ? 'Just a moment while we confirm your payment'
                    : isVerified
                    ? 'Time to make your profile stand out from the crowd'
                    : error ||
                      'Something went wrong. Please try again or contact support.'}
                </Balancer>
              </p>
            </motion.div>
          </div>

          {!isVerifying && (
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-8 border border-slate-100"
              >
                {isVerified ? (
                  <>
                    <div className="space-y-4">
                      {[
                        'Premium themes and customization',
                        'Ad-free experience',
                        'Priority support access',
                        'Exclusive PRO badge',
                      ].map((feature, index) => (
                        <motion.div
                          key={feature}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.2,
                            delay: 0.4 + index * 0.1,
                          }}
                          className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                        >
                          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                          <p className="text-sm text-slate-700">{feature}</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Continue Button */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.8 }}
                      className="mt-8"
                    >
                      <motion.button
                        onClick={() => router.push('/admin')}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:from-slate-800 hover:to-slate-700 transition-all duration-200"
                      >
                        Continue to Dashboard
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </motion.div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100"
                    >
                      <p className="text-sm text-red-700">
                        {error ||
                          'Unable to verify your payment. Please try again or contact support if the issue persists.'}
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                    >
                      <motion.button
                        onClick={() => window.location.reload()}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 transition-all duration-200"
                      >
                        Check Again
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.3 }}
                    >
                      <motion.button
                        onClick={() => router.push('/onboarding/upgrade')}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 transition-all duration-200"
                      >
                        Retry Purchase
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SuccessPage;
