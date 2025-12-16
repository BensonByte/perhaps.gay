import { useState } from 'react';
import { Crown, Check, ArrowRight, Sparkles, Users } from 'lucide-react';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import usePricing from '@/hooks/usePricing';
import useEditingContext from '@/hooks/useEditingContext';
import { motion } from 'framer-motion';

/**
 * Reusable PRO upsell card component
 * @param {string} variant - 'compact' | 'full' | 'inline'
 * @param {string} context - Where this is shown (for analytics)
 * @param {string} title - Custom title
 * @param {string} description - Custom description
 */
const ProUpsellCard = ({
  variant = 'full',
  context = 'general',
  title,
  description,
  features,
}) => {
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const pricing = usePricing();
  const { isEditingOwnPage, editingUser } = useEditingContext();

  const defaultFeatures = [
    'PRO badge on profile',
    'Premium themes',
    'Remove branding',
    'Priority support',
  ];

  const displayFeatures = features || defaultFeatures;

  // Collaborator view - show message that page owner needs to upgrade
  if (!isEditingOwnPage) {
    const ownerName = editingUser?.name || editingUser?.handle || 'The page owner';
    
    if (variant === 'inline') {
      return (
        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">PRO feature</p>
              <p className="text-xs text-gray-500">{ownerName} needs to upgrade</p>
            </div>
          </div>
        </div>
      );
    }

    if (variant === 'compact') {
      return (
        <div className="border border-gray-200 rounded-lg bg-white p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-semibold text-gray-900">PRO feature</span>
          </div>
          <p className="text-xs text-gray-500">
            This is a PRO feature. {ownerName} needs to upgrade their account to unlock it.
          </p>
        </div>
      );
    }

    // Full variant for collaborators
    return (
      <div className="border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-gray-400" />
            <h3 className="font-semibold text-gray-900">PRO features</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            You're editing as a collaborator. {ownerName} needs to upgrade their account to unlock PRO features.
          </p>
          <div className="p-3 bg-white border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-600">
              <strong>Note:</strong> Only the account owner can manage billing and upgrade to PRO.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Owner view - normal upgrade prompts
  if (variant === 'inline') {
    return (
      <>
        <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {title || 'Unlock PRO'}
              </p>
              <p className="text-xs text-gray-500">
                {description || 'Get access to all features'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsProModalOpen(true)}
            className="h-8 px-3 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition-colors"
          >
            Upgrade
          </button>
        </div>
        <ProSubscriptionModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
        />
      </>
    );
  }

  if (variant === 'compact') {
    return (
      <>
        <div className="border border-gray-200 rounded-lg bg-white p-4">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-gray-900">
              {title || 'Upgrade to PRO'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mb-3">
            {description ||
              `One-time payment of ${pricing.display} for lifetime access.`}
          </p>
          <button
            onClick={() => setIsProModalOpen(true)}
            className="w-full h-9 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Get PRO
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <ProSubscriptionModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
        />
      </>
    );
  }

  // Full variant
  return (
    <>
      <div className="border border-gray-200 rounded-xl bg-gradient-to-br from-gray-50 to-white overflow-hidden">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-gray-900">
              {title || 'Upgrade to PRO'}
            </h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            {description ||
              'Unlock all premium features with a one-time payment.'}
          </p>

          <div className="grid grid-cols-2 gap-2 mb-4">
            {displayFeatures.map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2"
              >
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span className="text-xs text-gray-600">{feature}</span>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-lg mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span className="text-xs text-amber-700">
                <strong>Limited time:</strong> {pricing.display} (normally
                $9.99)
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsProModalOpen(true)}
            className="w-full h-10 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Upgrade Now — {pricing.display}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[10px] text-gray-400 text-center mt-2">
            Lifetime access • No subscription
          </p>
        </div>
      </div>
      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default ProUpsellCard;
