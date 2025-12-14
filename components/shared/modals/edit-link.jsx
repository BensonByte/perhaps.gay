import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { isValidUrl, signalIframe, isAdultContentUrl } from '@/utils/helpers';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import { isBlockedDomain } from '@/components/core/user-profile/links-card';

const EditLinkModal = ({ id, title, url, isOpen, setIsOpen }) => {
  const [newTitle, setNewTitle] = useState(title);
  const [newUrl, setNewUrl] = useState(url);
  const [urlError, setUrlError] = useState('');

  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const editMutation = useMutation(
    async ({ newTitle, newUrl }) => {
      const response = await axios.patch(`/api/links/${id}`, {
        newTitle,
        newUrl,
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['links', currentUser?.id] });
        signalIframe();
        setIsOpen(false);
        toast.success('Saved');
      },
      onError: () => toast.error('Failed'),
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) {
      toast.error('Fill in all fields');
      return;
    }

    try {
      new URL(newUrl);
    } catch {
      setUrlError('Invalid URL');
      return;
    }

    if (isBlockedDomain(newUrl)) {
      setUrlError('Domain blocked');
      return;
    }

    editMutation.mutate({ newTitle, newUrl });
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setNewUrl(val);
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
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              Edit Link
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
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                maxLength={50}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                URL
              </label>
              <input
                value={newUrl}
                onChange={handleUrlChange}
                className={`w-full h-9 px-3 text-sm border rounded-md ${
                  urlError ? 'border-red-300' : 'border-gray-200'
                }`}
              />
              {urlError && (
                <p className="text-xs text-red-600 mt-1">{urlError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!!urlError || editMutation.isLoading}
              className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
            >
              {editMutation.isLoading ? 'Saving...' : 'Save'}
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default EditLinkModal;
