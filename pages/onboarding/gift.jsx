import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, ChevronRight, Check } from 'lucide-react';
import Balancer from 'react-wrap-balancer';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import Head from 'next/head';

export default function GiftRedeem() {
  const router = useRouter();
  const { data: session } = useSession();
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [error, setError] = useState(null);
  const [domain, setDomain] = useState('');
  const {
    data: currentUser,
    isLoading: isUserLoading,
    mutate,
  } = useCurrentUser();
  const [isRedeeming, setIsRedeeming] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (!isUserLoading && currentUser?.isPro) {
      setError('You already have PRO status');
      setIsVerifying(false);
    }
  }, [currentUser, isUserLoading]);

  useEffect(() => {
    if (router.query.code && !isRedeeming && !isVerified && isVerifying) {
      handleRedeemGift(router.query.code);
    } else if (!isVerifying && !isVerified) {
      router.replace('/onboarding/upgrade');
     }
  }, [router.query.code]);

  const handleRedeemGift = async (code) => {
    if (!code.trim() || isRedeeming) {
      setError('Invalid gift code');
      setIsVerifying(false);
      return;
    }

    if (currentUser?.isPro) {
      setError('You already have PRO status');
      setIsVerifying(false);
      return;
    }

    try {
      setIsRedeeming(true);
      setIsVerifying(true);
      setError(null);
      const response = await axios.post('/api/internal/redeem-gift', {
        giftCode: code,
      });

      if (response.data.success) {
        if (mutate) {
          await mutate();
        }
        setIsVerified(true);
        toast.success('Welcome to PRO! 🎉');
      } else {
        throw new Error('Gift code redemption failed');
      }
    } catch (error) {
      console.error('Error redeeming gift:', error);
      setError(error.response?.data?.error || 'Failed to redeem gift code');
      toast.error(error.response?.data?.error || 'Failed to redeem gift code');
    } finally {
      setIsVerifying(false);
      setIsRedeeming(false);
    }
  };

  useEffect(() => {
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

  if (isUserLoading) return null;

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
          <title>{domain} | Gift Redemption</title>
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
                    ? 'Redeeming Gift...'
                    : isVerified
                    ? "You're Now PRO! ✨"
                    : error === 'You already have PRO status'
                    ? 'Already PRO'
                    : 'Uh oh,'}
                </Balancer>
              </h2>
              <p className="mt-3 text-base leading-6 text-gray-600">
                <Balancer>
                  {isVerifying
                    ? 'Just a moment while we redeem your gift code'
                    : isVerified
                    ? 'Time to make your profile stand out from the crowd'
                    : error === 'You already have PRO status'
                    ? 'You already have PRO status. This gift code can be shared with someone else.'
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
                          'Unable to redeem gift code. Please try again or contact support if the issue persists.'}
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                    >
                      {error === 'You already have PRO status' ? (
                        <motion.button
                          onClick={() => router.push('/admin')}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 transition-all duration-200"
                        >
                          Go to Dashboard
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      ) : (
                        <motion.button
                          onClick={() => window.location.reload()}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 transition-all duration-200"
                        >
                          Try Again
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      )}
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
}