import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Loader2, Link2, Gift, AlertCircle } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import Head from 'next/head';

export default function GiftRedeem() {
  const router = useRouter();
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [domain, setDomain] = useState('');
  const {
    data: currentUser,
    isLoading: userLoading,
    mutate,
  } = useCurrentUser();
  const [isRedeeming, setIsRedeeming] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (!userLoading && currentUser?.hasPurchasedPro) {
      setError('You already have PRO');
      setStatus('error');
    }
  }, [currentUser, userLoading]);

  useEffect(() => {
    if (
      router.query.code &&
      !isRedeeming &&
      status === 'loading' &&
      !currentUser?.hasPurchasedPro
    ) {
      redeem(router.query.code);
    } else if (!router.query.code && status !== 'loading') {
      router.replace('/onboarding/upgrade');
    }
  }, [router.query.code, status]);

  const redeem = async (code) => {
    if (!code?.trim() || isRedeeming) {
      setError('Invalid code');
      setStatus('error');
      return;
    }

    try {
      setIsRedeeming(true);
      const res = await axios.post('/api/internal/redeem-gift', {
        giftCode: code,
      });
      if (res.data.success) {
        if (mutate) await mutate();
        setStatus('success');
        toast.success('Welcome to PRO!');
      } else throw new Error();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to redeem');
      setStatus('error');
    } finally {
      setIsRedeeming(false);
    }
  };

  useEffect(() => {
    if (status === 'success') {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    }
  }, [status]);

  if (userLoading) return null;

  const features = [
    'Premium themes',
    'No branding',
    'Priority support',
    'PRO badge',
  ];
  const alreadyPro = error === 'You already have PRO';

  return (
    <>
      <Head>
        <title>Redeem Gift – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50/50">
        <header className="bg-white border-b border-gray-200/80">
          <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {status === 'loading' ? (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Redeeming your gift...</p>
              </div>
            ) : status === 'success' ? (
              <>
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center">
                  <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                    <Gift className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                    You&apos;re PRO!
                  </h1>
                  <p className="text-sm text-gray-500 mt-1.5">
                    Gift redeemed successfully. Enjoy all premium features.
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mt-4">
                  <h2 className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-3.5">
                    Unlocked
                  </h2>
                  <div className="space-y-3">
                    {features.map((f, i) => (
                      <motion.div
                        key={f}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.07 }}
                        className="flex items-center gap-3"
                      >
                        <div className="w-5 h-5 bg-emerald-50 rounded-md flex items-center justify-center flex-shrink-0 border border-emerald-100">
                          <Check className="w-3 h-3 text-emerald-600" />
                        </div>
                        <span className="text-sm text-gray-700">{f}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => router.push('/admin')}
                  className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 mt-5 flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  Go to dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center">
                  <div className="w-14 h-14 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                    <AlertCircle className="w-7 h-7 text-amber-600" />
                  </div>
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                    {alreadyPro ? 'Already PRO' : 'Something went wrong'}
                  </h1>
                  <p className="text-sm text-gray-500 mt-1.5 max-w-sm mx-auto">
                    {alreadyPro
                      ? 'Your account already has PRO. You can share this gift with someone else.'
                      : error}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  {alreadyPro ? (
                    <button
                      onClick={() => router.push('/admin')}
                      className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      Go to dashboard
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => window.location.reload()}
                        className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
                      >
                        Try again
                      </button>
                      <button
                        onClick={() => router.push('/support')}
                        className="w-full h-10 text-gray-500 text-sm hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        Contact support
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </main>
      </div>
    </>
  );
}
