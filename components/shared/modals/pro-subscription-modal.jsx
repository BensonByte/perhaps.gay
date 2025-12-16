import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { getStripe } from '@/utils/stripe';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  X,
  Crown,
  Check,
  Sparkles,
  Zap,
  Shield,
  Palette,
  BadgeCheck,
  ArrowRight,
  Users,
} from 'lucide-react';
import usePricing from '@/hooks/usePricing';
import useEditingContext from '@/hooks/useEditingContext';
import { motion } from 'framer-motion';

const ProSubscriptionModal = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const pricing = usePricing();
  const { isEditingOwnPage, editingUser } = useEditingContext();

  const handleSubscribe = async () => {
    try {
      setIsLoading(true);
      const {
        data: { sessionId },
      } = await axios.post('/api/create-checkout-session');
      const stripe = await getStripe();
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw new Error(error.message);
    } catch {
      toast.error('Payment failed');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: BadgeCheck,
      label: 'Exclusive PRO badge',
      description: 'Stand out with a verified PRO badge',
    },
    {
      icon: Palette,
      label: 'Premium themes',
      description: 'Access 20+ exclusive themes',
    },
    {
      icon: Zap,
      label: 'No branding',
      description: 'Remove promotional banners',
    },
    {
      icon: Shield,
      label: 'Priority support',
      description: 'Get help when you need it',
    },
  ];

  const ownerName = editingUser?.name || editingUser?.handle || 'The page owner';

  // Collaborator view - can't upgrade someone else's account
  if (!isEditingOwnPage) {
    return (
      <Dialog.Root open={isOpen} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 text-center">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors rounded"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-gray-500" />
                </div>

                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  PRO features
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  You're editing as a collaborator. Only {ownerName} can upgrade this account to PRO.
                </p>

                <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg mb-4 text-left">
                  <p className="text-xs text-gray-600">
                    <strong>Collaborator permissions:</strong> You can edit profile, links, and themes, but billing is managed by the account owner.
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="w-full h-10 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  // Owner view - normal upgrade modal
  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-6 py-8 text-center">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white transition-colors rounded"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/25">
                <Crown className="w-7 h-7 text-white" />
              </div>

              <h2 className="text-xl font-semibold text-white mb-1">
                Upgrade to PRO
              </h2>
              <p className="text-sm text-gray-400">
                Unlock all premium features forever
              </p>

              {/* Price */}
              <div className="mt-4 flex items-center justify-center gap-3">
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold text-white">
                    {pricing.display}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-xs text-gray-400">One-time</p>
                  <p className="text-xs text-gray-500">Lifetime access</p>
                </div>
              </div>

              {pricing.isSpecialOffer && (
                <div className="mt-3 inline-flex items-center gap-1.5 bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  Save {pricing.savingsPercent}% — Limited offer
                </div>
              )}
            </div>

            {/* Features */}
            <div className="px-6 py-5">
              <div className="space-y-3">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-4 h-4 text-gray-700" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {feature.label}
                      </p>
                      <p className="text-xs text-gray-500">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Social proof */}
              <div className="mt-5 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 border-2 border-white"
                      />
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900">
                      Join 2,000+ PRO users
                    </p>
                    <p className="text-[10px] text-gray-500">
                      Trusted by creators worldwide
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="w-full h-12 mt-5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-gray-900/10"
              >
                {isLoading ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    Upgrade Now — {pricing.display}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[10px] text-gray-400 text-center mt-3">
                Secure payment via Stripe • Instant access • No recurring
                charges
              </p>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ProSubscriptionModal;
