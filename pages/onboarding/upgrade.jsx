import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import useCurrentUser from '@/hooks/useCurrentUser';
import { Check, Link2, ArrowRight, Loader2, Sparkles, Zap } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getStripe } from '@/utils/stripe';

const PRO_FEATURES = [
  'Unlimited links',
  '50+ premium themes',
  'Custom backgrounds',
  'Priority support',
  'Analytics dashboard',
  'Remove branding',
];

export default function Upgrade() {
  const router = useRouter();
  const { data: currentUser, isLoading } = useCurrentUser();
  const [domain, setDomain] = useState('');
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (!isLoading && currentUser?.hasPurchasedPro) {
      router.push('/admin');
    }
  }, [currentUser, isLoading, router]);

  const handleUpgrade = async () => {
    setLoadingCheckout(true);
    try {
      const { data: { sessionId } } = await axios.post('/api/create-checkout-session');
      const stripe = await getStripe();
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw new Error(error.message);
    } catch (error) {
      toast.error('Unable to start checkout');
      setLoadingCheckout(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Upgrade to PRO – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50/50">
        <header className="bg-white border-b border-gray-200/80">
          <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
            <button
              onClick={() => router.push('/admin')}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Skip for now
            </button>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Unlock more with PRO</h1>
              <p className="text-sm text-gray-500 mt-1.5">Get the most out of your page with premium features.</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
              <div className="p-5">
                <div className="space-y-3">
                  {PRO_FEATURES.map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-5 h-5 bg-blue-50 rounded-md flex items-center justify-center flex-shrink-0 border border-blue-100">
                        <Check className="w-3 h-3 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 p-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-bold text-gray-900">$4.99</span>
                  <span className="text-sm text-gray-400 line-through">$7.00</span>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md">
                    <Sparkles className="w-3 h-3" />
                    Save 29%
                  </span>
                  <span className="text-xs text-gray-400">Onboarding special</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">One-time payment. Lifetime access. No subscription.</p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={handleUpgrade}
                disabled={loadingCheckout}
                className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {loadingCheckout ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Upgrade to PRO — $4.99
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <button
                onClick={() => router.push('/admin')}
                className="w-full h-10 text-gray-500 text-sm hover:text-gray-700 transition-colors"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}
