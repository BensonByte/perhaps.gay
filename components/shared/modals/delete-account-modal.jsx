import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, AlertTriangle } from 'lucide-react';

const CONFIRM_TEXT = 'delete my account';

const DeleteAccountModal = ({ isOpen, onClose, onConfirm, isLoading }) => {
  const [confirmText, setConfirmText] = useState('');
  const [isChecked, setIsChecked] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConfirmText('');
      setIsChecked(false);
    }
  }, [isOpen]);

  const isConfirmTextValid = confirmText.toLowerCase() === CONFIRM_TEXT;
  const canDelete = isConfirmTextValid && isChecked;

  const handleConfirm = () => {
    if (canDelete) {
      onConfirm();
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Dialog.Title className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Delete Account
            </Dialog.Title>
            <Dialog.Close
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Warning */}
            <div className="p-3 bg-red-50 border border-red-100 rounded-md mb-4">
              <p className="text-sm text-red-700 font-medium">
                This action is permanent and cannot be undone.
              </p>
              <p className="text-xs text-red-600 mt-1">
                All your data, links, analytics, and settings will be permanently deleted.
              </p>
            </div>

            {/* Type to confirm */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Type <span className="font-mono bg-gray-100 px-1 rounded text-red-600">{CONFIRM_TEXT}</span> to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="Type here..."
                className={`w-full h-9 px-3 text-sm border rounded-md transition-colors ${
                  confirmText.length > 0
                    ? isConfirmTextValid
                      ? 'border-green-300 focus:border-green-500 focus:ring-1 focus:ring-green-500'
                      : 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                    : 'border-gray-200 focus:border-gray-900 focus:ring-1 focus:ring-gray-900'
                } outline-none`}
              />
              {confirmText.length > 0 && (
                <p className={`text-xs mt-1 ${isConfirmTextValid ? 'text-green-600' : 'text-red-500'}`}>
                  {isConfirmTextValid ? '✓ Text matches' : 'Text doesn\'t match'}
                </p>
              )}
            </div>

            {/* Checkbox */}
            <label className="flex items-start gap-2.5 p-3 bg-gray-50 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-100 transition-colors mb-4">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => setIsChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <span className="text-xs text-gray-600">
                I understand that deleting my account is permanent and I will lose all my data forever.
              </span>
            </label>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={!canDelete || isLoading}
                className={`flex-1 h-9 text-sm font-medium rounded-md transition-colors ${
                  canDelete
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isLoading ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default DeleteAccountModal;
