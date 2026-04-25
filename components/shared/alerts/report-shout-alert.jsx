import React, { useState } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useRouter } from 'next/router';
import { ChevronDown, Check, ChevronRight, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const REPORT_REASONS = [
  {
    label: 'Harmful or Dangerous Content',
    description: 'Content that promotes harm or violence',
  },
  { label: 'NSFW Content', description: 'Inappropriate or adult content' },
  {
    label: 'Spam or Misleading',
    description: 'Repetitive or deceptive content',
  },
  { label: 'Harassment or Bullying', description: 'Targeted abuse of others' },
  {
    label: 'Hate Speech',
    description: 'Content promoting hate or discrimination',
  },
  { label: 'Other', description: 'Other issues not listed above' },
];

const FULL_ACKNOWLEDGMENT = `By reporting this shout, I acknowledge and agree that:

• This report is being made in good faith
• False or malicious reports may result in account suspension
• I have reviewed the report guidelines`;

const ReportShoutAlert = ({ isOpen, onClose, shoutId, shoutUser }) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showFullAcknowledgment, setShowFullAcknowledgment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleReport = async () => {
    if (!selectedReason || !acknowledged || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const subject = encodeURIComponent('Report Shout');
      const message = encodeURIComponent(
        `I would like to report a shout by: @${shoutUser}\n\nShout ID: ${shoutId}\n\nReason: ${selectedReason}\n\nDetails:`
      );
      await router.push(`/support?subject=${subject}&message=${message}`);
      toast.success('Report initiated');
      onClose();
    } catch (error) {
      toast.error('Failed to initiate report');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog.Root open={isOpen}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 p-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="rounded-xl bg-white p-5">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5 text-gray-600" />
            </div>

            <AlertDialog.Title className="text-base font-semibold text-gray-900">
              Report Shout
            </AlertDialog.Title>

            <AlertDialog.Description className="mt-2 text-sm text-gray-500">
              Select a reason for reporting this shout.
            </AlertDialog.Description>

            {/* Dropdown */}
            <div className="mt-4 relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm text-left flex items-center justify-between hover:border-gray-300 transition-colors"
              >
                <span
                  className={selectedReason ? 'text-gray-900' : 'text-gray-400'}
                >
                  {selectedReason || 'Select a reason...'}
                </span>
                <motion.div
                  animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </motion.div>
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.1 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-10"
                  >
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason.label}
                        onClick={() => {
                          setSelectedReason(reason.label);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 ${
                          selectedReason === reason.label ? 'bg-gray-50' : ''
                        }`}
                      >
                        <div className="text-sm font-medium text-gray-900">
                          {reason.label}
                        </div>
                        <div className="text-xs text-gray-500">
                          {reason.description}
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Acknowledgment */}
            <div className="mt-4">
              <label
                className="flex items-start gap-3 cursor-pointer"
                onClick={() => setAcknowledged(!acknowledged)}
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    acknowledged
                      ? 'bg-gray-900 border-gray-900'
                      : 'border-gray-300'
                  }`}
                >
                  {acknowledged && <Check className="w-3 h-3 text-white" />}
                </div>
                <span className="text-sm text-gray-700">
                  I am reporting this shout in good faith
                </span>
              </label>

              <button
                type="button"
                onClick={() =>
                  setShowFullAcknowledgment(!showFullAcknowledgment)
                }
                className="ml-8 mt-2 text-xs text-gray-400 flex items-center gap-1 hover:text-gray-600 transition-colors"
              >
                <motion.div
                  animate={{ rotate: showFullAcknowledgment ? 90 : 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <ChevronRight className="w-3 h-3" />
                </motion.div>
                View full acknowledgment
              </button>

              <AnimatePresence>
                {showFullAcknowledgment && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden ml-8"
                  >
                    <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg whitespace-pre-line">
                      {FULL_ACKNOWLEDGMENT}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 flex gap-3">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={onClose}
                  className="flex-1 h-10 px-4 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>

              <AlertDialog.Action asChild>
                <button
                  onClick={handleReport}
                  disabled={!selectedReason || !acknowledged || isSubmitting}
                  className={`flex-1 h-10 px-4 text-sm font-medium text-white rounded-lg transition-colors ${
                    !selectedReason || !acknowledged || isSubmitting
                      ? 'bg-gray-200 cursor-not-allowed text-gray-400'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                >
                  Continue
                </button>
              </AlertDialog.Action>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

export default ReportShoutAlert;
