import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const ProUpgradeBanner = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  if (!isVisible) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed bottom-4 right-4 z-50 w-[320px] bg-white rounded-2xl shadow-xl border border-amber-100"
      >
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="text-amber-500" size={20} />
            <h3 className="text-amber-700 font-semibold">Remove Promo Banner</h3>
          </div>
          <p className="text-gray-600 text-sm mb-3">
            Upgrade to PRO for just $4.99/lifetime to remove the "Create Your Free Link Page" banner.
          </p>
          <button
            onClick={() => setIsProModalOpen(true)}
            className="transform-gpu w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:from-amber-600 hover:to-yellow-600 active:scale-[0.98] will-change-transform"
            style={{
              transform: "translate3d(0, 0, 0)",
              backfaceVisibility: "hidden"
            }}
          >
            Get PRO Now
          </button>
        </div>
      </motion.div>

      <ProSubscriptionModal 
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default ProUpgradeBanner; 