import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import DeleteAlert from '@/components/shared/alerts/delete-alert';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { BsTrash, BsPencil } from 'react-icons/bs';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  removeImgurUrls,
  extractImgurUrls,
  getImgurImageUrl,
} from '@/utils/imgurHelpers';

// Skeleton loader for shouts
const ShoutSkeleton = () => (
  <div className="rounded-xl overflow-hidden bg-white border border-gray-200 animate-pulse">
    <div className="flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        <div className="relative w-10 h-10 rounded-full bg-gray-200"></div>
        <div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-3 w-16 bg-gray-200 rounded mt-2"></div>
        </div>
      </div>
      <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
    </div>
    <div className="px-4 pb-4">
      <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
      <div className="h-4 w-3/4 bg-gray-200 rounded mb-2"></div>
      <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
    </div>
    <div className="px-4 pb-4">
      <div className="h-3 w-20 bg-gray-200 rounded"></div>
    </div>
  </div>
);

// We create a simpler version of Shouts specifically for the admin panel
const AdminShouts = ({ shouts = [], isLoading = false, user, theme }) => {
  const queryClient = useQueryClient();
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [shoutToDelete, setShoutToDelete] = useState(null);
  const [visibleShouts, setVisibleShouts] = useState(5); // Show more shouts in admin

  const handleViewMore = () => {
    setVisibleShouts((prev) => prev + 5);
  };

  // Delete mutation with optimistic updates
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(`/api/shouts?id=${id}`);
      return response.data;
    },
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries(['shouts', user?.id]);

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(['shouts', user?.id]);

      // Optimistically update the UI by removing the deleted shout
      queryClient.setQueryData(['shouts', user?.id], (old) => {
        if (!old) return old;
        return old.filter((shout) => shout.id !== id);
      });

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (error, id, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData(['shouts', user?.id], context.previousData);
      console.error('Delete error:', error);
      toast.error('Failed to delete shout');
    },
    onSuccess: () => {
      toast.success('Shout deleted successfully');
      setShoutToDelete(null);
      setShowDeleteAlert(false);
      queryClient.invalidateQueries(['shouts', user?.id]);
    },
  });

  const handleDelete = (shout) => {
    setShoutToDelete(shout);
    setShowDeleteAlert(true);
  };

  const confirmDelete = () => {
    if (shoutToDelete) {
      deleteMutation.mutate(shoutToDelete.id);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array(3)
          .fill(0)
          .map((_, i) => (
            <ShoutSkeleton key={i} />
          ))}
      </div>
    );
  }

  if (!shouts?.length) {
    return (
      <div
        className="text-center py-8"
        style={{ color: `${theme.palette[2]}80` }}
      >
        No shouts yet.
      </div>
    );
  }

  const displayedShouts = shouts.slice(0, visibleShouts);

  return (
    <div className="space-y-4">
      {displayedShouts.map((shout) => (
        <motion.div
          key={shout.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: theme.palette[1],
            border: `1px solid ${theme.palette[2]}20`,
          }}
        >
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image
                  src={shout.user?.image || '/default-avatar.png'}
                  alt={shout.user?.name || shout.user?.handle}
                  fill
                  className="object-cover rounded-full"
                />
              </div>
              <div>
                <h3
                  className="font-semibold leading-none"
                  style={{ color: theme.palette[2] }}
                >
                  {shout.user?.name || shout.user?.handle}
                </h3>
                <p
                  className="text-sm"
                  style={{ color: `${theme.palette[2]}99` }}
                >
                  @{shout.user?.handle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDelete(shout)}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: `${theme.palette[2]}99` }}
                aria-label="Delete shout"
              >
                <BsTrash className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-4 pb-4">
            <p
              className="whitespace-pre-wrap break-words"
              style={{ color: theme.palette[2] }}
            >
              {removeImgurUrls ? removeImgurUrls(shout.content) : shout.content}
            </p>

            {/* Display imgur images if present and helpers are available */}
            {extractImgurUrls &&
              getImgurImageUrl &&
              extractImgurUrls(shout.content)?.map((url, index) => (
                <div key={index} className="mt-2 rounded-lg overflow-hidden">
                  <img
                    src={getImgurImageUrl(url)}
                    alt="Attached image"
                    className="w-full h-auto object-cover max-h-96 rounded-lg"
                  />
                </div>
              ))}
          </div>

          <div
            className="px-4 pb-4 flex items-center justify-between"
            style={{ color: `${theme.palette[2]}80` }}
          >
            <div className="flex items-center gap-4 text-sm">
              <span>
                {formatDistanceToNow(new Date(shout.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>
        </motion.div>
      ))}

      {visibleShouts < shouts.length && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handleViewMore}
          className="w-full py-3 rounded-xl text-sm font-medium transition-all duration-200"
          style={{
            backgroundColor: theme.palette[1],
            color: theme.palette[2],
            border: `1px solid ${theme.palette[2]}20`,
          }}
        >
          View {Math.min(5, shouts.length - visibleShouts)} more shouts
        </motion.button>
      )}

      {showDeleteAlert && (
        <AlertDialog.Root
          open={showDeleteAlert}
          onOpenChange={setShowDeleteAlert}
        >
          <DeleteAlert
            title="Delete Shout?"
            desc="Are you sure you want to delete this shout? This action cannot be undone."
            confirmMsg="Delete"
            action={confirmDelete}
            close={() => setShowDeleteAlert(false)}
          />
        </AlertDialog.Root>
      )}
    </div>
  );
};

export default AdminShouts;
