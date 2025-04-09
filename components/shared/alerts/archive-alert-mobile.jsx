import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import * as AlertDialog from '@radix-ui/react-alert-dialog';

const ArchiveAlertMobile = ({ isOpen, onClose, onConfirm, isArchived }) => {
  const handleConfirm = () => {
    onConfirm();
    toast.success(isArchived ? 'Link unarchived' : 'Link archived');
  };

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={onClose}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-gray-800/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-[400px] -translate-x-1/2 -translate-y-1/2 p-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white p-6 shadow-xl"
          >
            <AlertDialog.Title className="text-xl font-semibold text-gray-900">
              {!isArchived ? 'Archive Link?' : 'Unarchive Link?'}
            </AlertDialog.Title>

            <AlertDialog.Description className="mt-3 text-sm text-gray-500">
              {!isArchived
                ? "Archived links will still work - they just won't show up on your main page."
                : 'By unarchiving this link, it will show up on your main page again.'}
            </AlertDialog.Description>

            <div className="mt-6 flex gap-3">
              <AlertDialog.Cancel asChild>
                <button
                  onClick={onClose}
                  className="flex-1 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>

              <AlertDialog.Action asChild>
                <button
                  onClick={handleConfirm}
                  className="flex-1 rounded-xl px-4 py-3 text-sm font-medium text-white transition-colors bg-slate-900 hover:bg-slate-800"
                >
                  {!isArchived ? 'Archive' : 'Unarchive'}
                </button>
              </AlertDialog.Action>
            </div>
          </motion.div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

export default ArchiveAlertMobile;
