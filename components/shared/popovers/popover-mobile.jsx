import { Edit, ArchiveIcon, Trash } from 'lucide-react';
import EditLinkModal from '../modals/edit-link';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Drawer } from 'vaul';
import CustomAlert from '../alerts/custom-alert';
import { useState } from 'react';
import { motion } from 'framer-motion';

const PopoverMobile = ({
  id,
  title,
  url,
  isArchived,
  archiveProps,
  deleteAlertProps,
  closeDrawer,
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  return (
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm" />
      <Drawer.Content className="bg-white flex flex-col rounded-t-[20px] h-[33%] mt-24 fixed bottom-0 left-0 right-0">
        <div className="px-4">
          <div className="mx-auto mt-4 w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 mb-8" />
          
          <div className="space-y-2">
            <button 
              onClick={() => {
                setIsEditModalOpen(true);
                closeDrawer();
              }}
              className="group flex w-full items-center gap-4 rounded-xl p-4 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100"
            >
              <Edit className="w-5 h-5 text-gray-500" />
              <span className="text-base">Edit</span>
            </button>

            <EditLinkModal
              id={id}
              title={title}
              url={url}
              isOpen={isEditModalOpen}
              setIsOpen={setIsEditModalOpen}
            />

            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <button 
                  className="group flex w-full items-center gap-4 rounded-xl p-4 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100"
                >
                  <ArchiveIcon className="w-5 h-5 text-gray-500" />
                  <span className="text-base">
                    {!isArchived ? 'Archive' : 'Unarchive'}
                  </span>
                </button>
              </AlertDialog.Trigger>
              <CustomAlert {...archiveProps} />
            </AlertDialog.Root>

            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <button 
                  className="group flex w-full items-center gap-4 rounded-xl p-4 text-sm font-medium text-red-500 transition-all duration-200 hover:bg-red-50"
                >
                  <Trash className="w-5 h-5" />
                  <span className="text-base">Delete</span>
                </button>
              </AlertDialog.Trigger>
              <CustomAlert {...deleteAlertProps} />
            </AlertDialog.Root>
          </div>
        </div>
      </Drawer.Content>
    </Drawer.Portal>
  );
};

export default PopoverMobile;
