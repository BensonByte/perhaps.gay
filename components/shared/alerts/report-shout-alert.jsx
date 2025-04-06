import React, { useState } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useRouter } from 'next/router';
import { ChevronDown, Check, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const REPORT_REASONS = [
  {
    label: 'Harmful or Dangerous Content',
    description: 'Content that promotes harm, violence, or dangerous activities'
  },
  {
    label: 'NSFW Content',
    description: 'Inappropriate or adult content'
  },
  {
    label: 'Spam or Misleading',
    description: 'Repetitive, unwanted, or deceptive content'
  },
  {
    label: 'Harassment or Bullying',
    description: 'Targeted abuse or harassment of others'
  },
  {
    label: 'Hate Speech',
    description: 'Content promoting hate or discrimination'
  },
  {
    label: 'Other',
    description: 'Other issues not listed above'
  }
];

const FULL_ACKNOWLEDGMENT = `By reporting this shout, I acknowledge and agree that:

• This report is being made in good faith and for legitimate concerns
• False or malicious reports may result in account suspension
• I have reviewed the report guidelines and terms of service`;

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
      const message = encodeURIComponent(`I would like to report a shout by: @${shoutUser}\n\nShout ID: ${shoutId}\n\nReason for report: ${selectedReason}\n\nAdditional details:`);
      
      // Navigate to support page with pre-filled data
      await router.push(`/support?subject=${subject}&message=${message}`);
      
      // Show success toast
      toast.success('Report initiated. Please provide any additional details.');
      
      // Close the modal
      onClose();
    } catch (error) {
      console.error('Error initiating report:', error);
      toast.error('Failed to initiate report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog.Root open={isOpen}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-gray-800/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-[400px] -translate-x-1/2 -translate-y-1/2 p-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
          <div className="rounded-2xl bg-white p-6 shadow-xl">
            <AlertDialog.Title className="text-xl font-semibold text-gray-900">
              Report Shout
            </AlertDialog.Title>

            <AlertDialog.Description className="mt-3 text-sm text-gray-500">
              Please select a reason for reporting this shout. This will help us better understand and address your concerns.
            </AlertDialog.Description>

            <div className="mt-4 relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-left flex items-center justify-between hover:border-gray-400 transition-colors duration-200 focus:outline-none"
              >
                <span className={selectedReason ? 'text-gray-900' : 'text-gray-500'}>
                  {selectedReason || 'Select a reason...'}
                </span>
                <motion.div
                  animate={{ rotate: isDropdownOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown size={16} className="text-gray-500" />
                </motion.div>
              </button>
              
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-xl shadow-lg overflow-hidden z-10"
                  >
                    {REPORT_REASONS.map((reason) => (
                      <motion.button
                        key={reason.label}
                        onClick={() => {
                          setSelectedReason(reason.label);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full px-4 py-3 text-left transition-colors duration-200 border-b border-gray-100 last:border-0 ${
                          selectedReason === reason.label ? 'bg-gray-50' : ''
                        } hover:bg-gray-50`}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="text-sm font-medium text-gray-900">{reason.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{reason.description}</div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setAcknowledged(!acknowledged)}
                  className={`flex-shrink-0 w-5 h-5 rounded border transition-colors duration-200 flex items-center justify-center ${
                    acknowledged 
                      ? 'bg-slate-900 border-slate-900' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {acknowledged && <Check size={12} className="text-white" />}
                </button>
                <label className="text-sm text-gray-900 font-medium select-none cursor-pointer" onClick={() => setAcknowledged(!acknowledged)}>
                  I am reporting this shout in good faith
                </label>
              </div>
              
              <div className="pl-8">
                <button
                  type="button"
                  onClick={() => setShowFullAcknowledgment(!showFullAcknowledgment)}
                  className="text-sm text-gray-500 flex items-center gap-1 hover:text-gray-700 transition-colors duration-200"
                >
                  <motion.div
                    animate={{ rotate: showFullAcknowledgment ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight size={14} />
                  </motion.div>
                  View full acknowledgment
                </button>
                
                <AnimatePresence>
                  {showFullAcknowledgment && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg whitespace-pre-line">
                        {FULL_ACKNOWLEDGMENT}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>

              <AlertDialog.Action asChild>
                <button
                  onClick={handleReport}
                  disabled={!selectedReason || !acknowledged || isSubmitting}
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium text-white transition-colors ${
                    !selectedReason || !acknowledged || isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-slate-900 hover:bg-slate-800'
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