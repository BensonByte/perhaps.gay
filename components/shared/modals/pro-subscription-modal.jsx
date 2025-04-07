import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { getStripe } from '@/utils/stripe';
import axios from 'axios';
import toast from 'react-hot-toast';
import { TinyLoader } from '@/components/utils/tiny-loader';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';
import { Crown, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import usePricing from '@/hooks/usePricing';

const ProSubscriptionModal = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const pricing = usePricing();

  const handleSubscribe = async () => {
    try {
      setIsLoading(true);
      const { data: { sessionId } } = await axios.post('/api/create-checkout-session');
      const stripe = await getStripe();
      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw new Error(error.message);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Something went wrong with the payment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog.Root open={isOpen}>
          <Dialog.Portal forceMount>
            {/* Overlay */}
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 backdrop-blur-sm bg-gray-800 bg-opacity-50 z-50"
              />
            </Dialog.Overlay>

            {/* Modal */}
            <Dialog.Content asChild>
              <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ 
                    duration: 0.15,
                    ease: [0.16, 1, 0.3, 1] // Custom ease curve for snappier feel
                  }}
                  className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 pb-4">
                    <Dialog.Title className="text-xl font-semibold text-gray-900">
                      Upgrade to PRO
                    </Dialog.Title>
                    <Dialog.Close 
                      onClick={onClose}
                      className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                    >
                      <Image priority src={closeSVG} alt="close" />
                    </Dialog.Close>
                  </div>

                  {/* Content */}
                  <div className="p-6 pt-2">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.05 }}
                      className="bg-gray-50 rounded-xl p-6"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <Crown className="w-6 h-6 text-gray-900" />
                        <h3 className="text-lg font-semibold text-gray-900">What's incuded in this offer?</h3>
                      </div>
                      
                      <motion.ul className="space-y-3" layout>
                        {[
                          { text: '• Stand out with an exclusive PRO badge!' },
                          { text: '• Help us cover our operating costs!' },
                        ].map(({ icon, text }, i) => (
                          <motion.li
                            key={text}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + (i * 0.05) }}
                            className="flex items-center gap-3 text-gray-700"
                          >
                            <span className="text-lg">{icon}</span>
                            <span className="text-[15px]">{text}</span>
                          </motion.li>
                        ))}
                      </motion.ul>
                      <p className="text-gray-600 mt-1">
                        You&apos;ll get access to all PRO features including premium themes and priority support.
                      </p>
                    </motion.div>

                    {/* Button */}
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-6"
                    >
                      <button
                        onClick={handleSubscribe}
                        disabled={isLoading}
                        className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl 
                                 font-medium text-[15px] transition-all
                                 hover:bg-slate-800 disabled:opacity-70
                                 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                      >
                        {isLoading ? (
                          <TinyLoader color="white" size={24} stroke={2} />
                        ) : (
                          <>
                            {pricing.isSpecialOffer ? (
                            <>
                              Upgrade Now - {pricing.display}
                              <span className="inline-flex items-center ml-2 px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                                <Tag className="w-3.5 h-3.5 mr-1" />
                                {pricing.savingsPercent}% OFF
                              </span>
                            </>
                          ) : (
                            <>
                              Upgrade Now - {pricing.display}
                              <span className="ml-2" role="img" aria-label="sparkles">✨</span>
                            </>
                          )}
                          </>
                        )}
                      </button>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </AnimatePresence>
  );
};

export default ProSubscriptionModal;