import { Edit, ArchiveIcon, Trash } from 'lucide-react';
import EditLinkModal from '../modals/edit-link';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Drawer } from 'vaul';
import ArchiveAlertMobile from '../alerts/archive-alert-mobile';
import DeleteAlert from '../alerts/delete-alert';
import { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { signalIframe } from '@/utils/helpers';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation } from '@tanstack/react-query';

const PopoverMobile = ({ id, title, url, isArchived, onArchiveChange }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showArchiveAlert, setShowArchiveAlert] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const archiveMutation = useMutation(
    async () => {
      await axios.patch(`/api/links/${id}`, { archived: !isArchived });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['links', currentUser?.id] });
        signalIframe();
        onArchiveChange(!isArchived);
      },
      onError: () => {
        toast.error('Failed to update link');
      },
    }
  );

  const handleArchiveClick = () => {
    setShowArchiveAlert(true);
  };

  const handleArchiveConfirm = () => {
    archiveMutation.mutate();
    setShowArchiveAlert(false);
  };

  const deleteMutation = useMutation(
    async () => {
      await axios.delete(`/api/links/${id}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['links', currentUser?.id] });
        signalIframe();
        toast.success('Link deleted');
      },
      onError: () => {
        toast.error('Failed to delete link');
      },
    }
  );

  const handleDeleteLink = () => {
    deleteMutation.mutate();
  };

  const deleteAlertProps = {
    action: handleDeleteLink,
    title: 'Delete Link?',
    desc: 'Are you sure you want to delete this link? This action cannot be undone.',
    confirmMsg: 'Yes, delete link',
  };

  return (
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm" />
      <Drawer.Content className="bg-white flex flex-col rounded-t-[20px] h-[33%] mt-24 fixed bottom-0 left-0 right-0">
        <div className="px-4">
          <div className="mx-auto mt-4 w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 mb-8" />

          <div className="space-y-2">
            <button
              onClick={() => setIsEditModalOpen(true)}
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

            <button
              onClick={handleArchiveClick}
              className="group flex w-full items-center gap-4 rounded-xl p-4 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100"
            >
              <ArchiveIcon className="w-5 h-5 text-gray-500" />
              <span className="text-base">
                {!isArchived ? 'Archive' : 'Unarchive'}
              </span>
            </button>

            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <button className="group flex w-full items-center gap-4 rounded-xl p-4 text-sm font-medium text-red-500 transition-all duration-200 hover:bg-red-50">
                  <Trash className="w-5 h-5" />
                  <span className="text-base">Delete</span>
                </button>
              </AlertDialog.Trigger>
              <DeleteAlert {...deleteAlertProps} />
            </AlertDialog.Root>
          </div>
        </div>
      </Drawer.Content>

      <ArchiveAlertMobile
        isOpen={showArchiveAlert}
        onClose={() => setShowArchiveAlert(false)}
        onConfirm={handleArchiveConfirm}
        isArchived={isArchived}
      />
    </Drawer.Portal>
  );
};

export default PopoverMobile;
