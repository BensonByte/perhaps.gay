import { motion, AnimatePresence, useMotionValue } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  BsTrash,
  BsHeart,
  BsHeartFill,
  BsPencil,
  BsFlag,
  BsShare,
} from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import ReportShoutAlert from '@/components/shared/alerts/report-shout-alert';
import { useState, useEffect, useRef } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useRouter } from 'next/router';

// Function to extract imgur URLs from text
const extractImgurUrls = (text) => {
  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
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
  const imgurRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?)/g;
  return text.replace(imgurRegex, '').trim();
};

const Shouts = ({
  shouts = [],
  isLoading = false,
  user,
  theme,
  isOwner,
  handle,
}) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showReportAlert, setShowReportAlert] = useState(false);
  const [shoutToDelete, setShoutToDelete] = useState(null);
  const [shoutToReport, setShoutToReport] = useState(null);
  const [editingShout, setEditingShout] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [visibleShouts, setVisibleShouts] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const lastDragPosition = useRef({ x: 0, y: 0 });
  const dragStartTime = useRef(0);
  const dragDistance = useRef(0);
  const [expandedShouts, setExpandedShouts] = useState(new Set());

  // Reset drag values when zooming out
  useEffect(() => {
    if (!isZoomed) {
      dragX.set(0);
      dragY.set(0);
      lastDragPosition.current = { x: 0, y: 0 };
      dragDistance.current = 0;
    }
  }, [isZoomed]);

  const handleViewMore = () => {
    setVisibleShouts((prev) => prev + 2);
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
    },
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
    },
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
      queryClient.setQueryData(['user', user.handle], (old) => {
        if (!old) return old;
        return {
          ...old,
          shouts: old.shouts.map((shout) => {
            if (shout.id === id) {
              return {
                ...shout,
                hasLiked: action === 'like',
                likes: action === 'like' ? shout.likes + 1 : shout.likes - 1,
              };
            }
            return shout;
          }),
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
    },
  });

  const reportMutation = useMutation({
    mutationFn: async ({ shoutId, reason }) => {
      const response = await axios.post(`/api/shouts/${shoutId}/report`, {
        reason,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Report submitted successfully');
      setShoutToReport(null);
    },
    onError: (error) => {
      console.error('Report error:', error);
      toast.error('Failed to submit report');
    },
  });

  const handleDelete = (shout) => {
    setShoutToDelete(shout);
    setShowDeleteAlert(true);
  };

  const handleEdit = (shout) => {
    setEditingShout(shout);
    setEditContent(shout.content);
    // Add a small delay to ensure the textarea is mounted
    setTimeout(() => {
      const textarea = document.querySelector(
        `textarea[data-shout-id="${shout.id}"]`
      );
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 300) + 'px';
      }
    }, 0);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    await editMutation.mutateAsync({
      id: editingShout.id,
      content: editContent,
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

  const handleImageClick = (e) => {
    // Prevent accidental zoom-out by checking drag distance and time
    if (isDragging || dragDistance.current > 10) {
      dragDistance.current = 0;
      return;
    }

    if (!isZoomed) {
      // Get click position relative to the image
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      // Set zoom position (translate values between -50 and 50)
      setZoomPosition({
        x: (x - 0.5) * -100,
        y: (y - 0.5) * -100,
      });

      // Calculate scale to fill window
      const img = e.currentTarget.querySelector('img');
      if (img) {
        const windowRatio = window.innerWidth / window.innerHeight;
        const imageRatio = img.naturalWidth / img.naturalHeight;

        // Determine appropriate scale based on image and window dimensions
        const scale =
          imageRatio > windowRatio
            ? window.innerWidth / img.getBoundingClientRect().width
            : window.innerHeight / img.getBoundingClientRect().height;

        // Apply a minimum scale factor and increase zoom level
        setZoomScale(Math.max(scale * 1.3, 3.5));
      } else {
        setZoomScale(3.5); // Fallback with increased zoom
      }

      // Reset drag values
      dragX.set(0);
      dragY.set(0);
      lastDragPosition.current = { x: 0, y: 0 };
      dragDistance.current = 0;

      setIsZoomed(true);
    } else {
      // Only allow zoom-out if we didn't just finish dragging
      const timeSinceDragStart = Date.now() - dragStartTime.current;
      if (timeSinceDragStart > 300 && dragDistance.current < 10) {
        // Reset zoom
        setZoomScale(1);
        setZoomPosition({ x: 0, y: 0 });
        setIsZoomed(false);
      }
      dragDistance.current = 0;
    }
  };

  const handleDragStart = (event, info) => {
    dragStartTime.current = Date.now();
    dragDistance.current = 0;
    setIsDragging(true);
  };

  const handleDrag = (event, info) => {
    // Calculate cumulative drag distance
    dragDistance.current += Math.sqrt(
      info.delta.x * info.delta.x + info.delta.y * info.delta.y
    );
  };

  const handleDragEnd = (event, info) => {
    // Update the last drag position
    lastDragPosition.current = {
      x: dragX.get(),
      y: dragY.get(),
    };

    // Calculate time since drag started
    const dragDuration = Date.now() - dragStartTime.current;

    // Keep isDragging true for a longer period after a significant drag
    // This prevents accidental zoom-out after dragging
    const delayTime = dragDistance.current > 20 ? 350 : 100;

    setTimeout(() => {
      setIsDragging(false);
    }, delayTime);
  };

  const handleOutsideClick = (e) => {
    // If we're zoomed in or recently dragging, do nothing
    if (isZoomed || isDragging || dragDistance.current > 10) {
      dragDistance.current = 0;
      return;
    }

    // Check if the click is outside the image
    const imageElement = imageContainerRef.current?.querySelector('img');
    if (imageElement) {
      const rect = imageElement.getBoundingClientRect();
      const isClickOutsideImage =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;

      if (isClickOutsideImage) {
        setSelectedImage(null);
        setIsZoomed(false);
        setZoomScale(1);
        setZoomPosition({ x: 0, y: 0 });
      }
    }
  };

  const toggleShoutExpansion = (shoutId) => {
    setExpandedShouts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(shoutId)) {
        newSet.delete(shoutId);
      } else {
        newSet.add(shoutId);
      }
      return newSet;
    });
  };

  const handleShare = async (shoutId) => {
    try {
      // Try to use the Web Share API first
      if (navigator.share) {
        await navigator.share({
          title: 'Check out this shout',
          text: 'Check out this shout on LibreLinks',
          url: `${window.location.origin}/shout/${shoutId}`,
        });
        return;
      }

      // Fallback to copying to clipboard
      await navigator.clipboard.writeText(
        `${window.location.origin}/shout/${shoutId}`
      );
      toast.success('Link copied to clipboard!');
    } catch (error) {
      // If clipboard fails or user cancels share, navigate to the shout page
      router.push(`/shout/${shoutId}`);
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
                  className={`object-cover ${
                    shout.user?.profilePictureShape === 'circle'
                      ? 'rounded-full'
                      : shout.user?.profilePictureShape === 'square'
                      ? 'rounded-none'
                      : 'rounded-full'
                  }`}
                />
              </div>
              <div>
                <h3
                  className="font-semibold leading-none"
                  style={{
                    color: theme.palette[2],
                    fontFamily: shout.user?.headingFont || 'Inter',
                  }}
                >
                  {shout.user?.name || shout.user?.handle}
                </h3>
                <p
                  className="text-sm"
                  style={{
                    color: `${theme.palette[2]}99`,
                    fontFamily: shout.user?.bodyFont || 'Inter',
                  }}
                >
                  @{shout.user?.handle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleShare(shout.id)}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: `${theme.palette[2]}99` }}
                aria-label="Share shout"
              >
                <BsShare className="w-4 h-4" />
              </button>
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
                <div className="relative">
                  <textarea
                    data-shout-id={editingShout.id}
                    value={editContent}
                    onChange={(e) => {
                      // Only update if within character limit
                      if (e.target.value.length <= 500) {
                        setEditContent(e.target.value);
                      }
                      // Auto-adjust height
                      e.target.style.height = 'auto';
                      e.target.style.height =
                        Math.min(e.target.scrollHeight, 300) + 'px';
                    }}
                    className="w-full px-3 py-2 rounded-lg border bg-white/50 text-gray-900 resize-none overflow-hidden min-h-[52px]"
                    style={{
                      color: theme.palette[2],
                      fontFamily: shout.user?.bodyFont || 'Inter',
                      transition: 'height 0.2s ease-in-out',
                    }}
                  />
                  {editContent.length > 0 && (
                    <div className="absolute right-3 bottom-3 flex items-center">
                      <div className="relative w-[18px] h-[18px]">
                        <svg className="w-full h-full -rotate-90">
                          <circle
                            cx="9"
                            cy="9"
                            r="7"
                            stroke={
                              editContent.length >= 450
                                ? editContent.length >= 500
                                  ? '#EF4444'
                                  : '#F59E0B'
                                : '#D1D5DB'
                            }
                            strokeWidth="2"
                            fill="none"
                            className="opacity-20"
                          />
                          <circle
                            cx="9"
                            cy="9"
                            r="7"
                            stroke={
                              editContent.length >= 450
                                ? editContent.length >= 500
                                  ? '#EF4444'
                                  : '#F59E0B'
                                : theme.palette[2]
                            }
                            strokeWidth="2"
                            fill="none"
                            strokeDasharray={44}
                            strokeDashoffset={
                              44 * (1 - editContent.length / 500)
                            }
                            className="transition-all duration-100"
                          />
                        </svg>
                        {editContent.length >= 450 && (
                          <span
                            className={`absolute inset-0 flex items-center justify-center text-[10px] font-medium
                              ${
                                editContent.length >= 500
                                  ? 'text-red-500'
                                  : 'text-amber-500'
                              }`}
                          >
                            {500 - editContent.length}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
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
                <motion.p
                  className="whitespace-pre-wrap break-words"
                  style={{
                    color: theme.palette[2],
                    fontFamily: shout.user?.bodyFont || 'Inter',
                  }}
                  initial={false}
                  animate={{
                    height: expandedShouts.has(shout.id)
                      ? 'auto'
                      : 'fit-content',
                  }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <span>
                    {removeImgurUrls(shout.content).length > 250 &&
                    !expandedShouts.has(shout.id)
                      ? removeImgurUrls(shout.content).slice(0, 250)
                      : removeImgurUrls(shout.content)}
                  </span>
                  {removeImgurUrls(shout.content).length > 250 &&
                    !expandedShouts.has(shout.id) && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        ...
                      </motion.span>
                    )}
                </motion.p>

                {/* Display imgur images if present */}
                {extractImgurUrls(shout.content).map((url, index) => (
                  <div
                    key={index}
                    className="mt-2 rounded-lg overflow-hidden relative group"
                  >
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
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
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
            className="px-4 pb-4 flex items-center gap-4"
            style={{
              color: `${theme.palette[2]}80`,
              fontFamily: shout.user?.bodyFont || 'Inter',
            }}
          >
            <span className="text-sm">
              {formatDistanceToNow(new Date(shout.createdAt), {
                addSuffix: true,
              })}
            </span>
            {removeImgurUrls(shout.content).length > 250 && (
              <motion.button
                onClick={() => toggleShoutExpansion(shout.id)}
                className="text-sm hover:opacity-80 transition-opacity flex items-center gap-1"
                style={{ color: theme.palette[3] }}
                initial={false}
              >
                {expandedShouts.has(shout.id) ? (
                  <>
                    Show less
                    <motion.svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{ rotate: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <path d="m18 15-6-6-6 6" />
                    </motion.svg>
                  </>
                ) : (
                  <>
                    View full shout
                    <motion.svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{ rotate: 180 }}
                      transition={{ duration: 0.3 }}
                    >
                      <path d="m18 15-6-6-6 6" />
                    </motion.svg>
                  </>
                )}
              </motion.button>
            )}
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
              transform: 'scale(1.01)',
            },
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
              className="fixed inset-0 bg-black/90 z-50"
              onClick={() => {
                if (!isDragging && dragDistance.current < 10) {
                  setSelectedImage(null);
                  setIsZoomed(false);
                  setZoomScale(1);
                  setZoomPosition({ x: 0, y: 0 });
                }
                dragDistance.current = 0;
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
              onClick={handleOutsideClick}
            >
              <div className="relative w-full h-full flex items-center justify-center pointer-events-auto">
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setIsZoomed(false);
                    setZoomScale(1);
                    setZoomPosition({ x: 0, y: 0 });
                  }}
                  className="absolute top-2 right-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors z-10"
                >
                  <X size={24} />
                </button>

                <button
                  onClick={() => {
                    if (isZoomed) {
                      setZoomScale(1);
                      setZoomPosition({ x: 0, y: 0 });
                      setIsZoomed(false);

                      // Reset drag values
                      dragX.set(0);
                      dragY.set(0);
                      lastDragPosition.current = { x: 0, y: 0 };
                      dragDistance.current = 0;
                    } else {
                      // Calculate scale to fill window
                      const img =
                        imageContainerRef.current?.querySelector('img');
                      if (img) {
                        const windowRatio =
                          window.innerWidth / window.innerHeight;
                        const imageRatio = img.naturalWidth / img.naturalHeight;

                        // Determine scale based on image and window dimensions
                        const scale =
                          imageRatio > windowRatio
                            ? window.innerWidth /
                              img.getBoundingClientRect().width
                            : window.innerHeight /
                              img.getBoundingClientRect().height;

                        setZoomScale(Math.max(scale * 1.3, 3.5));
                      } else {
                        setZoomScale(3.5); // Fallback with increased zoom
                      }
                      setIsZoomed(true);
                    }
                  }}
                  className="absolute top-2 left-2 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors z-10"
                >
                  {isZoomed ? <ZoomOut size={24} /> : <ZoomIn size={24} />}
                </button>

                <div
                  ref={imageContainerRef}
                  className="w-full h-full flex items-center justify-center overflow-hidden"
                  onClick={handleImageClick}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      scale: zoomScale,
                      x: isZoomed ? `${zoomPosition.x}%` : 0,
                      y: isZoomed ? `${zoomPosition.y}%` : 0,
                      transition: { duration: 0.3 },
                    }}
                    className="relative"
                    style={{ x: dragX, y: dragY }}
                    drag={isZoomed}
                    dragMomentum={false}
                    dragElastic={0} // Disable elastic effect
                    dragConstraints={{
                      left: -2000,
                      right: 2000,
                      top: -2000,
                      bottom: 2000,
                    }}
                    onDragStart={handleDragStart}
                    onDrag={handleDrag}
                    onDragEnd={handleDragEnd}
                    whileDrag={{ cursor: 'grabbing' }}
                  >
                    <Image
                      src={getImgurImageUrl(selectedImage)}
                      alt="Full size image"
                      width={1000}
                      height={800}
                      quality={90}
                      className={`max-w-full max-h-[90vh] object-contain ${
                        isZoomed
                          ? 'cursor-grab active:cursor-grabbing'
                          : 'cursor-zoom-in'
                      }`}
                      draggable={false}
                      priority
                    />
                  </motion.div>
                </div>

                {isZoomed ? (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-lg text-sm">
                    Drag to pan image • Click to exit zoom mode
                  </div>
                ) : (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-lg text-sm">
                    Click to zoom in
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shouts;
