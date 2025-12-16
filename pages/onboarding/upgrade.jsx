import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import useCurrentUser from '@/hooks/useCurrentUser';
import { Check, Link2, ArrowRight, Loader2 } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Upgrade to PRO – {domain}</title>
      </Head>

      <div className="min-h-screen bg-[#f5f5f7]">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
            <button
              onClick={() => router.push('/admin')}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Skip
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-2xl mx-auto px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-gray-900">Unlock more with PRO</h1>
              <p className="text-sm text-gray-500 mt-1">Get the most out of your page.</p>
            </div>

            {/* Features Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="space-y-2.5">
                {PRO_FEATURES.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-blue-600" />
                    </div>
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Pricing */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">$4.99</span>
                  <span className="text-sm text-gray-400 line-through">$7.00</span>
                </div>
                <p className="text-xs text-green-600 font-medium mt-0.5">Onboarding special – save 29%</p>
                <p className="text-xs text-gray-400 mt-0.5">One-time payment. Lifetime access.</p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 space-y-2">
              <button
                onClick={handleUpgrade}
                disabled={loadingCheckout}
                className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loadingCheckout ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Upgrade to PRO – $4.99
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <button
                onClick={() => router.push('/admin')}
                className="w-full h-10 text-gray-600 text-sm hover:text-gray-900"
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
