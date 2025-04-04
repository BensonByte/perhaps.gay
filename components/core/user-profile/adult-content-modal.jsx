import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const AdultContentModal = ({ isOpen, onClose, onConfirm }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <h2 className="text-xl font-bold text-red-500">Adult Content Warning</h2>
            </div>
            
            <div className="space-y-4">
              <p className="text-gray-700">
                This profile contains mature content intended for adults aged 18 and over.
                By continuing, you confirm that:
              </p>
              
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>You are at least 18 years old</li>
                <li>You understand this profile contains adult content</li>
                <li>You are legally allowed to view adult content in your jurisdiction</li>
              </ul>

              <div className="flex items-start gap-3 mt-6">
                <input
                  type="checkbox"
                  id="consent"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                  className="mt-1"
                />
                <label htmlFor="consent" className="text-sm text-gray-700">
                  I confirm that I am at least 18 years old and understand that I am about to view adult content.
                </label>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Go Back
              </button>
              <button
                onClick={onConfirm}
                disabled={!isChecked}
                className={`flex-1 px-4 py-2 rounded-lg text-white transition-colors ${
                  isChecked 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                Continue
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AdultContentModal; 