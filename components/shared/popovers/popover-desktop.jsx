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
import CustomAlert from '../alerts/custom-alert';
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
        toast.success(!isArchived ? 'Link archived' : 'Link unarchived');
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

  const archiveProps = {
    action: handleToggleArchiving,
    title: !isArchived ? 'Archive Link?' : 'Unarchive Link?',
    desc: !isArchived
      ? "Archived links will still work - they just won't show up on your main page."
      : 'By unarchiving this link, it will show up on your main page again.',
    confirmMsg: !isArchived ? 'Yes, archive' : 'Yes, unarchive',
    close: closePopOver,
  };

  const mobilePopOverProps = {
    archiveProps,
    deleteAlertProps,
    title,
    id,
    url,
    archived,
    isArchived,
    closeDrawer,
  };

  return (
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
          <button className="p-1">
            <ThreeDots />
          </button>
        </PopoverPrimitive.Trigger>
      )}

      <PopoverPrimitive.Portal>
        {openPopover && (
          <PopoverPrimitive.Content
            align="end"
            sideOffset={8}
            className="z-50 w-[180px] rounded-xl border border-gray-200 bg-white p-2 shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
          >
            <div className="space-y-1">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-100"
              >
                <span className="font-medium">Edit</span>
                <Edit className="h-4 w-4" />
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
                  <button className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-100">
                    <span className="font-medium">
                      {!isArchived ? 'Archive' : 'Unarchive'}
                    </span>
                    <ArchiveIcon className="h-4 w-4" />
                  </button>
                </AlertDialog.Trigger>
                <CustomAlert {...archiveProps} />
              </AlertDialog.Root>

              <AlertDialog.Root>
                <AlertDialog.Trigger asChild>
                  <button className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-red-500 transition-colors hover:bg-red-50">
                    <span className="font-medium">Delete</span>
                    <Trash className="h-4 w-4" />
                  </button>
                </AlertDialog.Trigger>
                <DeleteAlert {...deleteAlertProps} />
              </AlertDialog.Root>
            </div>
          </PopoverPrimitive.Content>
        )}
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};

export default PopoverDesktop;
