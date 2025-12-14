import * as AlertDialog from '@radix-ui/react-alert-dialog';

const DeleteAlert = ({ action, title, desc, confirmMsg, close }) => {
  return (
    <AlertDialog.Portal>
      <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
      <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg p-4">
        <AlertDialog.Title className="text-base font-semibold text-gray-900">
          {title}
        </AlertDialog.Title>
        <AlertDialog.Description className="mt-2 text-sm text-gray-600">
          {desc}
        </AlertDialog.Description>

        <div className="mt-4 flex gap-2">
          <AlertDialog.Cancel asChild>
            <button
              onClick={close}
              className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <button
              onClick={() => {
                if (action) action();
                if (close) close();
              }}
              className="flex-1 h-9 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
            >
              {confirmMsg || 'Delete'}
            </button>
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  );
};

export default DeleteAlert;
