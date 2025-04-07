import { siteConfig } from '@/config/site';
import closeSVG from '@/public/close_button.svg';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import Image from 'next/image';
import { QRCodeCanvas } from 'qrcode.react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import { getCurrentBaseURL } from '@/utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';

const ShareModal = ({ isOpen, setIsOpen }) => {
  const { data: currentUser } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const [selectedDomain, setSelectedDomain] = useState('vibez.lol');
  const userProfileLink = `https://${selectedDomain}/${currentUser?.handle}`;
  const [isCopied, setIsCopied] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.domain-dropdown')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);
  const goTo = siteConfig.redirects;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(userProfileLink);
    setIsCopied(true);
    toast.success('Copied URL to clipboard!');
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code');
    const pngUrl = canvas
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream');
    let downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = currentUser?.handle
      ? `${currentUser?.handle}.png`
      : 'qr-code.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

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
                      Share your Link
                    </Dialog.Title>
                    <Dialog.Close 
                      onClick={() => setIsOpen(false)}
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
                      <Tabs.Root defaultValue="url" className="w-full">
                        <Tabs.List className="flex h-10 items-center rounded-lg bg-gray-50 p-1 text-gray-900 mb-6">
                          <Tabs.Trigger
                            value="url"
                            className="flex-1 rounded-md py-1.5 px-3 text-sm font-medium ring-offset-background transition-all 
                                     data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm
                                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                                     disabled:pointer-events-none disabled:opacity-50 text-gray-600"
                          >
                            URL
                          </Tabs.Trigger>
                          <Tabs.Trigger
                            value="QR"
                            className="flex-1 rounded-md py-1.5 px-3 text-sm font-medium ring-offset-background transition-all 
                                     data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm
                                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                                     disabled:pointer-events-none disabled:opacity-50 text-gray-600"
                          >
                            QR Code
                          </Tabs.Trigger>
                        </Tabs.List>

                        <motion.div layout>
                          <Tabs.Content value="url" className="mt-2 outline-none">
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.1 }}
                              className="flex flex-col gap-4"
                            >
                              <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-3">
                                  <div className="flex flex-col gap-2">
                                    <p className="text-sm text-gray-600 font-medium">Your current link:</p>
                                    <div className="flex items-center rounded-lg border bg-gray-50 p-3">
                                      <span className="text-sm text-gray-600 font-medium">{selectedDomain}</span>
                                      <span className="text-sm text-gray-600 font-medium">/</span>
                                      <span className="text-sm text-gray-700">{currentUser?.handle}</span>
                                    </div>
                                  </div>
                                  <div className="relative domain-dropdown">
                                    <p className="text-sm text-gray-600 mb-2">Choose your preferred domain:</p>
                                    <button
                                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                      className="w-full flex items-center justify-between rounded-lg border bg-white p-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500"
                                    >
                                      <span>{selectedDomain}</span>
                                      <svg
                                        className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                      </svg>
                                    </button>
                                    <AnimatePresence>
                                      {isDropdownOpen && (
                                        <motion.div
                                          initial={{ opacity: 0, y: -10 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          exit={{ opacity: 0, y: -10 }}
                                          transition={{ duration: 0.15 }}
                                          className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg"
                                        >
                                          {[
                                            "vibez.lol",
                                            "perhaps.gay",
                                            "linkhub.lol",
                                            "librelinks.bio"
                                          ].map((domain) => (
                                            <button
                                              key={domain}
                                              onClick={() => {
                                                setSelectedDomain(domain);
                                                setIsDropdownOpen(false);
                                              }}
                                              className={`w-full text-left px-4 py-2.5 text-sm ${selectedDomain === domain ? 'bg-gray-50 text-gray-900' : 'text-gray-700'} hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg`}
                                            >
                                              {domain}
                                            </button>
                                          ))}
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                </div>
                                <button
                                  onClick={handleCopyLink}
                                  className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-medium text-[15px] transition-all hover:bg-slate-800 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                >
                                  {isCopied ? 'Copied!' : 'Copy Link'}
                                </button>
                              </div>
                            </motion.div>
                          </Tabs.Content>

                          <Tabs.Content value="QR" className="mt-2 outline-none">
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.1 }}
                              className="flex flex-col gap-4"
                            >
                              <div className="flex flex-col items-center gap-4">
                                <div className="rounded-xl border bg-white p-4">
                                  <QRCodeCanvas
                                    id="qr-code"
                                    value={userProfileLink}
                                    size={200}
                                    level="H"
                                    imageSettings={{
                                      src: currentUser?.image || '/placeholder.png',
                                      x: undefined,
                                      y: undefined,
                                      height: 40,
                                      width: 40,
                                      excavate: true
                                    }}
                                  />
                                </div>
                                <div className="w-full relative domain-dropdown">
                                  <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="w-full flex items-center justify-between rounded-lg border bg-white p-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500"
                                  >
                                    <span>{selectedDomain}</span>
                                    <svg
                                      className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                  </button>
                                  <AnimatePresence>
                                    {isDropdownOpen && (
                                      <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg"
                                      >
                                        {[
                                          "vibez.lol",
                                          "perhaps.gay",
                                          "linkhub.lol",
                                          "librelinks.bio"
                                        ].map((domain) => (
                                          <button
                                            key={domain}
                                            onClick={() => {
                                              setSelectedDomain(domain);
                                              setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2.5 text-sm ${selectedDomain === domain ? 'bg-gray-50 text-gray-900' : 'text-gray-700'} hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg`}
                                          >
                                            {domain}
                                          </button>
                                        ))}
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                                <button
                                  onClick={downloadQRCode}
                                  className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-medium text-[15px] transition-all hover:bg-slate-800 disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                >
                                  Download QR Code
                                </button>
                              </div>
                            </motion.div>
                          </Tabs.Content>
                        </motion.div>
                      </Tabs.Root>

                      {/* Social Links Info */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 border border-gray-200 bg-gradient-to-b from-white to-gray-50 p-5 rounded-xl shadow-sm"
                      >
                        <p className="text-sm text-gray-700 leading-relaxed text-center">
                          Share your profile on your favorite platforms:
                          <span className="flex justify-center gap-3 mt-3">
                            <a
                              target="_blank"
                              href={goTo.twitter}
                              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-center"
                              rel="noopener noreferrer"
                            >
                              Twitter
                            </a>
                            <a
                              target="_blank" 
                              href={goTo.instagram}
                              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-center"
                              rel="noopener noreferrer"
                            >
                              Instagram
                            </a>
                            <a
                              target="_blank"
                              href={goTo.linkedin} 
                              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-center"
                              rel="noopener noreferrer"
                            >
                              LinkedIn
                            </a>
                          </span>
                        </p>
                      </motion.div>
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
};

export default ShareModal;
