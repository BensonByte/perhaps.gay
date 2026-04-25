import React, { useState } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  MoreHorizontal,
  Edit2,
  Trash2,
  Archive,
  Pin,
  PinOff,
} from 'lucide-react';
import EditLinkModal from '../modals/edit-link';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import ArchiveAlert from '../alerts/archive-alert';
import DeleteAlert from '../alerts/delete-alert';
import useMediaQuery from '@/hooks/use-media-query';
import PopoverMobile from './popover-mobile';
import { Drawer } from 'vaul';

const PopoverDesktop = ({ id, title, url, archived, isFeatured = false }) => {
  const [isArchived, setIsArchived] = useState(archived);
  const [isPinned, setIsPinned] = useState(isFeatured);
  const [openPopover, setOpenPopover] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showArchiveAlert, setShowArchiveAlert] = useState(false);

  const { data: currentUser } = useCurrentUser();
  const { targetUserId, effectiveUserId } = useEditableUser();
  const queryClient = useQueryClient();
  const { isMobile } = useMediaQuery();

  const archiveMutation = useMutation(
    async () => {
      await axios.patch(`/api/links/${id}`, { archived: !isArchived, targetUserId });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['editableLinks', effectiveUserId] });
        signalIframe();
      },
      onError: () => {
        toast.error('Failed');
      },
    }
  );

  const pinMutation = useMutation(
    async () => {
      await axios.patch(`/api/links/${id}`, { isFeatured: !isPinned, targetUserId });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['editableLinks', effectiveUserId] });
        signalIframe();
        toast.success(isPinned ? 'Unpinned' : 'Pinned to top');
      },
      onError: () => {
        toast.error('Failed');
      },
    }
  );

  const handleTogglePinning = () => {
    setOpenPopover(false);
    setOpenDrawer(false);
    pinMutation.mutate();
    setIsPinned(!isPinned);
  };

  const handleToggleArchiving = () => {
    setOpenPopover(false);
    setOpenDrawer(false);
    archiveMutation.mutate();
    setIsArchived(!isArchived);
  };

  const deleteMutation = useMutation(
    async () => {
      await axios.delete(`/api/links/${id}`, { data: { targetUserId } });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['editableLinks', effectiveUserId] });
        signalIframe();
        toast.success('Deleted');
      },
      onError: () => {
        toast.error('Failed');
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
    title: 'Delete Link',
    desc: 'This action cannot be undone.',
    confirmMsg: 'Delete',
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
      toast.success(isArchived ? 'Unarchived' : 'Archived');
      setShowArchiveAlert(false);
    } catch {
      toast.error('Failed');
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
              <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </Drawer.Trigger>
            <PopoverMobile {...mobilePopOverProps} />
          </Drawer.Root>
        ) : (
          <PopoverPrimitive.Trigger asChild>
            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </PopoverPrimitive.Trigger>
        )}

        <PopoverPrimitive.Portal>
          {openPopover && (
            <PopoverPrimitive.Content
              sideOffset={5}
              align="end"
              className="z-50 w-36 rounded-lg border border-gray-200 bg-white shadow-lg overflow-hidden"
            >
              <div className="p-1">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </button>

                <EditLinkModal
                  id={id}
                  title={title}
                  url={url}
                  isOpen={isEditModalOpen}
                  setIsOpen={setIsEditModalOpen}
                />

                <button
                  onClick={handleTogglePinning}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-gray-100 ${
                    isPinned ? 'text-amber-600' : 'text-gray-700'
                  }`}
                >
                  {isPinned ? (
                    <PinOff className="w-3.5 h-3.5" />
                  ) : (
                    <Pin className="w-3.5 h-3.5" />
                  )}
                  {isPinned ? 'Unpin' : 'Pin to top'}
                </button>

                <button
                  onClick={handleArchiveClick}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100"
                >
                  <Archive className="w-3.5 h-3.5" />
                  {isArchived ? 'Unarchive' : 'Archive'}
                </button>

                <div className="h-px bg-gray-100 my-1" />

                <AlertDialog.Root>
                  <AlertDialog.Trigger asChild>
                    <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 rounded-md hover:bg-red-50">
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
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
