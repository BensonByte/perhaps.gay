import { toast } from 'react-hot-toast';
import * as AlertDialog from '@radix-ui/react-alert-dialog';

const ArchiveAlert = ({ isOpen, onClose, onConfirm, isArchived }) => {
  const handleConfirm = () => {
    onConfirm();
    toast.success(isArchived ? 'Unarchived' : 'Archived');
  };

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={onClose}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg p-4">
          <AlertDialog.Title className="text-base font-semibold text-gray-900">
            {isArchived ? 'Unarchive Link' : 'Archive Link'}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-gray-600">
            {isArchived
              ? 'This link will appear on your profile again.'
              : 'Archived links still work but will not show on your profile.'}
          </AlertDialog.Description>

          <div className="mt-4 flex gap-2">
            <AlertDialog.Cancel asChild>
              <button
                onClick={onClose}
                className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                onClick={handleConfirm}
                className="flex-1 h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
              >
                {isArchived ? 'Unarchive' : 'Archive'}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

export default ArchiveAlert;
