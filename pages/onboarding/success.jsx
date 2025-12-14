import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Loader2 } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import Head from 'next/head';

export default function SuccessPage() {
  const router = useRouter();
  const { session_id } = router.query;
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [domain, setDomain] = useState('');
  const {
    data: currentUser,
    isLoading: userLoading,
    mutate,
  } = useCurrentUser();

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (!session_id && status !== 'loading')
      router.replace('/onboarding/upgrade');
  }, [session_id, status, router]);

  useEffect(() => {
    if (status === 'success') {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    }
  }, [status]);

  useEffect(() => {
    if (session_id) {
      (async () => {
        try {
          const res = await axios.post('/api/verify-payment', {
            sessionId: session_id,
          });
          if (res.data.success) {
            if (mutate) await mutate();
            setStatus('success');
            toast.success('Welcome to PRO!');
          } else throw new Error();
        } catch (e) {
          setError(e.response?.data?.error || 'Verification failed');
          setStatus('error');
        }
      })();
    }
  }, [session_id, mutate]);

  useEffect(() => {
    if (currentUser?.isPro && status === 'loading') setStatus('success');
  }, [currentUser, status]);

  if (userLoading || !session_id) return null;

  const features = [
    'Premium themes',
    'No branding',
    'Priority support',
    'PRO badge',
  ];

  return (
    <>
      <Head>
        <title>
          {status === 'success' ? 'Welcome to PRO' : 'Processing'} – {domain}
        </title>
      </Head>

      <div className="min-h-screen bg-white flex flex-col">
        <header className="border-b border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-black" />
              <span className="text-sm font-medium text-gray-900">
                {domain}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
          >
            {status === 'loading' ? (
              <div className="text-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Verifying payment...</p>
              </div>
            ) : status === 'success' ? (
              <>
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900">
                    You're PRO
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    Thanks for upgrading.
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 mb-4">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                    Unlocked
                  </p>
                  <div className="space-y-2">
                    {features.map((f, i) => (
                      <motion.div
                        key={f}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-2.5"
                      >
                        <Check className="w-4 h-4 text-gray-900" />
                        <span className="text-sm text-gray-600">{f}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => router.push('/admin')}
                  className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2"
                >
                  Go to dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900">
                    Something went wrong
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">{error}</p>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => window.location.reload()}
                    className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
                  >
                    Try again
                  </button>
                  <button
                    onClick={() => router.push('/support')}
                    className="w-full h-9 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200"
                  >
                    Contact support
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </main>
      </div>
    </>
  );
}
