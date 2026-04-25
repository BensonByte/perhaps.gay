import React from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertTriangle } from 'lucide-react';

const CustomAlert = ({ isOpen, onClose, onConfirm, title, description }) => {
  const isDelete = title.toLowerCase().includes('delete');

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={onClose}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 p-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="rounded-xl bg-white p-5">
            {isDelete && (
              <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mb-4">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            )}

            <AlertDialog.Title className="text-base font-semibold text-gray-900">
              {title}
            </AlertDialog.Title>

            <AlertDialog.Description className="mt-2 text-sm text-gray-500">
              {description}
            </AlertDialog.Description>

            <div className="mt-5 flex gap-3">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={onClose}
                  className="flex-1 h-10 px-4 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>

              <AlertDialog.Action asChild>
                <button
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className={`flex-1 h-10 px-4 text-sm font-medium text-white rounded-lg transition-colors ${
                    isDelete
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                >
                  {isDelete ? 'Delete' : 'Confirm'}
                </button>
              </AlertDialog.Action>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

export default CustomAlert;
