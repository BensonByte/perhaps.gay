import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import {
  X,
  Copy,
  Download,
  Check,
  Link2,
  QrCode,
  ChevronDown,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import toast from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditingContext from '@/hooks/useEditingContext';
import { motion, AnimatePresence } from 'framer-motion';

const ShareModal = ({ isOpen, setIsOpen }) => {
  const { data: currentUser } = useCurrentUser();
  const { editingUser, isEditingOwnPage } = useEditingContext();
  const displayUser = isEditingOwnPage ? currentUser : editingUser;
  const [selectedDomain, setSelectedDomain] = useState('vibez.lol');
  const userProfileLink = `https://${selectedDomain}/${displayUser?.handle}`;
  const [isCopied, setIsCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const domains = ['vibez.lol', 'perhaps.gay'];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(userProfileLink);
    setIsCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code');
    const pngUrl = canvas
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${displayUser?.handle || 'profile'}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('QR code downloaded!');
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <Dialog.Title className="text-base font-semibold text-gray-900">
                    Share Profile
                  </Dialog.Title>
                  <p className="text-xs text-gray-500">
                    @{displayUser?.handle}
                    {!isEditingOwnPage && <span className="text-blue-500 ml-1">(team page)</span>}
                  </p>
                </div>
              </div>
              <Dialog.Close className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </Dialog.Close>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* URL Section */}
              <div className="mb-4">
                <label className="text-xs font-medium text-gray-500 mb-2 block">
                  Your Link
                </label>
                <div className="flex gap-2">
                  <div
                    onClick={handleCopyLink}
                    className="flex-1 flex items-center gap-2 h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <span className="flex-1 text-sm text-gray-900 font-medium truncate">
                      {selectedDomain}/{displayUser?.handle}
                    </span>
                    <div
                      className={`p-1.5 rounded-lg transition-colors ${
                        isCopied
                          ? 'bg-green-100 text-green-600'
                          : 'bg-white text-gray-400 group-hover:text-gray-600'
                      }`}
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Domain Selector */}
              <div className="mb-5">
                <label className="text-xs font-medium text-gray-500 mb-2 block">
                  Domain
                </label>
                <div className="flex gap-2">
                  {domains.map((domain) => (
                    <button
                      key={domain}
                      onClick={() => setSelectedDomain(domain)}
                      className={`flex-1 h-10 text-sm font-medium rounded-xl border transition-all ${
                        selectedDomain === domain
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {domain}
                    </button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-3 bg-white text-xs text-gray-400">
                    or
                  </span>
                </div>
              </div>

              {/* QR Code Toggle */}
              <button
                onClick={() => setShowQR(!showQR)}
                className="w-full flex items-center justify-between h-11 px-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <QrCode className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">
                    QR Code
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    showQR ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* QR Code Section */}
              <AnimatePresence>
                {showQR && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4">
                      <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col items-center">
                        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                          <QRCodeCanvas
                            id="qr-code"
                            value={userProfileLink}
                            size={140}
                            level="M"
                            bgColor="#ffffff"
                            fgColor="#111827"
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-3 mb-4">
                          Scan to visit profile
                        </p>
                        <button
                          onClick={downloadQRCode}
                          className="h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PNG
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
              <button
                onClick={handleCopyLink}
                className="w-full h-11 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                {isCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ShareModal;
