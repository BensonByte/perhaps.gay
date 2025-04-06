import LinksEditor from '../../components/core/admin-panel/links-editor';
import Layout from '@/components/layout/Layout';
import useMediaQuery from '@/hooks/use-media-query';
import Head from 'next/head';
import ProBannerWrapper from '@/components/core/pro-banner-wrapper';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';

const Admin = () => {
  const { isMobile } = useMediaQuery();
  const { data: currentUser } = useCurrentUser();
  const router = useRouter();
  const [showSuspensionModal, setShowSuspensionModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [domain, setDomain] = useState('');

  useEffect(() => {
    if (currentUser?.isSuspended) {
      setShowSuspensionModal(true);
    }
  }, [currentUser?.isSuspended]);

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  const handleAppeal = () => {
    router.push('/appeals');
  };

  return (
    <>
      <Head>
        <title>{domain} | Links</title>
      </Head>
      <Layout>
        <div className="w-full lg:basis-3/5 pl-4 pr-4 border-r overflow-scroll">
          <LinksEditor />
          {isMobile && <div className="h-[40px] mb-24" />}
        </div>
      </Layout>
      <ProBannerWrapper />

      {/* Suspension Modal */}
      <Dialog.Root open={showSuspensionModal} onOpenChange={setShowSuspensionModal}>
        <AnimatePresence>
          {showSuspensionModal && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 backdrop-blur-sm bg-gray-800 bg-opacity-50 z-50"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ 
                      duration: 0.15,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 pb-4">
                      <Dialog.Title className="text-xl font-semibold text-red-600">
                        Account Suspended
                      </Dialog.Title>
                      <Dialog.Close 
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
                      >
                        <div className="space-y-4">
                          <p className="text-gray-700">
                            Your account has been suspended. While suspended, you can:
                          </p>
                          <ul className="list-disc list-inside space-y-2 text-gray-700">
                            <li>Submit an appeal</li>
                            <li>Remove information from your profile</li>
                            <li>Delete your account</li>
                          </ul>

                          <div className="border-2 border-red-100 rounded-xl p-4 bg-red-50 mt-6">
                            <p className="text-sm text-red-700">
                              Most actions are restricted while your account is suspended. Submit an appeal to have your account reviewed.
                            </p>
                          </div>

                          <div className="flex justify-end space-x-3 mt-6">
                            <button
                              onClick={handleAppeal}
                              className="py-2 px-4 bg-red-600 text-white rounded-xl font-medium text-[15px] transition-all hover:bg-red-700 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            >
                              Submit Appeal
                            </button>
                            <Dialog.Close asChild>
                              <button
                                className="py-2 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium text-[15px] transition-all hover:bg-gray-200"
                              >
                                Close
                              </button>
                            </Dialog.Close>
                          </div>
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

      {/* Information Modal */}
      <Dialog.Root open={showInfoModal} onOpenChange={setShowInfoModal}>
        <AnimatePresence>
          {showInfoModal && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 backdrop-blur-sm bg-gray-800 bg-opacity-50 z-50"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ 
                      duration: 0.15,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 pb-4">
                      <Dialog.Title className="text-xl font-semibold text-gray-900">
                        Information
                      </Dialog.Title>
                      <Dialog.Close 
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
                      >
                        <div className="space-y-4">
                          <div className="text-gray-700">
                            {/* Information content goes here */}
                          </div>

                          <div className="flex justify-end space-x-3 mt-6">
                            <Dialog.Close asChild>
                              <button
                                className="py-2 px-4 bg-gray-100 text-gray-700 rounded-xl font-medium text-[15px] transition-all hover:bg-gray-200"
                              >
                                Close
                              </button>
                            </Dialog.Close>
                          </div>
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
    </>
  );
};

export default Admin;
