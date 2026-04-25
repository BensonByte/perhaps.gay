import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

const AdultContentModal = ({ isOpen, onClose, onConfirm }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-xl max-w-sm w-full p-6"
          >
            <div className="text-center mb-5">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6 text-red-500" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Adult Content
              </h2>
              <p className="text-sm text-gray-500">
                This profile contains mature content intended for adults aged 18
                and over.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-5">
              <p className="text-xs text-gray-600 mb-2 font-medium">
                By continuing, you confirm:
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li className="flex items-start gap-2">
                  <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                  You are at least 18 years old
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                  You understand this profile contains adult content
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                  You are legally allowed to view adult content
                </li>
              </ul>
            </div>

            <label
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg mb-5 cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => setIsChecked(!isChecked)}
            >
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  isChecked ? 'bg-gray-900 border-gray-900' : 'border-gray-300'
                }`}
              >
                {isChecked && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              <span className="text-xs text-gray-600">
                I confirm that I am at least 18 years old and understand that I
                am about to view adult content.
              </span>
            </label>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 h-10 px-4 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go Back
              </button>
              <button
                onClick={onConfirm}
                disabled={!isChecked}
                className={`flex-1 h-10 px-4 text-sm font-medium rounded-lg transition-colors ${
                  isChecked
                    ? 'bg-gray-900 text-white hover:bg-gray-800'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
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
