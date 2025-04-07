import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown,
  Sparkles,
  Zap,
  Shield,
  ArrowRight,
  ChevronRight,
  Tag,
} from 'lucide-react';
import usePricing from '@/hooks/usePricing';
import { getStripe } from '@/utils/stripe';
import axios from 'axios';
import toast from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import Balancer from 'react-wrap-balancer';
import { TinyLoader } from '@/components/utils/tiny-loader';
import Head from 'next/head';
import OnboardingAlert from '@/components/shared/alerts/onboarding-alert';
import TooltipWrapper from '@/components/utils/tooltip';
import Link from 'next/link';

const UpgradePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [showConfirmSkip, setShowConfirmSkip] = useState(false);
  const router = useRouter();
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const pricing = usePricing();

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);

    // Only redirect if we have confirmed the user is pro
    if (!isUserLoading && currentUser?.hasPurchasedPro) {
      router.push('/admin');
    }
  }, [currentUser, isUserLoading, router]);

  const handleUpgrade = async () => {
    try {
      setIsLoading(true);
      const {
        data: { sessionId },
      } = await axios.post('/api/create-checkout-session');
      const stripe = await getStripe();
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw new Error(error.message);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Something went wrong with the payment');
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Crown className="w-5 h-5" />,
      title: 'Exclusive PRO Badge',
      description:
        'Stand out with a unique badge that shows your premium status',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: 'Premium Themes',
      description: 'Access exclusive themes and customization options',
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'Priority Support',
      description: 'Get faster responses and dedicated assistance',
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: 'Ad-Free Experience',
      description: 'Enjoy a clean, professional profile without ads',
    },
  ];

  // If still loading user data, show nothing to prevent flash
  if (isUserLoading) return null;

  return (
    <AnimatePresence mode="wait">
      <Head>
        <title>{domain} | Upgrade to Pro</title>
      </Head>

      <motion.div
        key="upgrade"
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
                type: 'spring',
                stiffness: 260,
                damping: 20,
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
                <Balancer>Unlock Premium Features ✨</Balancer>
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                <Balancer>
                  Take your profile to the next level with PRO
                </Balancer>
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
                      transition: { duration: 0.2 },
                    }}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
                className="mt-8 flex flex-col items-center space-y-4"
              >
                <div className="w-full space-y-2">
                  {pricing.isSpecialOffer && (
                    <div className="flex justify-center mb-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                        <Tag className="w-4 h-4 mr-1" />
                        Enjoy a {pricing.savingsPercent}% discount with this
                        special offer
                      </span>
                    </div>
                  )}
                  <motion.button
                    onClick={handleUpgrade}
                    disabled={isLoading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-all duration-200 disabled:opacity-70"
                  >
                    {isLoading ? (
                      <div className="flex justify-center w-[100px]">
                        <TinyLoader color="white" size={20} stroke={2} />
                      </div>
                    ) : (
                      <span>Upgrade Now - {pricing.display}</span>
                    )}
                  </motion.button>
                </div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.8 }}
                  className="text-center text-xs text-gray-500"
                >
                  {pricing.isSpecialOffer ? (
                    <>
                      <span className="text-green-600 font-medium">
                        Limited time offer
                      </span>{' '}
                      - Save ${(pricing.savings / 100).toFixed(2)} off regular
                      price (${(700 / 100).toFixed(2)})!
                      <br />
                      <TooltipWrapper
                        component={
                          <span className="cursor-help">
                            One-time payment, lifetime access*
                          </span>
                        }
                        title={
                          <span>
                            Terms and conditions may apply.{' '}
                            <Link
                              href="/terms"
                              className="underline hover:text-white"
                            >
                              Visit terms
                            </Link>{' '}
                            for more info.
                          </span>
                        }
                      />
                    </>
                  ) : (
                    <TooltipWrapper
                      component={
                        <span className="cursor-help">
                          One-time payment, lifetime access
                        </span>
                      }
                      title={
                        <span>
                          Terms and conditions may apply.{' '}
                          <Link
                            href="/terms"
                            className="underline hover:text-white"
                          >
                            Visit terms
                          </Link>{' '}
                          for more info.
                        </span>
                      }
                    />
                  )}
                </motion.p>

                <motion.button
                  onClick={() => setShowConfirmSkip(true)}
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors inline-flex items-center gap-1"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.9 }}
                  whileHover={{
                    x: 3,
                    transition: { duration: 0.2 },
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  Continue with free plan
                  <motion.span
                    initial={{ x: -3, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 1 }}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.span>
                </motion.button>

                <OnboardingAlert
                  isOpen={showConfirmSkip}
                  onClose={() => setShowConfirmSkip(false)}
                  onConfirm={() => router.push('/admin')}
                  title="Are you sure?"
                  description={`This is your last chance to get PRO for just ${pricing.display}! After this, the price will increase to $7.00. Don't miss out on this special offer and all the premium features!`}
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UpgradePage;
