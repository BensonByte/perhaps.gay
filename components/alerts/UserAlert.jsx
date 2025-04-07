import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';
import { toast } from 'react-hot-toast';

export default function UserAlert() {
  const { data: session } = useSession();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchAlerts = async () => {
      if (!session?.user?.id) return;
      
      try {
        const response = await axios.get('/api/alerts/pending');
        setAlerts(response.data);
        if (response.data.length > 0) {
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Failed to fetch alerts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [session?.user?.id]);

  const handleDismiss = async () => {
    if (!alerts[currentAlertIndex]) return;

    try {
      const alertId = alerts[currentAlertIndex].id;
   //   console.log('Dismissing alert:', alertId);

      await axios.post(`/api/alerts/${alertId}/dismiss`);
      
      // Move to next alert or close modal if no more alerts
      if (currentAlertIndex < alerts.length - 1) {
        setCurrentAlertIndex(currentAlertIndex + 1);
      } else {
        setIsOpen(false);
        setAlerts([]);
        setCurrentAlertIndex(0);
      }
    } catch (error) {
      console.error('Failed to dismiss alert:', error);
      toast.error('Failed to dismiss alert');
    }
  };

  if (loading || alerts.length === 0) return null;

  const currentAlert = alerts[currentAlertIndex];
  if (!currentAlert) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="fixed inset-0 z-50 bg-gray-800/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <div className="fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-[600px] -translate-x-1/2 -translate-y-1/2 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ 
                    duration: 0.15,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className="bg-white w-full rounded-2xl shadow-xl overflow-hidden"
                >
                  <div className="bg-gray-50 border-b border-gray-100 flex items-center justify-between p-6 pb-4">
                    <Dialog.Title className="text-xl font-semibold text-gray-900">
                      {currentAlert.type === 'warning'
                        ? 'Important Alert'
                        : currentAlert.type === 'violation'
                        ? 'Account Notice'
                        : 'System Message'}
                    </Dialog.Title>
                    <Dialog.Close 
                      onClick={() => setIsOpen(false)}
                      className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                    >
                      <Image priority src={closeSVG} alt="close" />
                    </Dialog.Close>
                  </div>
                  <div className="p-6 pt-2">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.05 }}
                    >
                      <div className="space-y-3">
                        <div className="text-[15px] leading-relaxed">
                          <p className="text-gray-900 font-medium mb-6">
                            {(() => {
                              const hour = new Date().getHours();
                              if (hour < 12) return 'Good morning,';
                              if (hour < 18) return 'Good afternoon,';
                              return 'Good evening,';
                            })()} {session?.user?.name}, you have a new message to review:
                          </p>
                          <div className="bg-gray-50 rounded-lg p-6 border border-gray-100 shadow-sm">
                            <p className="text-gray-800 whitespace-pre-wrap">
                              {currentAlert.message.split('\n').map((line, i) => (
                                <span key={i}>
                                  {line}
                                  {i < currentAlert.message.split('\n').length - 1 && <br />}
                                </span>
                              ))}
                            </p>
                          </div>
                          <div className="mt-6 text-gray-600">
                            <p className="text-sm">Best regards,</p>
                            <p className="text-sm font-medium"></p>
                            <p className="text-sm text-gray-500">Customer Relations Team</p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-8">
                        <button
                          onClick={handleDismiss}
                          className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-medium text-[15px] transition-all hover:bg-slate-800 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                        >
                          <span>
                            {currentAlert.type === 'violation' || currentAlert.type === 'warning'
                              ? 'I Understand'
                              : currentAlertIndex < alerts.length - 1
                              ? 'Continue'
                              : 'Continue'}
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}