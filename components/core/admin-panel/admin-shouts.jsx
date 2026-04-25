import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import DeleteAlert from '@/components/shared/alerts/delete-alert';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  removeImgurUrls,
  extractImgurUrls,
  getImgurImageUrl,
} from '@/utils/imgurHelpers';

const AdminShouts = ({ shouts = [], isLoading = false, user, theme }) => {
  const queryClient = useQueryClient();
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [shoutToDelete, setShoutToDelete] = useState(null);
  const [visibleShouts, setVisibleShouts] = useState(5);

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(`/api/shouts?id=${id}`);
      return response.data;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries(['shouts', user?.id]);
      const previousData = queryClient.getQueryData(['shouts', user?.id]);
      queryClient.setQueryData(['shouts', user?.id], (old) => {
        if (!old) return old;
        return old.filter((shout) => shout.id !== id);
      });
      return { previousData };
    },
    onError: (error, id, context) => {
      queryClient.setQueryData(['shouts', user?.id], context.previousData);
      toast.error('Failed');
    },
    onSuccess: () => {
      toast.success('Deleted');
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
    if (shoutToDelete) deleteMutation.mutate(shoutToDelete.id);
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-3 border border-gray-100 rounded-md animate-pulse"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gray-100 rounded-full" />
              <div className="h-3 w-20 bg-gray-100 rounded" />
            </div>
            <div className="h-3 w-full bg-gray-100 rounded mb-1" />
            <div className="h-3 w-2/3 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!shouts?.length) {
    return (
      <p className="text-xs text-gray-500 text-center py-4">No shouts yet</p>
    );
  }

  const displayedShouts = shouts.slice(0, visibleShouts);

  return (
    <div className="space-y-2">
      {displayedShouts.map((shout) => (
        <motion.div
          key={shout.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-gray-50 border border-gray-100 rounded-md"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative w-6 h-6 flex-shrink-0">
                <Image
                  src={shout.user?.image || '/placeholder.png'}
                  alt={shout.user?.name || shout.user?.handle}
                  fill
                  className="object-cover rounded-full"
                />
              </div>
              <span className="text-xs font-medium text-gray-900 truncate">
                @{shout.user?.handle}
              </span>
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(shout.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
            <button
              onClick={() => handleDelete(shout)}
              className="p-1 text-gray-400 hover:text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
            {removeImgurUrls ? removeImgurUrls(shout.content) : shout.content}
          </p>

          {extractImgurUrls &&
            getImgurImageUrl &&
            extractImgurUrls(shout.content)?.map((url, index) => (
              <div key={index} className="mt-2 rounded overflow-hidden">
                <img
                  src={getImgurImageUrl(url)}
                  alt="Attached"
                  className="w-full h-auto max-h-48 object-cover rounded"
                />
              </div>
            ))}
        </motion.div>
      ))}

      {visibleShouts < shouts.length && (
        <button
          onClick={() => setVisibleShouts((prev) => prev + 5)}
          className="w-full py-2 text-xs text-gray-600 hover:text-gray-900"
        >
          Show {Math.min(5, shouts.length - visibleShouts)} more
        </button>
      )}

      {showDeleteAlert && (
        <AlertDialog.Root
          open={showDeleteAlert}
          onOpenChange={setShowDeleteAlert}
        >
          <DeleteAlert
            title="Delete Shout"
            desc="This cannot be undone."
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
