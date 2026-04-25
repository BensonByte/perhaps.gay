import { motion, AnimatePresence, useMotionValue } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  Trash2,
  Heart,
  Pencil,
  Flag,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import ReportShoutAlert from '@/components/shared/alerts/report-shout-alert';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';

// Function to extract image URLs from text (supports imgur and R2 CDN)
const extractImageUrls = (text) => {
  // Match imgur URLs and cdn.townhall.gg URLs
  const imageRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?|https?:\/\/cdn\.townhall\.gg\/[^\s]+)/g;
  return text.match(imageRegex) || [];
};

// Function to convert imgur URLs to direct image URLs if needed
const getImageUrl = (url) => {
  // If it's an R2 URL or already has an extension, return as-is
  if (url.includes('cdn.townhall.gg') || url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
    return url;
  }
  // Imgur URL without extension
  const id = url.split('/').pop();
  return `https://i.imgur.com/${id}.jpg`;
};

// Function to remove image URLs from text
const removeImageUrls = (text) => {
  const imageRegex =
    /(https?:\/\/(?:i\.)?imgur\.com\/(?:a\/)?[a-zA-Z0-9]{5,7}(?:\.[a-zA-Z]{3,4})?|https?:\/\/cdn\.townhall\.gg\/[^\s]+)/g;
  return text.replace(imageRegex, '').trim();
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
      toast.success('Shout deleted');
      setShoutToDelete(null);
      setShowDeleteAlert(false);
    },
    onError: () => {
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
      toast.success('Shout updated');
      setEditingShout(null);
      setEditContent('');
    },
    onError: () => {
      toast.error('Failed to update shout');
    },
  });

  const likeMutation = useMutation({
    mutationFn: async ({ id, action }) => {
      const response = await axios.post(`/api/shouts/${id}/like`, { action });
      return response.data;
    },
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries(['user', user.handle]);
      const previousUser = queryClient.getQueryData(['user', user.handle]);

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

      return { previousUser };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['user', user.handle], context.previousUser);
      toast.error('Failed to update like');
    },
    onSettled: () => {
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
      toast.success('Report submitted');
      setShoutToReport(null);
    },
    onError: () => {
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
    if (isDragging || dragDistance.current > 10) {
      dragDistance.current = 0;
      return;
    }

    if (!isZoomed) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      setZoomPosition({
        x: (x - 0.5) * -100,
        y: (y - 0.5) * -100,
      });

      const img = e.currentTarget.querySelector('img');
      if (img) {
        const windowRatio = window.innerWidth / window.innerHeight;
        const imageRatio = img.naturalWidth / img.naturalHeight;
        const scale =
          imageRatio > windowRatio
            ? window.innerWidth / img.getBoundingClientRect().width
            : window.innerHeight / img.getBoundingClientRect().height;
        setZoomScale(Math.max(scale * 1.3, 3.5));
      } else {
        setZoomScale(3.5);
      }

      dragX.set(0);
      dragY.set(0);
      lastDragPosition.current = { x: 0, y: 0 };
      dragDistance.current = 0;

      setIsZoomed(true);
    } else {
      const timeSinceDragStart = Date.now() - dragStartTime.current;
      if (timeSinceDragStart > 300 && dragDistance.current < 10) {
        setZoomScale(1);
        setZoomPosition({ x: 0, y: 0 });
        setIsZoomed(false);
      }
      dragDistance.current = 0;
    }
  };

  const handleDragStart = () => {
    dragStartTime.current = Date.now();
    dragDistance.current = 0;
    setIsDragging(true);
  };

  const handleDrag = (event, info) => {
    dragDistance.current += Math.sqrt(
      info.delta.x * info.delta.x + info.delta.y * info.delta.y
    );
  };

  const handleDragEnd = () => {
    lastDragPosition.current = {
      x: dragX.get(),
      y: dragY.get(),
    };

    const delayTime = dragDistance.current > 20 ? 350 : 100;
    setTimeout(() => {
      setIsDragging(false);
    }, delayTime);
  };

  const handleOutsideClick = (e) => {
    if (isZoomed || isDragging || dragDistance.current > 10) {
      dragDistance.current = 0;
      return;
    }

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
      if (navigator.share) {
        await navigator.share({
          title: 'Check out this shout',
          url: `${window.location.origin}/shout/${shoutId}`,
        });
        return;
      }

      await navigator.clipboard.writeText(
        `${window.location.origin}/shout/${shoutId}`
      );
      toast.success('Link copied!');
    } catch (error) {
      router.push(`/shout/${shoutId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div
          className="animate-spin rounded-full h-6 w-6 border-2 border-t-transparent"
          style={{
            borderColor: `${theme.palette[2]}30`,
            borderTopColor: 'transparent',
          }}
        ></div>
      </div>
    );
  }

  if (!shouts?.length) {
    return null;
  }

  const displayedShouts = shouts.slice(0, visibleShouts);

  return (
    <div className="space-y-3">
      {displayedShouts.map((shout) => (
        <motion.div
          key={shout.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: theme.palette[1],
            border: `1px solid ${theme.palette[2]}10`,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8">
                <Image
                  src={shout.user?.image || '/default-avatar.png'}
                  alt={shout.user?.name || shout.user?.handle}
                  fill
                  className={`object-cover ${
                    shout.user?.profilePictureShape === 'square'
                      ? 'rounded-lg'
                      : 'rounded-full'
                  }`}
                />
              </div>
              <div>
                <p
                  className="text-sm font-medium leading-tight"
                  style={{
                    color: theme.palette[2],
                    fontFamily: shout.user?.headingFont || 'Inter',
                  }}
                >
                  {shout.user?.name || shout.user?.handle}
                </p>
                <p
                  className="text-xs"
                  style={{
                    color: `${theme.palette[2]}60`,
                    fontFamily: shout.user?.bodyFont || 'Inter',
                  }}
                >
                  {formatDistanceToNow(new Date(shout.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handleShare(shout.id)}
                className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: `${theme.palette[2]}60` }}
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              {!isOwner && (
                <button
                  onClick={() => handleReport(shout)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                  style={{ color: `${theme.palette[2]}60` }}
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
              {isOwner && (
                <>
                  <button
                    onClick={() => handleEdit(shout)}
                    className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                    style={{ color: `${theme.palette[2]}60` }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(shout)}
                    className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                    style={{ color: `${theme.palette[2]}60` }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="px-3 pb-3">
            {editingShout?.id === shout.id ? (
              <form onSubmit={handleSaveEdit} className="space-y-2">
                <div className="relative">
                  <textarea
                    data-shout-id={editingShout.id}
                    value={editContent}
                    onChange={(e) => {
                      if (e.target.value.length <= 500) {
                        setEditContent(e.target.value);
                      }
                      e.target.style.height = 'auto';
                      e.target.style.height =
                        Math.min(e.target.scrollHeight, 300) + 'px';
                    }}
                    className="w-full px-3 py-2 rounded-lg border text-sm resize-none min-h-[60px]"
                    style={{
                      backgroundColor: `${theme.palette[2]}05`,
                      borderColor: `${theme.palette[2]}15`,
                      color: theme.palette[2],
                      fontFamily: shout.user?.bodyFont || 'Inter',
                    }}
                  />
                  <div
                    className="absolute right-2 bottom-2 text-xs"
                    style={{ color: `${theme.palette[2]}50` }}
                  >
                    {editContent.length}/500
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingShout(null);
                      setEditContent('');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs"
                    style={{ color: `${theme.palette[2]}80` }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!editContent.trim() || editMutation.isLoading}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-gray-900 disabled:opacity-50"
                  >
                    {editMutation.isLoading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p
                  className="text-sm whitespace-pre-wrap break-words"
                  style={{
                    color: theme.palette[2],
                    fontFamily: shout.user?.bodyFont || 'Inter',
                  }}
                >
                  {removeImageUrls(shout.content).length > 200 &&
                  !expandedShouts.has(shout.id)
                    ? removeImageUrls(shout.content).slice(0, 200) + '...'
                    : removeImageUrls(shout.content)}
                </p>

                {removeImageUrls(shout.content).length > 200 && (
                  <button
                    onClick={() => toggleShoutExpansion(shout.id)}
                    className="flex items-center gap-1 mt-2 text-xs font-medium"
                    style={{ color: theme.palette[3] }}
                  >
                    {expandedShouts.has(shout.id) ? (
                      <>
                        Show less <ChevronUp className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        Read more <ChevronDown className="w-3 h-3" />
                      </>
                    )}
                  </button>
                )}

                {/* Shout images */}
                {extractImageUrls(shout.content).map((url, index) => (
                  <div
                    key={index}
                    className="mt-3 rounded-lg overflow-hidden cursor-pointer"
                    onClick={() => setSelectedImage(url)}
                  >
                    <img
                      src={getImageUrl(url)}
                      alt=""
                      className="w-full h-auto max-h-64 object-cover"
                    />
                  </div>
                ))}
              </>
            )}
          </div>
        </motion.div>
      ))}

      {visibleShouts < shouts.length && (
        <button
          onClick={handleViewMore}
          className="w-full py-2.5 rounded-xl text-xs font-medium transition-colors"
          style={{
            backgroundColor: `${theme.palette[2]}08`,
            color: theme.palette[2],
          }}
        >
          View more shouts ({shouts.length - visibleShouts} remaining)
        </button>
      )}

      <CustomAlert
        isOpen={showDeleteAlert}
        onClose={() => {
          setShowDeleteAlert(false);
          setShoutToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Shout"
        description="Are you sure you want to delete this shout? This cannot be undone."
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
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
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
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <button
                  onClick={() => {
                    if (isZoomed) {
                      setZoomScale(1);
                      setZoomPosition({ x: 0, y: 0 });
                      setIsZoomed(false);
                      dragX.set(0);
                      dragY.set(0);
                      lastDragPosition.current = { x: 0, y: 0 };
                      dragDistance.current = 0;
                    } else {
                      const img =
                        imageContainerRef.current?.querySelector('img');
                      if (img) {
                        const windowRatio =
                          window.innerWidth / window.innerHeight;
                        const imageRatio = img.naturalWidth / img.naturalHeight;
                        const scale =
                          imageRatio > windowRatio
                            ? window.innerWidth /
                              img.getBoundingClientRect().width
                            : window.innerHeight /
                              img.getBoundingClientRect().height;
                        setZoomScale(Math.max(scale * 1.3, 3.5));
                      } else {
                        setZoomScale(3.5);
                      }
                      setIsZoomed(true);
                    }
                  }}
                  className="absolute top-4 left-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-10"
                >
                  {isZoomed ? (
                    <ZoomOut className="w-5 h-5" />
                  ) : (
                    <ZoomIn className="w-5 h-5" />
                  )}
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
                    dragElastic={0}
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
                      src={getImageUrl(selectedImage)}
                      alt=""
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

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1.5 rounded-full text-xs">
                  {isZoomed ? 'Drag to pan · Click to exit' : 'Click to zoom'}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shouts;
