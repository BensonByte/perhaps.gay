import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Crown, Check, ArrowRight } from 'lucide-react';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import usePricing from '@/hooks/usePricing';

const ProUpgradeBanner = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [dismissCount, setDismissCount] = useState(0);
  const pricing = usePricing();

  useEffect(() => {
    // Check if banner was dismissed and when
    const dismissData = localStorage.getItem('pro-banner-dismiss');
    if (dismissData) {
      const { timestamp, count } = JSON.parse(dismissData);
      const hoursSinceDismiss = (Date.now() - timestamp) / (1000 * 60 * 60);

      // Show again after increasing intervals: 1hr, 4hrs, 24hrs, 72hrs
      const intervals = [1, 4, 24, 72];
      const requiredHours = intervals[Math.min(count, intervals.length - 1)];

      if (hoursSinceDismiss >= requiredHours) {
        setIsVisible(true);
        setDismissCount(count);
      }
    } else {
      // First time - show after 30 seconds
      const timer = setTimeout(() => setIsVisible(true), 30000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem(
      'pro-banner-dismiss',
      JSON.stringify({
        timestamp: Date.now(),
        count: dismissCount + 1,
      })
    );
  };

  const features = [
    'Remove promo banner',
    'Premium themes',
    'PRO badge on profile',
    'Priority support',
  ];

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-[340px] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
          >
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-white">
                  Upgrade to PRO
                </span>
              </div>
              <button
                onClick={handleDismiss}
                className="p-1 text-gray-400 hover:text-white transition-colors rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4">
              {/* Price */}
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-bold text-gray-900">
                  {pricing.display}
                </span>
                <span className="text-sm text-gray-500">one-time payment</span>
              </div>

              {/* Features */}
              <div className="space-y-2 mb-4">
                {features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-green-600" />
                    </div>
                    <span className="text-sm text-gray-600">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Social proof */}
              <div className="flex items-center gap-2 mb-4 py-2 px-3 bg-amber-50 rounded-lg">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-amber-700">
                  <strong>500+</strong> creators have upgraded this month
                </span>
              </div>

              {/* CTA */}
              <button
                onClick={() => setIsProModalOpen(true)}
                className="w-full h-10 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                Get PRO Now
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[10px] text-gray-400 text-center mt-2">
                Lifetime access • No subscription
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default ProUpgradeBanner;
