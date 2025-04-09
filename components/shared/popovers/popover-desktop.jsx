import React, { useState } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import ThreeDots from '../../utils/three-dots';
import { Edit, Trash, ArchiveIcon } from 'lucide-react';
import EditLinkModal from '../modals/edit-link';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import ArchiveAlert from '../alerts/archive-alert';
import DeleteAlert from '../alerts/delete-alert';
import useMediaQuery from '@/hooks/use-media-query';
import PopoverMobile from './popover-mobile';
import { Drawer } from 'vaul';
import { motion, AnimatePresence } from 'framer-motion';

const PopoverDesktop = ({ id, title, url, archived }) => {
  const [isArchived, setIsArchived] = useState(archived);
  const [openPopover, setOpenPopover] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showArchiveAlert, setShowArchiveAlert] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();
  const { isMobile } = useMediaQuery();

  const archiveMutation = useMutation(
    async () => {
      await axios.patch(`/api/links/${id}`, { archived: !isArchived });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['links', currentUser?.id] });
        signalIframe();
      },
      onError: () => {
        toast.error('Failed to update link');
      },
    }
  );

  const handleToggleArchiving = () => {
    setOpenPopover(false);
    setOpenDrawer(false);
    archiveMutation.mutate();
    setIsArchived(!isArchived);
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
    setOpenPopover(false);
    setOpenDrawer(false);
    deleteMutation.mutate();
  };

  const closePopOver = () => setOpenPopover(false);
  const closeDrawer = () => setOpenDrawer(false);

  const deleteAlertProps = {
    action: handleDeleteLink,
    title: 'Delete Link?',
    desc: 'Are you sure you want to delete this link? This action cannot be undone.',
    confirmMsg: 'Yes, delete link',
    close: closePopOver,
  };

  const mobilePopOverProps = {
    archiveProps: {
      isOpen: openPopover,
      onClose: closePopOver,
      onConfirm: handleToggleArchiving,
      isArchived: isArchived,
    },
    deleteAlertProps,
    title,
    id,
    url,
    archived,
    isArchived,
    closeDrawer,
    onArchiveChange: (newArchivedState) => {
      setIsArchived(newArchivedState);
      archiveMutation.mutate();
    },
  };

  const handleArchiveClick = () => {
    setShowArchiveAlert(true);
    setOpenPopover(false);
  };

  const handleArchiveConfirm = async () => {
    try {
      await axios.patch(`/api/links/${id}`, { archived: !isArchived });
      setIsArchived(!isArchived);
      queryClient.invalidateQueries(['links']);
      signalIframe();
      toast.success(!isArchived ? 'Link archived' : 'Link unarchived');
      setShowArchiveAlert(false);
    } catch (error) {
      toast.error('Failed to update link');
    }
  };

  return (
    <>
      <PopoverPrimitive.Root open={openPopover} onOpenChange={setOpenPopover}>
        {isMobile ? (
          <Drawer.Root
            open={openDrawer}
            onOpenChange={setOpenDrawer}
            shouldScaleBackground
          >
            <Drawer.Trigger asChild>
              <button className="p-1">
                <ThreeDots />
              </button>
            </Drawer.Trigger>
            <PopoverMobile {...mobilePopOverProps} />
          </Drawer.Root>
        ) : (
          <PopoverPrimitive.Trigger asChild>
            <div className="p-1 cursor-pointer">
              <ThreeDots />
            </div>
          </PopoverPrimitive.Trigger>
        )}

        <PopoverPrimitive.Portal>
          {openPopover && (
            <PopoverPrimitive.Content
              sideOffset={5}
              className="z-50 w-56 rounded-xl bg-white p-1 shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]"
            >
              <div className="flex flex-col space-y-1">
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
            </PopoverPrimitive.Content>
          )}
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

      <ArchiveAlert
        isOpen={showArchiveAlert}
        onClose={() => setShowArchiveAlert(false)}
        onConfirm={handleArchiveConfirm}
        isArchived={isArchived}
      />
    </>
  );
};

export default PopoverDesktop;
