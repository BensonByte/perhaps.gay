import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import closeSVG from '@/public/close_button.svg';
import Image from 'next/image';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { isValidUrl, signalIframe, isAdultContentUrl } from '@/utils/helpers';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import { motion, AnimatePresence } from 'framer-motion';
import { isBlockedDomain } from '@/components/core/user-profile/links-card';

const EditLinkModal = ({ id, title, url, isOpen, setIsOpen }) => {
  const [newTitle, setNewTitle] = useState(title);
  const [newUrl, setNewUrl] = useState(url);
  const [urlError, setUrlError] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const editMutation = useMutation(
    async ({ newTitle, newUrl }) => {
      const response = await axios.patch(`/api/links/${id}`, {
        newTitle,
        newUrl,
      });
      
      if (response.data.isAdultContent) {
        toast.success('Link updated. Adult content detected - profile updated accordingly.');
      } else {
        toast.success('Link updated successfully');
      }

      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['links', currentUser?.id] });
        signalIframe();
        setIsOpen(false);
      },
      onError: () => {
        toast.error('Failed to update link');
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      new URL(newUrl);
    } catch {
      setUrlError('Please enter a valid URL');
      return;
    }

    if (isBlockedDomain(newUrl)) {
      setUrlError('This domain is blocked for security reasons');
      return;
    }

    editMutation.mutate({ newTitle, newUrl });
  };

  const handleUrlChange = (event) => {
    const urlValue = event.target.value;
    setNewUrl(urlValue);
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
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 pb-4">
                    <Dialog.Title className="text-xl font-semibold text-gray-900">
                      Edit Link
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
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                          placeholder="Link Title (e.g., My Website, Twitter)"
                          maxLength={50}
                        />
                      </div>

                      {/* URL Input */}
                      <div>
                        <input
                          value={newUrl}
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

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={urlError || editMutation.isLoading}
                        className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-medium text-[15px] 
                                 transition-all hover:bg-slate-800 disabled:opacity-70 disabled:hover:bg-slate-900
                                 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                      >
                        {editMutation.isLoading ? 'Updating...' : 'Update Link'}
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
  );
};

export default EditLinkModal;
