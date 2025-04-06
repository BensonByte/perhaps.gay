import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { BsTrash, BsHeart, BsHeartFill, BsPencil, BsFlag } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import ReportShoutAlert from '@/components/shared/alerts/report-shout-alert';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// Function to extract imgur URLs from text
const extractImgurUrls = (text) => {
  const imgurRegex = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.match(imgurRegex) || [];
};

// Function to convert imgur URLs to direct image URLs if needed
const getImgurImageUrl = (url) => {
  // If it's already a direct image URL, return it
  if (url.match(/\.(jpg|jpeg|png|gif)$/i)) {
    return url;
  }
  
  // Convert imgur.com URLs to i.imgur.com direct URLs
  const id = url.split('/').pop();
  return `https://i.imgur.com/${id}.jpg`;
};

// Function to remove imgur URLs from text
const removeImgurUrls = (text) => {
  const imgurRegex = /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.replace(imgurRegex, '').trim();
};

const Shouts = ({ shouts = [], isLoading = false, user, theme, isOwner, handle }) => {
  const queryClient = useQueryClient();
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showReportAlert, setShowReportAlert] = useState(false);
  const [shoutToDelete, setShoutToDelete] = useState(null);
  const [shoutToReport, setShoutToReport] = useState(null);
  const [editingShout, setEditingShout] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [visibleShouts, setVisibleShouts] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);

  const handleViewMore = () => {
    setVisibleShouts(prev => prev + 2);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(`/api/shouts?id=${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user', handle]);
      toast.success('Shout deleted successfully');
      setShoutToDelete(null);
      setShowDeleteAlert(false);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error('Failed to delete shout');
    }
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, content }) => {
      const response = await axios.patch(`/api/shouts/${id}`, { content });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user', handle]);
      toast.success('Shout updated successfully');
      setEditingShout(null);
      setEditContent('');
    },
    onError: (error) => {
      console.error('Edit error:', error);
      toast.error('Failed to update shout');
    }
  });

  const likeMutation = useMutation({
    mutationFn: async ({ id, action }) => {
      const response = await axios.post(`/api/shouts/${id}/like`, { action });
      return response.data;
    },
    onMutate: async ({ id, action }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries(['user', user.handle]);

      // Snapshot the previous value
      const previousUser = queryClient.getQueryData(['user', user.handle]);

      // Optimistically update the shouts
      queryClient.setQueryData(['user', user.handle], old => {
        if (!old) return old;
        return {
          ...old,
          shouts: old.shouts.map(shout => {
            if (shout.id === id) {
              return {
                ...shout,
                hasLiked: action === 'like',
                likes: action === 'like' ? shout.likes + 1 : shout.likes - 1
              };
            }
            return shout;
          })
        };
      });

      // Return a context object with the snapshotted value
      return { previousUser };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData(['user', user.handle], context.previousUser);
      toast.error('Failed to update like');
    },
    onSettled: () => {
      // Always refetch after error or success to ensure data is correct
      queryClient.invalidateQueries(['user', user.handle]);
    }
  });

  const reportMutation = useMutation({
    mutationFn: async ({ shoutId, reason }) => {
      const response = await axios.post(`/api/shouts/${shoutId}/report`, { reason });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Report submitted successfully');
      setShoutToReport(null);
    },
    onError: (error) => {
      console.error('Report error:', error);
      toast.error('Failed to submit report');
    }
  });

  const handleDelete = (shout) => {
    setShoutToDelete(shout);
    setShowDeleteAlert(true);
  };

  const handleEdit = (shout) => {
    setEditingShout(shout);
    setEditContent(shout.content);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    await editMutation.mutateAsync({ 
      id: editingShout.id, 
      content: editContent 
    });
  };

  const handleLike = (shout) => {
    const action = shout.hasLiked ? 'unlike' : 'like';
    likeMutation.mutate({ id: shout.id, action });
  };

  const handleReport = (shout) => {
    setShoutToReport(shout);
    setShowReportAlert(true);
  };

  const handleSubmitReport = async (shoutId, reason) => {
    await reportMutation.mutateAsync({ shoutId, reason });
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
            
            <div className="flex items-center gap-2">
              {!isOwner && (
                <button
                  onClick={() => handleReport(shout)}
                  className="p-2 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: `${theme.palette[2]}99` }}
                  aria-label="Report shout"
                >
                  <BsFlag className="w-4 h-4" />
                </button>
              )}
              {isOwner && (
                <>
                  <button
                    onClick={() => handleEdit(shout)}
                    className="p-2 rounded-lg transition-colors hover:bg-black/5"
                    style={{ color: `${theme.palette[2]}99` }}
                    aria-label="Edit shout"
                  >
                    <BsPencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(shout)}
                    className="p-2 rounded-lg transition-colors hover:bg-black/5"
                    style={{ color: `${theme.palette[2]}99` }}
                    aria-label="Delete shout"
                  >
                    <BsTrash className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="px-4 pb-4">
            {editingShout?.id === shout.id ? (
              <form onSubmit={handleSaveEdit} className="space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-white/50 text-gray-900"
                  rows={3}
                  maxLength={280}
                  style={{ 
                    color: theme.palette[2],
                    fontFamily: shout.user?.bodyFont || 'Inter'
                  }}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingShout(null);
                      setEditContent('');
                    }}
                    className="px-3 py-1 rounded-lg text-sm"
                    style={{ color: theme.palette[2] }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!editContent.trim() || editMutation.isLoading}
                    className="px-3 py-1 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800 disabled:opacity-50"
                  >
                    {editMutation.isLoading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p 
                  className="whitespace-pre-wrap break-words"
                  style={{ 
                    color: theme.palette[2],
                    fontFamily: shout.user?.bodyFont || 'Inter'
                  }}
                >
                  {removeImgurUrls(shout.content)}
                </p>
                
                {/* Display imgur images if present */}
                {extractImgurUrls(shout.content).map((url, index) => (
                  <div key={index} className="mt-2 rounded-lg overflow-hidden relative group">
                    <img
                      src={getImgurImageUrl(url)}
                      alt="Attached image"
                      className="w-full h-auto object-cover max-h-96 rounded-lg cursor-pointer"
                      onClick={() => setSelectedImage(url)}
                    />
                    <div className="absolute bottom-2 right-2">
                      <button
                        onClick={() => setSelectedImage(url)}
                        className="px-3 py-1.5 bg-black/75 text-white text-sm rounded-lg flex items-center gap-1.5 hover:bg-black/90 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M15 3h6v6M14 10l7-7m-7 4v3h3m-8-3V4H4v16h16v-7h-3" />
                        </svg>
                        View Full Image
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          <div 
            className="px-4 pb-4 flex items-center justify-between"
            style={{ 
              color: `${theme.palette[2]}80`,
              fontFamily: shout.user?.bodyFont || 'Inter'
            }}
          >
            <div className="flex items-center gap-4 text-sm">
              <span>
                {formatDistanceToNow(new Date(shout.createdAt), { addSuffix: true })}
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
            ':hover': {
              opacity: 0.8,
              transform: 'scale(1.01)'
            }
          }}
        >
          View {Math.min(2, shouts.length - visibleShouts)} more shouts
        </motion.button>
      )}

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

      <ReportShoutAlert
        isOpen={showReportAlert}
        onClose={() => {
          setShowReportAlert(false);
          setShoutToReport(null);
        }}
        shoutId={shoutToReport?.id}
        shoutContent={shoutToReport?.content}
        shoutUser={shoutToReport?.user?.handle}
      />

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50"
              onClick={() => setSelectedImage(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-4 z-50 flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative max-w-5xl w-full h-full flex items-center justify-center">
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors"
                >
                  <X size={24} />
                </button>
                <Image
                  src={getImgurImageUrl(selectedImage)}
                  alt="Full size image"
                  width={500}
                  height={300}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shouts; 