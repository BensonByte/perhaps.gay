import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Input, Label } from '@/components/ui/components';

const HandleChangeModal = ({ 
  isOpen, 
  onClose, 
  currentHandle,
  onConfirm,
  isLoading,
  handleError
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

  const handleConfirm = () => {
    onConfirm(newHandle);
    setShowConfirm(false);
  };

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="bg-black/60 fixed inset-0 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed top-[50%] left-[50%] max-h-[85vh] w-[90vw] max-w-[450px] 
            translate-x-[-50%] translate-y-[-50%] rounded-xl bg-white p-6 shadow-xl focus:outline-none z-50">
            <Dialog.Title className="text-xl font-semibold mb-4">
              Change Handle
            </Dialog.Title>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="space-y-2">
                    <h4 className="font-medium text-amber-800">Warning: Handle Release</h4>
                    <div className="text-sm text-amber-700 space-y-1">
                      <p>
                        <span className="font-medium">@{currentHandle}</span> will become available 
                        for others to claim immediately after changing.
                      </p>
                      <p className="text-xs">
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newHandle" className="text-sm font-medium text-gray-700">New Handle</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                  <Input
                    id="newHandle"
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value.trim())}
                    placeholder="new-handle"
                    className={`pl-7 ${handleError ? 'border-red-500' : ''}`}
                  />
                </div>
                {handleError && (
                  <div className="text-sm text-red-500">{handleError}</div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || newHandle === currentHandle || !newHandle}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800
                           disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Changing...' : 'Change Handle'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <AlertDialog.Root open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="bg-black/60 fixed inset-0 z-[60] backdrop-blur-sm" />
          <AlertDialog.Content className="fixed top-[50%] left-[50%] max-h-[85vh] w-[90vw] max-w-[400px] 
            translate-x-[-50%] translate-y-[-50%] rounded-xl bg-white p-6 shadow-xl focus:outline-none z-[60]">
            <AlertDialog.Title className="text-lg font-semibold text-red-600 mb-3">
              Final Confirmation
            </AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-gray-600 mb-4">
              Are you absolutely sure you want to change your handle from{' '}
              <span className="font-medium text-gray-900">@{currentHandle}</span> to{' '}
              <span className="font-medium text-gray-900">@{newHandle}</span>?
            </AlertDialog.Description>

            <div className="flex justify-end gap-3">
              <AlertDialog.Cancel className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100">
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={handleConfirm}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Yes, Change Handle
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
};

export default HandleChangeModal; 