import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
  Check,
  ArrowRight,
  Loader2,
  Crown,
  Sparkles,
  Shield,
  Palette,
  BadgeCheck,
  Zap,
  X,
} from 'lucide-react';
import usePricing from '@/hooks/usePricing';
import { getStripe } from '@/utils/stripe';
import axios from 'axios';
import toast from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import Head from 'next/head';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Link from 'next/link';

export default function UpgradePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [showSkip, setShowSkip] = useState(false);
  const router = useRouter();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const pricing = usePricing();

  useEffect(() => {
    setDomain(window.location.host);
    if (!userLoading && currentUser?.hasPurchasedPro) router.push('/admin');
  }, [currentUser, userLoading, router]);

  const handleUpgrade = async () => {
    try {
      setIsLoading(true);
      const {
        data: { sessionId },
      } = await axios.post('/api/create-checkout-session');
      const stripe = await getStripe();
      await stripe.redirectToCheckout({ sessionId });
    } catch {
      toast.error('Something went wrong');
      setIsLoading(false);
    }
  };

  if (userLoading) return null;

  const features = [
    {
      icon: BadgeCheck,
      label: 'Exclusive PRO badge',
      description: 'Stand out from the crowd',
    },
    {
      icon: Palette,
      label: 'Premium themes',
      description: '20+ exclusive designs',
    },
    {
      icon: Zap,
      label: 'Remove branding',
      description: 'No promotional banners',
    },
    {
      icon: Shield,
      label: 'Priority support',
      description: 'Get help when you need it',
    },
  ];

  const comparisons = [
    { feature: 'Links', free: '5', pro: 'Unlimited' },
    { feature: 'Themes', free: '5', pro: '25+' },
    { feature: 'Analytics', free: 'Basic', pro: 'Advanced' },
    { feature: 'Support', free: 'Standard', pro: 'Priority' },
    { feature: 'Branding', free: 'With banner', pro: 'No banner' },
    { feature: 'PRO Badge', free: '—', pro: '✓' },
  ];

  return (
    <>
      <Head>
        <title>Upgrade to PRO – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-black" />
              <span className="text-sm font-medium text-gray-900">
                {domain}
              </span>
            </div>
            <button
              onClick={() => setShowSkip(true)}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Skip
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-2xl"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring' }}
                className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-200"
              >
                <Crown className="w-8 h-8 text-white" />
              </motion.div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                Upgrade to PRO
              </h1>
              <p className="text-sm text-gray-500">
                Unlock all premium features with a one-time payment
              </p>
            </div>

            {/* Special offer badge */}
            {pricing.isSpecialOffer && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-center gap-2 mb-6"
              >
                <div className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  New user offer: Save {pricing.savingsPercent}%!
                </div>
              </motion.div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {/* Free Plan */}
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-500 mb-1">Free</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-gray-900">$0</span>
                    <span className="text-sm text-gray-500">forever</span>
                  </div>
                </div>
                <div className="space-y-3 mb-5">
                  {comparisons.map((item) => (
                    <div
                      key={item.feature}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-600">{item.feature}</span>
                      <span className="text-gray-400">{item.free}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setShowSkip(true)}
                  className="w-full h-10 text-gray-600 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Continue with Free
                </button>
              </div>

              {/* PRO Plan */}
              <div className="bg-gray-900 rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-3 right-3 bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  POPULAR
                </div>
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-400 mb-1">PRO</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">
                      {pricing.display}
                    </span>
                    <span className="text-sm text-gray-400">one-time</span>
                  </div>
                  {pricing.isSpecialOffer && (
                    <p className="text-xs text-green-400 mt-1">
                      <span className="line-through text-gray-500">$9.99</span>{' '}
                      — Save $
                      {(
                        9.99 - parseFloat(pricing.display.replace('$', ''))
                      ).toFixed(2)}
                    </p>
                  )}
                </div>
                <div className="space-y-3 mb-5">
                  {comparisons.map((item) => (
                    <div
                      key={item.feature}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-300">{item.feature}</span>
                      <span className="text-white font-medium">{item.pro}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleUpgrade}
                  disabled={isLoading}
                  className="w-full h-10 bg-white text-gray-900 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Upgrade Now
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-6 mt-8 text-xs text-gray-400">
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Secure payment
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Instant access
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                No subscription
              </div>
            </div>

            <p className="text-xs text-gray-400 text-center mt-4">
              By upgrading you agree to our{' '}
              <Link href="/terms" className="underline hover:text-gray-600">
                terms
              </Link>{' '}
              and{' '}
              <Link href="/returns" className="underline hover:text-gray-600">
                refund policy
              </Link>
              .
            </p>
          </motion.div>
        </main>

        <AlertDialog.Root open={showSkip} onOpenChange={setShowSkip}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-xl p-5 shadow-lg">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">
                Continue with free plan?
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-sm text-gray-500">
                You'll miss out on premium themes, unlimited links, and the PRO
                badge. You can upgrade anytime from settings.
              </AlertDialog.Description>
              <div className="mt-5 flex gap-3">
                <AlertDialog.Cancel className="flex-1 h-10 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
                  Go back
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={() => router.push('/admin')}
                  className="flex-1 h-10 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
                >
                  Continue free
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </div>
    </>
  );
}
