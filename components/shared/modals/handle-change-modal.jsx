import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { X, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

const HandleChangeModal = ({
  isOpen,
  onClose,
  currentHandle,
  onConfirm,
  isLoading,
  handleError,
}) => {
  const [newHandle, setNewHandle] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewHandle(currentHandle || '');
      setShowConfirm(false);
    }
  }, [isOpen, currentHandle]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const handleConfirmChange = () => {
    onConfirm(newHandle);
    setShowConfirm(false);
  };

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Dialog.Title className="text-base font-semibold text-gray-900">
                Change Handle
              </Dialog.Title>
              <Dialog.Close
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-4 h-4" />
              </Dialog.Close>
            </div>

            <form onSubmit={handleSubmit} className="p-4">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-md mb-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-amber-800">
                      <span className="font-medium">@{currentHandle}</span> will
                      become available to others.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  New handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                    @
                  </span>
                  <input
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value.trim())}
                    placeholder="new-handle"
                    className={`w-full h-9 pl-7 pr-3 text-sm border rounded-md ${
                      handleError ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                </div>
                {handleError && (
                  <p className="text-xs text-red-600 mt-1">{handleError}</p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isLoading || newHandle === currentHandle || !newHandle
                  }
                  className="flex-1 h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
                >
                  {isLoading ? 'Changing...' : 'Change'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <AlertDialog.Root open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-[60]" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] w-full max-w-sm bg-white rounded-lg shadow-lg p-4">
            <AlertDialog.Title className="text-base font-semibold text-gray-900 mb-2">
              Confirm Change
            </AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-gray-600 mb-4">
              Change from <span className="font-medium">@{currentHandle}</span>{' '}
              to <span className="font-medium">@{newHandle}</span>?
            </AlertDialog.Description>

            <div className="flex gap-2">
              <AlertDialog.Cancel className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50">
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={handleConfirmChange}
                className="flex-1 h-9 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
              >
                Confirm
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
};

export default HandleChangeModal;
