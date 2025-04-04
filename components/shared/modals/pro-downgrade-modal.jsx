import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';

const ProDowngradeModal = ({ isOpen, onClose, onConfirm }) => {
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

            {/* Content */}
            <Dialog.Content className="fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-50">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl shadow-xl w-[90vw] max-w-[500px] p-6"
              >
                {/* Close Button */}
                <Dialog.Close
                  className="absolute right-6 top-6 opacity-70 hover:opacity-100 transition-opacity"
                  onClick={onClose}
                >
                  <Image src={closeSVG} alt="Close" width={24} height={24} />
                </Dialog.Close>

                <div className="space-y-6">
                  {/* Warning Message */}
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div className="space-y-2">
                        <h4 className="font-medium text-amber-800">Downgrade to Free Plan</h4>
                        <div className="text-sm text-amber-700 space-y-1">
                          <p>
                            You&apos;ll lose access to:
                          </p>
                          <ul className="list-disc pl-4 space-y-1">
                            <li>PRO badge on your profile</li>
                            <li>Premium themes and customization</li>
                            <li>Priority support features</li>
                          </ul>
                          <p className="text-xs mt-2">
                            Note: You can upgrade back to PRO anytime, but you&apos;ll need to pay again.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onConfirm();
                        onClose();
                      }}
                      className="flex-1 px-4 py-2 text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                    >
                      Downgrade
                    </button>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </AnimatePresence>
  );
};

export default ProDowngradeModal; 