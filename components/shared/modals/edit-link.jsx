import * as Dialog from '@radix-ui/react-dialog';
import { useState, useEffect } from 'react';
import { X, Clock, ChevronDown, Crown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { isValidUrl, signalIframe, isAdultContentUrl } from '@/utils/helpers';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import { isBlockedDomain } from '@/components/core/user-profile/links-card';
import ProSubscriptionModal from './pro-subscription-modal';

// Helper to format datetime-local value
const formatDateTimeLocal = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().slice(0, 16);
};

const EditLinkModal = ({ id, title, url, scheduledStart, scheduledEnd, isOpen, setIsOpen }) => {
  const [newTitle, setNewTitle] = useState(title);
  const [newUrl, setNewUrl] = useState(url);
  const [urlError, setUrlError] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  const [newScheduledStart, setNewScheduledStart] = useState('');
  const [newScheduledEnd, setNewScheduledEnd] = useState('');
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId, effectiveUserId } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const isPro = displayUser?.hasPurchasedPro;
  const queryClient = useQueryClient();

  // Initialize schedule fields when modal opens
  useEffect(() => {
    if (isOpen) {
      setNewTitle(title);
      setNewUrl(url);
      setNewScheduledStart(formatDateTimeLocal(scheduledStart));
      setNewScheduledEnd(formatDateTimeLocal(scheduledEnd));
      setShowSchedule(!!(scheduledStart || scheduledEnd));
    }
  }, [isOpen, title, url, scheduledStart, scheduledEnd]);

  const editMutation = useMutation(
    async ({ newTitle, newUrl, scheduledStart, scheduledEnd }) => {
      const response = await axios.patch(`/api/links/${id}`, {
        newTitle,
        newUrl,
        scheduledStart: scheduledStart || null,
        scheduledEnd: scheduledEnd || null,
        targetUserId,
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['editableLinks', effectiveUserId] });
        signalIframe();
        setIsOpen(false);
        toast.success('Saved');
      },
      onError: (err) => toast.error(err?.response?.data?.error || 'Failed'),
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

    // Validate schedule dates
    if (newScheduledStart && newScheduledEnd) {
      if (new Date(newScheduledStart) >= new Date(newScheduledEnd)) {
        toast.error('End date must be after start date');
        return;
      }
    }

    editMutation.mutate({ 
      newTitle, 
      newUrl,
      scheduledStart: newScheduledStart ? new Date(newScheduledStart).toISOString() : null,
      scheduledEnd: newScheduledEnd ? new Date(newScheduledEnd).toISOString() : null,
    });
  };

  const handleScheduleToggle = () => {
    if (!isPro && !showSchedule) {
      setIsProModalOpen(true);
      return;
    }
    setShowSchedule(!showSchedule);
    if (showSchedule) {
      // Clearing schedule
      setNewScheduledStart('');
      setNewScheduledEnd('');
    }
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
    <>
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

            {/* Schedule Section */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={handleScheduleToggle}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Schedule</span>
                  {!isPro && (
                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded flex items-center gap-0.5">
                      <Crown className="w-2.5 h-2.5" />
                      PRO
                    </span>
                  )}
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showSchedule ? 'rotate-180' : ''}`} />
              </button>

              {showSchedule && isPro && (
                <div className="p-3 space-y-3 border-t border-gray-200">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Show from
                    </label>
                    <input
                      type="datetime-local"
                      value={newScheduledStart}
                      onChange={(e) => setNewScheduledStart(e.target.value)}
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Hide after
                    </label>
                    <input
                      type="datetime-local"
                      value={newScheduledEnd}
                      onChange={(e) => setNewScheduledEnd(e.target.value)}
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
                  </div>
                  {(newScheduledStart || newScheduledEnd) && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewScheduledStart('');
                        setNewScheduledEnd('');
                      }}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      Clear schedule
                    </button>
                  )}
                </div>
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

    <ProSubscriptionModal
      isOpen={isProModalOpen}
      onClose={() => setIsProModalOpen(false)}
    />
    </>
  );
};

export default EditLinkModal;
