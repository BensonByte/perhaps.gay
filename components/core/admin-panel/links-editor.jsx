import {
  Plus,
  Link as LinkIcon,
  ExternalLink,
  ArrowRight,
  Trash2,
  Archive,
  EyeOff,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import AddLinkModal from '../../shared/modals/add-new-link';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from './link';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import useEditableLinks from '@/hooks/useEditableLinks';
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import useLinks from '@/hooks/useLinks';
import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { signalIframe } from '@/utils/helpers';
import toast from 'react-hot-toast';
import LinkSkeleton from './link-skeleton';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import AdminShouts from './admin-shouts';

const SectionHeader = ({ title, description, count, max }) => (
  <div className="flex items-center justify-between mb-3">
    <div>
      <h3 className="text-sm font-medium text-gray-900">{title}</h3>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
    {count !== undefined && (
      <span className="text-xs text-gray-500">
        {count} / {max === Infinity ? '∞' : max}
      </span>
    )}
  </div>
);

const LinksEditor = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newShout, setNewShout] = useState('');
  const [shoutImages, setShoutImages] = useState([]);

  // Listen for keyboard shortcut to open add link modal
  useEffect(() => {
    const handleNewLinkShortcut = () => setIsAddModalOpen(true);
    window.addEventListener('shortcut:newLink', handleNewLinkShortcut);
    return () => window.removeEventListener('shortcut:newLink', handleNewLinkShortcut);
  }, []);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  
  // Hooks - define queryClient first since other hooks use it
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, isEditingOwnPage, targetUserId } = useEditableUser();
  const { data: userLinks, isLoading, effectiveUserId } = useEditableLinks();
  
  const userId = editableUser?.id ? editableUser.id : null;

  // Shouts - only for own page
  const { data: shouts, isLoading: shoutsLoading } = useQuery(
    ['shouts', currentUser?.id],
    async () => {
      const response = await axios.get('/api/shouts');
      return response.data;
    },
    { enabled: !!currentUser?.id && isEditingOwnPage }
  );

  const createShoutMutation = useMutation(
    async (content) => {
      const response = await axios.post('/api/shouts', { content });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['shouts', currentUser?.id]);
        setNewShout('');
        setShoutImages([]);
        toast.success('Posted');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed');
      },
    }
  );

  const handleShoutImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Max 5MB');
      return;
    }
    
    setIsUploadingImage(true);
    
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const response = await axios.post('/api/upload/shout', {
            file: reader.result,
            filename: file.name,
            contentType: file.type,
          });
          
          if (response.data.url) {
            setShoutImages(prev => [...prev, response.data.url]);
          }
        } catch (error) {
          toast.error(error.response?.data?.error || 'Failed to upload');
        } finally {
          setIsUploadingImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error('Failed to read file');
      setIsUploadingImage(false);
    }
    
    // Reset input
    e.target.value = '';
  };

  const handleRemoveShoutImage = (index) => {
    setShoutImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddShout = async (e) => {
    e.preventDefault();
    if (!newShout.trim() && shoutImages.length === 0) return;
    
    // Append image URLs to content
    let content = newShout.trim();
    if (shoutImages.length > 0) {
      content += '\n' + shoutImages.join('\n');
    }
    
    await createShoutMutation.mutateAsync(content);
  };

  const mouseSensor = useSensor(MouseSensor);
  const touchSensor = useSensor(TouchSensor);
  const keyboardSensor = useSensor(KeyboardSensor);
  const sensors = useSensors(mouseSensor, touchSensor, keyboardSensor);

  const updateLinksOrderMutation = useMutation(
    async (newLinks) => {
      const orderUpdates = newLinks.map((link, index) => ({
        id: link.id,
        order: index,
      }));
      await axios.put(`/api/links`, { links: orderUpdates, targetUserId });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['editableLinks', effectiveUserId]);
        signalIframe();
      },
    }
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const activeIndex = userLinks.findIndex((link) => link.id === active.id);
      const overIndex = userLinks.findIndex((link) => link.id === over.id);
      const newLinks = arrayMove(userLinks, activeIndex, overIndex);
      queryClient.setQueryData(['editableLinks', effectiveUserId], () => newLinks);
      await toast.promise(updateLinksOrderMutation.mutateAsync(newLinks), {
        loading: 'Saving...',
        success: 'Saved',
        error: 'Failed',
      });
    }
  };

  const socialLinks =
    userLinks?.filter((link) => link.isSocial && !link.archived) || [];
  const regularLinks =
    userLinks
      ?.filter((link) => !link.isSocial && !link.archived)
      .sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)) || [];
  const archivedLinks = userLinks?.filter((link) => link.archived) || [];
  const isPro = editableUser?.hasPurchasedPro;

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="space-y-6">
          {/* Add Link Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add link
          </button>

          <AddLinkModal isOpen={isAddModalOpen} setIsOpen={setIsAddModalOpen} />

          {/* Social Links */}
          <div className="border border-gray-200 rounded-lg bg-white p-4">
            <SectionHeader
              title="Social Links"
              description="Displayed as icons"
              count={socialLinks.length}
              max={isPro ? Infinity : 5}
            />
            <div className="space-y-2">
              {!isLoading
                ? socialLinks.map(({ id, ...userLink }) => (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <SortableContext
                        items={userLinks}
                        strategy={verticalListSortingStrategy}
                      >
                        <Link id={id} {...userLink} />
                      </SortableContext>
                    </motion.div>
                  ))
                : Array.from({ length: 2 }).map((_, i) => (
                    <LinkSkeleton key={i} />
                  ))}
              {!isLoading && socialLinks.length === 0 && (
                <p className="text-xs text-gray-500 text-center py-4">
                  No social links
                </p>
              )}
            </div>
          </div>

          {/* Instant Redirect */}
          <div className="border border-gray-200 rounded-lg bg-white p-4">
            <SectionHeader
              title="Instant Redirect"
              description="Bypasses your profile"
              count={currentUser?.redirectUrl ? 1 : 0}
              max={1}
            />
            <AnimatePresence mode="wait">
              {currentUser?.redirectUrl ? (
                <motion.div
                  key="redirect-active"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-md"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-sm text-gray-600 truncate">
                      {currentUser.redirectUrl}
                    </span>
                    <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex-shrink-0">
                      Active
                    </span>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await axios.patch('/api/edit', { redirectUrl: null });
                        queryClient.invalidateQueries(['currentUser']);
                        queryClient.invalidateQueries(['users']);
                        toast.success('Removed');
                        signalIframe();
                      } catch {
                        toast.error('Failed');
                      }
                    }}
                    className="p-1.5 text-gray-400 hover:text-gray-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="redirect-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-4 border border-dashed border-gray-200 rounded-md text-center"
                >
                  <p className="text-xs text-gray-500">No redirect set</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Regular Links */}
          <div className="border border-gray-200 rounded-lg bg-white p-4">
            <SectionHeader
              title="Links"
              count={regularLinks.length}
              max={isPro ? Infinity : 5}
            />
            <div className="space-y-2">
              {!isLoading
                ? regularLinks.map(({ id, ...userLink }) => (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <SortableContext
                        items={userLinks}
                        strategy={verticalListSortingStrategy}
                      >
                        <Link id={id} {...userLink} />
                      </SortableContext>
                    </motion.div>
                  ))
                : Array.from({ length: 2 }).map((_, i) => (
                    <LinkSkeleton key={`regular-${i}`} />
                  ))}
              {!isLoading && regularLinks.length === 0 && (
                <p className="text-xs text-gray-500 text-center py-4">
                  No links yet
                </p>
              )}
            </div>
            {!isPro && regularLinks.length >= 5 && (
              <div className="mt-3 p-4 bg-gradient-to-r from-gray-900 to-gray-800 rounded-lg text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium mb-1">
                      🎉 You've added 5 links!
                    </p>
                    <p className="text-xs text-gray-300">
                      Upgrade to PRO for unlimited links, premium themes, and
                      more.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsProModalOpen(true)}
                    className="flex-shrink-0 h-8 px-3 bg-white text-gray-900 text-xs font-semibold rounded-md hover:bg-gray-100 flex items-center gap-1"
                  >
                    Upgrade
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Archived Links */}
          {!isLoading && archivedLinks.length > 0 && (
            <div className="border border-gray-200 rounded-lg bg-gray-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Archive className="w-4 h-4 text-gray-400" />
                  <h3 className="text-sm font-medium text-gray-600">
                    Archived
                  </h3>
                  <span className="text-xs text-gray-400">
                    {archivedLinks.length}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <EyeOff className="w-3 h-3" />
                  <span>Hidden from profile</span>
                </div>
              </div>
              <div className="space-y-2">
                {archivedLinks.map(({ id, ...userLink }) => (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="opacity-60"
                  >
                    <SortableContext
                      items={userLinks}
                      strategy={verticalListSortingStrategy}
                    >
                      <Link id={id} {...userLink} />
                    </SortableContext>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {!isLoading && userLinks?.length === 0 && (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <LinkIcon className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 mb-1">No links yet</p>
              <p className="text-xs text-gray-500">Add your first link above</p>
            </div>
          )}

          {/* Shouts */}
          {/* Shouts - only show when editing own page */}
          {isEditingOwnPage && (
            <div className="border border-gray-200 rounded-lg bg-white p-4">
              <SectionHeader title="Shouts" description="Share updates" />
              <form onSubmit={handleAddShout} className="mb-4">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <textarea
                      value={newShout}
                      onChange={(e) => {
                        if (e.target.value.length <= 500)
                          setNewShout(e.target.value);
                        e.target.style.height = 'auto';
                        e.target.style.height =
                          Math.min(e.target.scrollHeight, 200) + 'px';
                      }}
                      placeholder="What's on your mind?"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none min-h-[40px]"
                    />
                    {newShout.length > 0 && (
                      <span
                        className={`absolute right-2 bottom-2 text-xs ${
                          newShout.length >= 480
                            ? 'text-red-500'
                            : 'text-gray-400'
                        }`}
                      >
                        {500 - newShout.length}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 self-start">
                    <button
                      type="submit"
                      disabled={createShoutMutation.isLoading || (!newShout.trim() && shoutImages.length === 0)}
                      className="h-10 px-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
                    >
                      Post
                    </button>
                    <label className={`h-10 px-3 flex items-center justify-center bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200 cursor-pointer border border-gray-200 ${isUploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={handleShoutImageUpload}
                        disabled={isUploadingImage}
                        className="hidden"
                      />
                      {isUploadingImage ? (
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <ImageIcon className="w-4 h-4" />
                      )}
                    </label>
                  </div>
                </div>
                
                {/* Image previews */}
                {shoutImages.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {shoutImages.map((url, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={url}
                          alt={`Upload ${index + 1}`}
                          className="w-16 h-16 object-cover rounded-md border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveShoutImage(index)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                <p className="text-xs text-gray-500 mt-2">
                  Click the image icon to upload photos
                </p>
              </form>

              {shoutsLoading ? (
                <p className="text-xs text-gray-500 text-center py-4">
                  Loading...
                </p>
              ) : shouts?.length > 0 ? (
                <AdminShouts
                  shouts={shouts}
                  user={currentUser}
                  theme={{
                    palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8'],
                  }}
                />
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">
                  No shouts yet
                </p>
              )}
            </div>
          )}

          <div className="h-20" />
        </div>
      </DndContext>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default LinksEditor;
