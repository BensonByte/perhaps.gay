import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';
import { isValidUrl, signalIframe, getSocialMediaName, isAdultContentUrl } from '@/utils/helpers';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import useLinks from '@/hooks/useLinks';
import * as Switch from '@radix-ui/react-switch';
import { motion, AnimatePresence } from 'framer-motion';
import ProSubscriptionModal from './pro-subscription-modal';
import { isBlockedDomain } from '@/components/core/user-profile/links-card';

const AddLinkModal = ({ isOpen, setIsOpen }) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [isSocial, setIsSocial] = useState(false);
  const [isInstantRedirect, setIsInstantRedirect] = useState(false);
  const [urlError, setUrlError] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [showPlatforms, setShowPlatforms] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { data: userLinks } = useLinks(currentUser?.id);
  const queryClient = useQueryClient();

  const addLinkMutation = useMutation(
    async (newLink) => {
      const { data } = await axios.post('/api/links', newLink);
      
      if (data.status === 'LIMIT_REACHED' && !currentUser?.hasPurchasedPro) {
        return { limitReached: true, message: data.message };
      }

      if (data.isAdultContent) {
        toast.success('Link added. Adult content detected - profile updated accordingly.');
      } else {
        toast.success('Link added successfully');
      }
      
      return data.data;
    },
    {
      onSuccess: (response) => {
        // Check if we hit the limit and user hasn't purchased pro
        if (response.limitReached && !currentUser?.hasPurchasedPro) {
          setIsProModalOpen(true);
          toast.error(response.message);
          return;
        }

        // Normal success flow
        queryClient.invalidateQueries(['links', currentUser?.id]);
        setTitle('');
        setUrl('');
        setIsSocial(false);
        signalIframe();
        setIsOpen(false);
      },
      onError: () => {
        toast.error('Failed to add link');
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !url.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      new URL(url);
    } catch {
      setUrlError('Please enter a valid URL');
      return;
    }

    if (isBlockedDomain(url)) {
      setUrlError('This domain is blocked for security reasons');
      return;
    }

    // If it's an instant redirect, update the user's redirectUrl instead of creating a link
    if (isInstantRedirect) {
      try {
        await axios.patch('/api/edit', {
          redirectUrl: url
        });
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['users']); // Also invalidate any user queries
        toast.success('Instant redirect URL set');
        signalIframe();
        setIsOpen(false);
        return;
      } catch (error) {
        console.error('Failed to set redirect URL:', error);
        toast.error('Failed to set redirect URL');
        return;
      }
    }

    // Validate social links
    if (isSocial) {
      try {
        const { name } = getSocialMediaName(url);
        if (name === 'link') {
          toast.error('This URL is not from a supported social media platform. We currently support Twitter/X, Facebook, Pinterest, Discord, and Telegram.');
          return;
        }
      } catch (error) {
        toast.error('Please enter a valid social media URL');
        return;
      }
    }

    await addLinkMutation.mutateAsync({
      title,
      url,
      isSocial,
      order: userLinks?.length || 0,
    });
  };

  const handleUrlChange = (event) => {
    const urlValue = event.target.value;
    setUrl(urlValue);
    setUrlError('');

    if (urlValue) {
      try {
        new URL(urlValue);
        if (isBlockedDomain(urlValue)) {
          setUrlError('This domain is blocked for security reasons');
          toast.error('This domain is blocked for security reasons', {
            duration: 4000,
            icon: '🚫'
          });
        } else if (!isValidUrl(urlValue)) {
          setUrlError('Please enter a valid URL starting with http:// or https://');
        }

        // Show warning if adult content is detected
        if (isValidUrl(urlValue) && isAdultContentUrl(urlValue)) {
          toast('Adult content detected - this will enable age restriction on your profile', {
            icon: '⚠️',
            duration: 5000
          });
        }
      } catch {
        setUrlError('Please enter a valid URL');
      }
    }
  };

  // Add helper text for social links when toggle is on
  const getSocialLinksHelperText = () => {
    if (!isSocial) return null;

    return (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="mt-2"
      >
        <button
          type="button"
          onClick={() => setShowPlatforms(!showPlatforms)}
          className="text-xs text-slate-600 hover:text-slate-900 underline transition-colors"
        >
          {showPlatforms ? 'Hide supported platforms' : 'View supported platforms'}
        </button>
        <AnimatePresence>
          {showPlatforms && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 text-xs text-gray-500 flex flex-col gap-1"
            >
              <span>• Twitter/X (twitter.com, x.com)</span>
              <span>• Facebook (facebook.com, fb.com)</span>
              <span>• Pinterest (pinterest.com)</span>
              <span>• Discord (discord.com, discord.gg)</span>
              <span>• Telegram (t.me)</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <>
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
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 pb-4">
                      <Dialog.Title className="text-xl font-semibold text-gray-900">
                        Add New Link
                      </Dialog.Title>
                      <Dialog.Close 
                        onClick={() => setIsOpen(false)}
                        className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                      >
                        <Image priority src={closeSVG} alt="close" />
                      </Dialog.Close>
                    </div>

                    {/* Form */}
                    <div className="p-6 pt-2">
                      <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Title Input */}
                        <div>
                          <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                            placeholder="Link Title (e.g., My Website, Twitter)"
                            maxLength={50}
                          />
                        </div>

                        {/* URL Input */}
                        <div>
                          <input
                            value={url}
                            onChange={handleUrlChange}
                            className={`w-full px-4 py-3 rounded-xl border ${
                              urlError ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-slate-500'
                            } focus:outline-none focus:ring-2 focus:border-transparent transition-all`}
                            placeholder="URL (e.g., https://example.com)"
                          />
                          {urlError && (
                            <p className="mt-1 text-sm text-red-500">
                              {urlError}
                            </p>
                          )}
                        </div>

                        {/* Instant Redirect Toggle */}
                        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-700">
                              Make this an Instant Redirect
                            </span>
                            <span className="text-xs text-gray-500">
                              Visitors will be instantly redirected to this URL
                            </span>
                            {isInstantRedirect && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-2 text-xs text-amber-600"
                              >
                                ⚠️ Visitors will see a warning before being redirected
                              </motion.div>
                            )}
                          </div>
                          <Switch.Root
                            checked={isInstantRedirect}
                            onCheckedChange={(checked) => {
                              setIsInstantRedirect(checked);
                              if (checked) setIsSocial(false);
                            }}
                            className="w-[42px] h-[25px] bg-gray-200 rounded-full relative focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 data-[state=checked]:bg-amber-500"
                          >
                            <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full shadow-lg transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                          </Switch.Root>
                        </div>

                        {/* Social Media Toggle - Only show if not instant redirect */}
                        {!isInstantRedirect && (
                          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-gray-700">
                                Display as Social Icon
                              </span>
                              <span className="text-xs text-gray-500">
                                Shows as an icon at the top of your profile
                              </span>
                              <AnimatePresence>
                                {getSocialLinksHelperText()}
                              </AnimatePresence>
                            </div>
                            <Switch.Root
                              checked={isSocial}
                              onCheckedChange={setIsSocial}
                              className="w-[42px] h-[25px] bg-gray-200 rounded-full relative focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 data-[state=checked]:bg-slate-900"
                            >
                              <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full shadow-lg transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                            </Switch.Root>
                          </div>
                        )}

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={urlError || addLinkMutation.isLoading}
                          className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-medium text-[15px] 
                                   transition-all hover:bg-slate-800 disabled:opacity-70 disabled:hover:bg-slate-900
                                   focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                        >
                          {addLinkMutation.isLoading ? 'Adding...' : (isInstantRedirect ? 'Set Redirect URL' : 'Add Link')}
                        </button>
                      </form>
                    </div>
                  </motion.div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      <ProSubscriptionModal 
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default AddLinkModal;
