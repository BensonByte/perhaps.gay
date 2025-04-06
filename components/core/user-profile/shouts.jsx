import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { BsTrash, BsHeart, BsHeartFill } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import { useState } from 'react';

const Shouts = ({ shouts = [], isLoading = false, user, theme, isOwner }) => {
  const queryClient = useQueryClient();
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [shoutToDelete, setShoutToDelete] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(`/api/shouts?id=${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['shouts']);
      toast.success('Shout deleted successfully');
      setShoutToDelete(null);
      setShowDeleteAlert(false);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error('Failed to delete shout');
    }
  });

  const likeMutation = useMutation({
    mutationFn: async ({ id, action }) => {
      const response = await axios.post(`/api/shouts/${id}/like`, { action });
      return response.data;
    },
    onMutate: async ({ id, action }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries(['shouts']);

      // Snapshot the previous value
      const previousShouts = queryClient.getQueryData(['shouts']);

      // Optimistically update the shouts
      queryClient.setQueryData(['shouts'], old => {
        return old.map(shout => {
          if (shout.id === id) {
            return {
              ...shout,
              hasLiked: action === 'like',
              likes: action === 'like' ? shout.likes + 1 : shout.likes - 1
            };
          }
          return shout;
        });
      });

      // Return a context object with the snapshotted value
      return { previousShouts };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData(['shouts'], context.previousShouts);
      toast.error('Failed to update like');
    },
    onSettled: () => {
      // Always refetch after error or success to ensure data is correct
      queryClient.invalidateQueries(['shouts']);
    }
  });

  const handleDelete = (shout) => {
    setShoutToDelete(shout);
    setShowDeleteAlert(true);
  };

  const handleLike = (shout) => {
    const action = shout.hasLiked ? 'unlike' : 'like';
    likeMutation.mutate({ id: shout.id, action });
  };

  const confirmDelete = () => {
    if (shoutToDelete) {
      deleteMutation.mutate(shoutToDelete.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div 
          className="animate-spin rounded-full h-8 w-8 border-b-2" 
          style={{ borderColor: theme.palette[2] }}
        ></div>
      </div>
    );
  }

  if (!shouts?.length) {
    return (
      <div 
        className="text-center py-8"
        style={{ color: `${theme.palette[2]}80` }}
      >
        No shouts yet. Be the first to share something!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {shouts.map((shout) => (
        <motion.div
          key={shout.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl overflow-hidden"
          style={{ 
            backgroundColor: theme.palette[1],
            border: `1px solid ${theme.palette[2]}20`
          }}
        >
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image
                  src={shout.user?.image || '/default-avatar.png'}
                  alt={shout.user?.name || shout.user?.handle}
                  fill
                  className={`object-cover ${
                    shout.user?.profilePictureShape === 'circle' ? 'rounded-full' :
                    shout.user?.profilePictureShape === 'square' ? 'rounded-none' :
                    'rounded-full'
                  }`}
                />
              </div>
              <div>
                <h3 
                  className="font-semibold leading-none"
                  style={{ 
                    color: theme.palette[2],
                    fontFamily: shout.user?.headingFont || 'Inter'
                  }}
                >
                  {shout.user?.name || shout.user?.handle}
                </h3>
                <p 
                  className="text-sm"
                  style={{ 
                    color: `${theme.palette[2]}99`,
                    fontFamily: shout.user?.bodyFont || 'Inter'
                  }}
                >
                  @{shout.user?.handle}
                </p>
              </div>
            </div>
            
            {isOwner && (
              <button
                onClick={() => handleDelete(shout)}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: `${theme.palette[2]}99` }}
                aria-label="Delete shout"
              >
                <BsTrash className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="px-4 pb-4">
            <p 
              className="whitespace-pre-wrap break-words"
              style={{ 
                color: theme.palette[2],
                fontFamily: shout.user?.bodyFont || 'Inter'
              }}
            >
              {shout.content}
            </p>
          </div>

          <div 
            className="px-4 pb-4 flex items-center justify-between"
            style={{ 
              color: `${theme.palette[2]}80`,
              fontFamily: shout.user?.bodyFont || 'Inter'
            }}
          >
            <div className="flex items-center gap-4">
              <button
                onClick={() => handleLike(shout)}
                className="flex items-center gap-1 transition-colors hover:text-red-500"
                disabled={likeMutation.isLoading}
              >
                {shout.hasLiked ? (
                  <BsHeartFill className="w-4 h-4 text-red-500" />
                ) : (
                  <BsHeart className="w-4 h-4" />
                )}
                <span className="text-sm">{shout.likes}</span>
              </button>
            </div>
            <span className="text-sm">
              {formatDistanceToNow(new Date(shout.createdAt), { addSuffix: true })}
            </span>
          </div>
        </motion.div>
      ))}

      <CustomAlert
        isOpen={showDeleteAlert}
        onClose={() => {
          setShowDeleteAlert(false);
          setShoutToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Shout"
        description="Are you sure you want to delete this shout? This action cannot be undone."
      />
    </div>
  );
};

export default Shouts; 