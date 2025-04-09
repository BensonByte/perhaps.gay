import { Plus } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import AddLinkModal from '../../shared/modals/add-new-link';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from './link';
import useCurrentUser from '@/hooks/useCurrentUser';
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
import { BsTrash, BsHeart, BsChat } from 'react-icons/bs';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import { AlertTriangle } from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import AdminShouts from './admin-shouts';

const LinksEditor = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { data: currentUser } = useCurrentUser();
  const userId = currentUser?.id ? currentUser.id : null;
  const [newShout, setNewShout] = useState('');
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  // Fetch shouts
  const { data: shouts, isLoading: shoutsLoading } = useQuery(
    ['shouts', currentUser?.id],
    async () => {
      const response = await axios.get('/api/shouts');
      return response.data;
    },
    {
      enabled: !!currentUser?.id,
    }
  );

  // Create shout mutation
  const createShoutMutation = useMutation(
    async (content) => {
      const response = await axios.post('/api/shouts', { content });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['shouts', currentUser?.id]);
        setNewShout('');
        toast.success('Shout created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create shout');
      },
    }
  );

  const handleAddShout = async (e) => {
    e.preventDefault();
    if (!newShout.trim()) return;
    await createShoutMutation.mutateAsync(newShout);
  };

  const mouseSensor = useSensor(MouseSensor);
  const touchSensor = useSensor(TouchSensor);
  const keyboardSensor = useSensor(KeyboardSensor);

  const sensors = useSensors(mouseSensor, touchSensor, keyboardSensor);

  const { data: userLinks, isLoading } = useLinks(userId);
  const queryClient = useQueryClient();

  const updateLinksOrderMutation = useMutation(
    async (newLinks) => {
      // Only send IDs and their new order positions
      const orderUpdates = newLinks.map((link, index) => ({
        id: link.id,
        order: index,
      }));

      await axios.put(`/api/links`, {
        links: orderUpdates,
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['links', currentUser?.id]);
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

      // Optimistically update the UI
      queryClient.setQueryData(['links', currentUser?.id], () => newLinks);

      // Send the update to the server
      await toast.promise(updateLinksOrderMutation.mutateAsync(newLinks), {
        loading: 'Syncing changes',
        success: 'Changes synced',
        error: 'An error occurred',
      });
    }
  };

  const nonSocialLinks =
    userLinks?.filter((link) => !link.isSocial && !link.archived) || [];

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="max-w-[640px] mx-auto my-10">
          {/* Add Link Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-slate-900 w-full font-medium flex justify-center gap-1 
                      items-center h-12 px-8 rounded-3xl text-white hover:bg-slate-700"
          >
            <Plus /> Add link
          </button>

          <AddLinkModal isOpen={isAddModalOpen} setIsOpen={setIsAddModalOpen} />

          <div className="my-10 space-y-8">
            {/* Social Links Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold">Social Links</h3>
                  <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    Appears as icons at the top
                  </div>
                </div>
                {!currentUser?.hasPurchasedPro ? (
                  <div className="text-sm">
                    <span
                      className={`font-medium ${
                        userLinks?.filter(
                          (link) => link.isSocial && !link.archived
                        ).length >= 5
                          ? 'text-red-500'
                          : 'text-gray-600'
                      }`}
                    >
                      {
                        userLinks?.filter(
                          (link) => link.isSocial && !link.archived
                        ).length
                      }
                    </span>
                    <span className="text-gray-500"> / </span>
                    <span
                      className={`${
                        userLinks?.filter(
                          (link) => link.isSocial && !link.archived
                        ).length >= 5
                          ? 'text-red-500'
                          : 'text-gray-500'
                      }`}
                    >
                      5
                    </span>
                  </div>
                ) : (
                  <div className="text-sm">
                    <span className="font-medium text-gray-600">
                      {
                        userLinks?.filter(
                          (link) => link.isSocial && !link.archived
                        ).length
                      }
                    </span>
                    <span className="text-gray-500"> / </span>
                    <span className="text-gray-500">∞</span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {!isLoading
                  ? userLinks
                      ?.filter((link) => link.isSocial)
                      .map(({ id, ...userLink }) => (
                        <React.Fragment key={id}>
                          <motion.div
                            key={id}
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                          >
                            <SortableContext
                              items={userLinks && userLinks}
                              strategy={verticalListSortingStrategy}
                            >
                              <Link id={id} {...userLink} />
                            </SortableContext>
                          </motion.div>
                        </React.Fragment>
                      ))
                  : Array.from({ length: 3 }).map((_, index) => (
                      <LinkSkeleton key={index} />
                    ))}
              </div>
            </div>

            {/* Instant Redirect Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold">Instant Redirect</h3>
                  <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    Redirects visitors instantly
                  </div>
                </div>
                <div className="text-sm">
                  <span className="font-medium text-gray-600">
                    {currentUser?.redirectUrl ? '1' : '0'}
                  </span>
                  <span className="text-gray-500"> / </span>
                  <span className="text-gray-500">1</span>
                </div>
              </div>
              <div className="space-y-3">
                <AnimatePresence mode="wait">
                  {currentUser?.redirectUrl ? (
                    <motion.div
                      key="redirect-active"
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 truncate">
                              Instant Redirect
                            </span>
                            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                              Active
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {currentUser.redirectUrl}
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            try {
                              await axios.patch('/api/edit', {
                                redirectUrl: null,
                              });
                              queryClient.invalidateQueries(['currentUser']);
                              queryClient.invalidateQueries(['users']);
                              toast.success('Redirect URL removed');
                              signalIframe();
                            } catch (error) {
                              console.error(
                                'Failed to remove redirect URL:',
                                error
                              );
                              toast.error('Failed to remove redirect URL');
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-gray-500"
                        >
                          <BsTrash />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="redirect-empty"
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="text-sm text-gray-500 text-center p-4 rounded-xl border-2 border-dashed border-gray-200">
                        No instant redirect set. Add one using the "Add Link"
                        button above.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Regular Links Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold">Regular Links</h3>
                </div>
                {!currentUser?.hasPurchasedPro ? (
                  <div className="text-sm">
                    <span
                      className={`font-medium ${
                        userLinks?.filter(
                          (link) => !link.isSocial && !link.archived
                        ).length >= 5
                          ? 'text-red-500'
                          : 'text-gray-600'
                      }`}
                    >
                      {
                        userLinks?.filter(
                          (link) => !link.isSocial && !link.archived
                        ).length
                      }
                    </span>
                    <span className="text-gray-500"> / </span>
                    <span
                      className={`${
                        userLinks?.filter(
                          (link) => !link.isSocial && !link.archived
                        ).length >= 5
                          ? 'text-red-500'
                          : 'text-gray-500'
                      }`}
                    >
                      5
                    </span>
                  </div>
                ) : (
                  <div className="text-sm">
                    <span className="font-medium text-gray-600">
                      {
                        userLinks?.filter(
                          (link) => !link.isSocial && !link.archived
                        ).length
                      }
                    </span>
                    <span className="text-gray-500"> / </span>
                    <span className="text-gray-500">∞</span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {!isLoading
                  ? userLinks
                      ?.filter((link) => !link.isSocial)
                      .map(({ id, ...userLink }) => (
                        <React.Fragment key={id}>
                          <motion.div
                            key={id}
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                          >
                            <SortableContext
                              items={userLinks && userLinks}
                              strategy={verticalListSortingStrategy}
                            >
                              <Link key={id} id={id} {...userLink} />
                            </SortableContext>
                          </motion.div>
                        </React.Fragment>
                      ))
                  : Array.from({ length: 2 }).map((_, i) => (
                      <LinkSkeleton key={`regular-${i}`} />
                    ))}
              </div>
              {!currentUser?.hasPurchasedPro &&
                userLinks?.filter((link) => !link.isSocial && !link.archived)
                  .length >= 5 && (
                  <div className="mt-4 p-4 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="text-sm text-gray-600">
                      You've reached the maximum number of free regular links.
                      <button
                        onClick={() => setIsProModalOpen(true)}
                        className="text-blue-600 hover:text-blue-800 font-medium ml-1"
                      >
                        Upgrade to PRO
                      </button>{' '}
                      for unlimited links!
                    </p>
                  </div>
                )}
            </div>

            {!isLoading && userLinks?.length === 0 && (
              <div className="mt-4 w-[245px] h-auto flex flex-col mx-auto">
                <Image
                  className="object-cover"
                  width="220"
                  height="220"
                  alt="not-found"
                  src="/assets/not-found.png"
                />
                <h3 className="font-bold text-lg mt-3 text-[#222]">
                  You don&apos;t have any links yet
                </h3>
                <p className="text-sm text-[#555] text-center px-3">
                  Please click on the button above to add your first link 🚀
                </p>
              </div>
            )}
          </div>

          {/* Shout Section */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xl font-semibold">Your Shouts</h3>
              <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                Share updates with your followers
              </div>
            </div>
            <div className="rounded-xl border bg-white p-4">
              <div className="flex flex-col gap-4">
                <form onSubmit={handleAddShout}>
                  <div className="flex gap-2">
                    <div className="flex-grow relative">
                      <textarea
                        value={newShout}
                        onChange={(e) => {
                          // Only update if within character limit
                          if (e.target.value.length <= 500) {
                            setNewShout(e.target.value);
                          }
                          // Auto-adjust height
                          e.target.style.height = 'auto';
                          e.target.style.height =
                            Math.min(e.target.scrollHeight, 300) + 'px';
                        }}
                        placeholder="What's on your mind?"
                        className="w-full px-4 py-3 rounded-xl border bg-gray-50 text-gray-900 placeholder:text-gray-500 focus:border-slate-900 transition-all resize-none overflow-hidden min-h-[52px]"
                        style={{
                          transition: 'height 0.2s ease-in-out',
                        }}
                      />
                      {newShout.length > 0 && (
                        <div className="absolute right-3 bottom-3 flex items-center">
                          <div className="relative w-[18px] h-[18px]">
                            <svg className="w-full h-full -rotate-90">
                              <circle
                                cx="9"
                                cy="9"
                                r="7"
                                stroke={
                                  newShout.length >= 450
                                    ? newShout.length >= 500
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
                                  newShout.length >= 450
                                    ? newShout.length >= 500
                                      ? '#EF4444'
                                      : '#F59E0B'
                                    : '#6B7280'
                                }
                                strokeWidth="2"
                                fill="none"
                                strokeDasharray={44}
                                strokeDashoffset={
                                  44 * (1 - newShout.length / 500)
                                }
                                className="transition-all duration-100"
                              />
                            </svg>
                            {newShout.length >= 450 && (
                              <span
                                className={`absolute inset-0 flex items-center justify-center text-[10px] font-medium
                                  ${
                                    newShout.length >= 500
                                      ? 'text-red-500'
                                      : 'text-amber-500'
                                  }`}
                              >
                                {500 - newShout.length}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={
                        createShoutMutation.isLoading || !newShout.trim()
                      }
                      className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-[52px] self-start"
                    >
                      {createShoutMutation.isLoading ? 'Posting...' : 'Post'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    💡 Tip: Add images by pasting an Imgur link (e.g.,
                    https://imgur.com/xxxxx) - the link will be automatically
                    converted to an image!
                  </p>
                </form>

                {/* Shouts List */}
                {shoutsLoading ? (
                  <div className="text-center text-gray-500 py-4">
                    Loading shouts...
                  </div>
                ) : shouts?.length > 0 ? (
                  <AdminShouts
                    shouts={shouts}
                    user={currentUser}
                    theme={{
                      palette: ['#FFFFFF', '#F2F2F2', '#1F2937', '#6170F8'],
                    }}
                  />
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    No shouts yet. Share your first update!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="h-[40px] mb-12" />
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
