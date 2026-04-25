import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { X, ExternalLink, Share2 } from 'lucide-react';
import {
  isValidUrl,
  signalIframe,
  getSocialMediaName,
  isAdultContentUrl,
} from '@/utils/helpers';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import useEditableLinks from '@/hooks/useEditableLinks';
import useLinks from '@/hooks/useLinks';
import * as Switch from '@radix-ui/react-switch';
import ProSubscriptionModal from './pro-subscription-modal';
import { isBlockedDomain } from '@/components/core/user-profile/links-card';

const AddLinkModal = ({ isOpen, setIsOpen }) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [isSocial, setIsSocial] = useState(false);
  const [isInstantRedirect, setIsInstantRedirect] = useState(false);
  const [urlError, setUrlError] = useState('');
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, isEditingOwnPage, targetUserId } = useEditableUser();
  const { data: userLinks, effectiveUserId } = useEditableLinks();
  const queryClient = useQueryClient();

  const addLinkMutation = useMutation(
    async (newLink) => {
      const { data } = await axios.post('/api/links', { ...newLink, targetUserId });
      if (data.status === 'LIMIT_REACHED' && !editableUser?.hasPurchasedPro) {
        return { limitReached: true, message: data.message };
      }
      return data.data;
    },
    {
      onSuccess: (response) => {
        if (response?.limitReached && !editableUser?.hasPurchasedPro) {
          setIsProModalOpen(true);
          toast.error(response.message);
          return;
        }
        queryClient.invalidateQueries(['editableLinks', effectiveUserId]);
        setTitle('');
        setUrl('');
        setIsSocial(false);
        signalIframe();
        setIsOpen(false);
        toast.success('Added');
      },
      onError: () => toast.error('Failed'),
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      toast.error('Fill in all fields');
      return;
    }

    try {
      new URL(url);
    } catch {
      setUrlError('Invalid URL');
      return;
    }

    if (isBlockedDomain(url)) {
      setUrlError('Domain blocked');
      return;
    }

    if (isInstantRedirect) {
      // Collaborators can't set redirect URL
      if (!isEditingOwnPage) {
        toast.error('Collaborators cannot set redirect URLs');
        return;
      }
      try {
        await axios.patch('/api/edit', { redirectUrl: url, targetUserId });
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['users']);
        queryClient.invalidateQueries(['targetUser', targetUserId]);
        toast.success('Redirect set');
        signalIframe();
        setIsOpen(false);
        return;
      } catch {
        toast.error('Failed');
        return;
      }
    }

    if (isSocial) {
      const { name } = getSocialMediaName(url);
      if (name === 'link') {
        toast.error('Unsupported platform');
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

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setUrl(val);
    setUrlError('');
    if (val) {
      try {
        new URL(val);
        if (isBlockedDomain(val)) setUrlError('Domain blocked');
        else if (!isValidUrl(val)) setUrlError('Invalid URL');
        if (isValidUrl(val) && isAdultContentUrl(val)) {
          toast('Adult content detected', { icon: '⚠️' });
        }
      } catch {
        setUrlError('Invalid URL');
      }
    }
  };

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Dialog.Title className="text-base font-semibold text-gray-900">
                Add Link
              </Dialog.Title>
              <Dialog.Close className="p-1 text-gray-400 hover:text-gray-600 rounded">
                <X className="w-4 h-4" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                  placeholder="My Website"
                  maxLength={50}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  URL
                </label>
                <input
                  value={url}
                  onChange={handleUrlChange}
                  className={`w-full h-9 px-3 text-sm border rounded-md ${
                    urlError ? 'border-red-300' : 'border-gray-200'
                  }`}
                  placeholder="https://..."
                />
                {urlError && (
                  <p className="text-xs text-red-600 mt-1">{urlError}</p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div>
                    <p className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Instant Redirect
                    </p>
                    <p className="text-xs text-gray-500">Bypass your profile</p>
                  </div>
                  <Switch.Root
                    checked={isInstantRedirect}
                    onCheckedChange={(checked) => {
                      setIsInstantRedirect(checked);
                      if (checked) setIsSocial(false);
                    }}
                    className="w-9 h-5 bg-gray-200 rounded-full data-[state=checked]:bg-gray-900"
                  >
                    <Switch.Thumb className="block w-4 h-4 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[18px] shadow-sm" />
                  </Switch.Root>
                </div>

                {!isInstantRedirect && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <div>
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5" />
                        Social Icon
                      </p>
                      <p className="text-xs text-gray-500">Display as icon</p>
                    </div>
                    <Switch.Root
                      checked={isSocial}
                      onCheckedChange={setIsSocial}
                      className="w-9 h-5 bg-gray-200 rounded-full data-[state=checked]:bg-gray-900"
                    >
                      <Switch.Thumb className="block w-4 h-4 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[18px] shadow-sm" />
                    </Switch.Root>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!!urlError || addLinkMutation.isLoading}
                className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
              >
                {addLinkMutation.isLoading
                  ? 'Adding...'
                  : isInstantRedirect
                  ? 'Set Redirect'
                  : 'Add Link'}
              </button>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default AddLinkModal;
