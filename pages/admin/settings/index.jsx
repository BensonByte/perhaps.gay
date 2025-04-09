/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState, useCallback } from 'react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import * as Dialog from '@radix-ui/react-dialog';
import UploadModal from '@/components/shared/modals/upload-modal';
import { TinyLoader } from '@/components/utils/tiny-loader';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/layout/Layout';
import { UserAvatarSetting } from '@/components/utils/avatar';
import { signalIframe } from '@/utils/helpers';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import useMediaQuery from '@/hooks/use-media-query';
import { signOut } from 'next-auth/react';
import Head from 'next/head';
import * as Switch from '@radix-ui/react-switch';
import { AlertTriangle, Crown, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { BsPlus, BsTrash, BsCheckCircleFill, BsBuilding } from 'react-icons/bs';
import { Label, Input, Button } from '@/components/ui/components';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import HandleChangeModal from '@/components/shared/modals/handle-change-modal';
import ProDowngradeModal from '@/components/shared/modals/pro-downgrade-modal';
import DataExportModal from '@/components/shared/modals/data-export-modal';

const COMMON_PRONOUNS = [
  { value: 'he/him', label: 'He/Him' },
  { value: 'she/her', label: 'She/Her' },
  { value: 'they/them', label: 'They/Them' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const ADDITIONAL_PRONOUNS = [
  { value: 'he/they', label: 'He/They' },
  { value: 'she/they', label: 'She/They' },
  { value: 'he/she', label: 'He/She' },
  { value: 'she/he', label: 'She/He' },
  { value: 'ze/hir', label: 'Ze/Hir' },
  { value: 'ze/zir', label: 'Ze/Zir' },
  { value: 'any', label: 'Any pronouns' },
];

// Separate the profile section into its own component file to prevent re-renders
const ProfileSection = React.memo(
  ({
    formData,
    handleInputChange,
    handleProfileUpdate,
    handleDeletePfp,
    isLoading,
    handleError,
    setIsUploadModalOpen,
    currentUser,
    setIsHandleModalOpen,
  }) => {
    const [selectedPronouns, setSelectedPronouns] = useState([]);
    const [showAllPronouns, setShowAllPronouns] = useState(false);

    useEffect(() => {
      if (formData.pronouns) {
        // Handle both array and string formats
        if (Array.isArray(formData.pronouns)) {
          setSelectedPronouns(formData.pronouns);
        } else if (typeof formData.pronouns === 'string') {
          setSelectedPronouns(formData.pronouns.split('|').filter(Boolean));
        }
      } else {
        setSelectedPronouns([]);
      }
    }, [formData.pronouns]);

    const handlePronounChange = (e) => {
      const value = e.target.value;
      const isChecked = e.target.checked;

      setSelectedPronouns((prev) => {
        let newPronouns;
        if (isChecked) {
          // If "prefer_not_to_say" is selected, clear other selections
          if (value === 'prefer_not_to_say') {
            newPronouns = ['prefer_not_to_say'];
          } else {
            // If adding a new pronoun and "prefer_not_to_say" was selected, remove it
            const filtered = prev.filter((p) => p !== 'prefer_not_to_say');
            newPronouns = [...filtered, value];
          }
        } else {
          newPronouns = prev.filter((p) => p !== value);
        }

        // Update the form data with the joined string
        handleInputChange('pronouns')({
          target: {
            value: newPronouns.length > 0 ? newPronouns.join('|') : '',
          },
        });

        return newPronouns;
      });
    };

    // Function to check if any additional pronouns are selected
    const hasSelectedAdditionalPronouns = () => {
      return selectedPronouns.some((pronoun) =>
        ADDITIONAL_PRONOUNS.some((p) => p.value === pronoun)
      );
    };

    return (
      <div className="max-w-[690px] mx-auto my-10">
        <h3 className="text-xl font-semibold mb-4">Profile</h3>
        <div className="rounded-2xl border bg-white p-6 w-full">
          {/* Profile Picture Section */}
          <div className="flex flex-col lg:flex-row gap-x-6 mb-8">
            <div className="w-[100px] h-[100px] pb-6 rounded-full flex items-center mx-auto">
              <UserAvatarSetting />
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="w-full lg:w-[490px] py-4 px-6 bg-slate-900 text-white rounded-xl 
                       font-medium text-[15px] transition-all
                       hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
              >
                Pick an image
              </button>
              <button
                onClick={handleDeletePfp}
                className="w-full lg:w-[490px] h-[45px] border border-[#aaa] 
              outline-none font-semibold text-slate-900 bg-white p-2 rounded-3xl hover:bg-gray-100"
              >
                Remove
              </button>
            </div>
          </div>

          {/* Profile Information Form */}
          <form onSubmit={handleProfileUpdate} className="flex flex-col gap-6">
            <div className="space-y-2">
              <Label
                htmlFor="name"
                className="text-sm font-medium text-gray-700"
              >
                Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={handleInputChange('name')}
                placeholder="Your name"
                className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50 text-black focus:border-slate-900"
              />
              <p className="text-sm text-gray-500">
                This is your public display name.
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="pronouns"
                className="text-sm font-medium text-gray-700"
              >
                Pronouns
              </Label>
              {currentUser?.isCompany ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-amber-900">
                        Not Available for Company Profiles
                      </h4>
                      <p className="text-sm text-amber-700">
                        Pronouns are only available for individual profiles. You
                        may disable listing yourself as a company by{' '}
                        <Link href="/admin/customize" className="underline">
                          clicking here
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 border-2 rounded-lg bg-gray-50 p-4">
                    {/* Common pronouns with custom checkboxes */}
                    {COMMON_PRONOUNS.map((option) => (
                      <div
                        key={option.value}
                        className="flex items-center py-1.5"
                      >
                        <div
                          className={`h-5 w-5 flex items-center justify-center rounded border ${
                            selectedPronouns.includes(option.value)
                              ? 'bg-slate-900 border-slate-900'
                              : 'border-gray-300 bg-white'
                          } cursor-pointer transition-all duration-200`}
                          onClick={() => {
                            const checkbox = document.getElementById(
                              `pronoun-${option.value}`
                            );
                            checkbox.checked = !checkbox.checked;
                            handlePronounChange({ target: checkbox });
                          }}
                        >
                          {selectedPronouns.includes(option.value) && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="white"
                              className="w-3.5 h-3.5"
                            >
                              <path
                                fillRule="evenodd"
                                d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          id={`pronoun-${option.value}`}
                          value={option.value}
                          checked={selectedPronouns.includes(option.value)}
                          onChange={handlePronounChange}
                          className="sr-only" // Hide the actual checkbox
                        />
                        <label
                          htmlFor={`pronoun-${option.value}`}
                          className="ml-2 text-sm text-gray-700 cursor-pointer select-none"
                        >
                          {option.label}
                        </label>
                      </div>
                    ))}

                    {/* Show more/less button */}
                    {(showAllPronouns || hasSelectedAdditionalPronouns()) && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        {ADDITIONAL_PRONOUNS.map((option) => (
                          <div
                            key={option.value}
                            className="flex items-center py-1.5 mt-1"
                          >
                            <div
                              className={`h-5 w-5 flex items-center justify-center rounded border ${
                                selectedPronouns.includes(option.value)
                                  ? 'bg-slate-900 border-slate-900'
                                  : 'border-gray-300 bg-white'
                              } cursor-pointer transition-all duration-200`}
                              onClick={() => {
                                const checkbox = document.getElementById(
                                  `pronoun-${option.value}`
                                );
                                checkbox.checked = !checkbox.checked;
                                handlePronounChange({ target: checkbox });
                              }}
                            >
                              {selectedPronouns.includes(option.value) && (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="white"
                                  className="w-3.5 h-3.5"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </div>
                            <input
                              type="checkbox"
                              id={`pronoun-${option.value}`}
                              value={option.value}
                              checked={selectedPronouns.includes(option.value)}
                              onChange={handlePronounChange}
                              className="sr-only" // Hide the actual checkbox
                            />
                            <label
                              htmlFor={`pronoun-${option.value}`}
                              className="ml-2 text-sm text-gray-700 cursor-pointer select-none"
                            >
                              {option.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAllPronouns(!showAllPronouns)}
                      className="mt-2 text-sm text-slate-600 hover:text-slate-900 underline"
                    >
                      {showAllPronouns
                        ? 'Show less options'
                        : 'Show more options'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">
                    Select one or more pronouns to display on your profile.
                    Selecting "Prefer not to say" will clear other selections.
                  </p>
                </>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="handle"
                className="text-sm font-medium text-gray-700"
              >
                Handle
              </Label>
              <div className="flex items-center gap-4">
                <div className="flex-1 px-4 py-2 bg-gray-50 rounded-lg text-slate-900 border-2 border-transparent">
                  @{currentUser?.handle}
                </div>
                <button
                  type="button"
                  onClick={() => setIsHandleModalOpen(true)}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800
                         whitespace-nowrap"
                >
                  Change Handle
                </button>
              </div>
              <p className="text-sm text-gray-500">
                Your unique identifier for your profile link.
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="bio"
                className="text-sm font-medium text-gray-700"
              >
                Bio
              </Label>
              <textarea
                id="bio"
                value={formData.bio}
                onChange={handleInputChange('bio')}
                placeholder="Tell others about yourself..."
                className="w-full px-4 py-3 rounded-lg border-2 bg-gray-50 text-black focus:border-slate-900
                       min-h-[120px] resize-y"
              />
              <p className="text-sm text-gray-500">
                Write a brief description about yourself.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 mt-2 rounded-lg bg-slate-900 hover:bg-slate-700 text-white font-medium
                     disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    );
  }
);

ProfileSection.displayName = 'ProfileSection';

const ContactSection = React.memo(
  ({ contactInfo, setContactInfo, handleUpdateContactInfo }) => {
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [previousInfo, setPreviousInfo] = useState(contactInfo);

    // Check if any field is being added or modified (not just removed)
    const hasNewOrModifiedInfo = (newInfo) => {
      return Object.entries(newInfo).some(([key, value]) => {
        // If there's a new value and it's different from previous
        return value && value !== previousInfo[key];
      });
    };

    const onSaveClick = () => {
      if (hasNewOrModifiedInfo(contactInfo)) {
        setShowConfirmDialog(true);
      } else {
        // If only removing info, update directly without confirmation
        handleUpdateContactInfo();
      }
    };

    return (
      <div className="max-w-[690px] mx-auto my-10">
        <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
        <div className="rounded-2xl border bg-white p-6 w-full">
          <div className="flex flex-col gap-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-2">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900">
                    Public Information
                  </h4>
                  <p className="text-sm text-blue-700">
                    This information will be displayed on your public profile as
                    contact buttons. For account-related contact changes, please
                    reach out to support.
                  </p>
                </div>
              </div>
            </div>

            {Object.entries({
              email: {
                label: 'Email Address',
                type: 'email',
                placeholder: 'your@email.com',
              },
              phone: {
                label: 'Phone Number',
                type: 'tel',
                placeholder: '+1 (555) 123-4567',
              },
              location: {
                label: 'Location',
                type: 'text',
                placeholder: 'City, Country',
              },
              website: {
                label: 'Website',
                type: 'url',
                placeholder: 'https://your-website.com',
              },
            }).map(([key, { label, type, placeholder }]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  {label}
                </label>
                <input
                  type={type}
                  value={contactInfo[key] || ''}
                  onChange={(e) =>
                    setContactInfo((prev) => ({
                      ...prev,
                      [key]: e.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  className="w-full px-4 py-2 rounded-lg border-2 bg-gray-100 text-black focus:border-slate-900"
                />
              </div>
            ))}
            <button
              onClick={onSaveClick}
              className="w-full px-4 py-2 mt-2 rounded-lg bg-slate-900 hover:bg-slate-700 text-white font-medium"
            >
              Save Contact Information
            </button>
          </div>
        </div>

        <AlertDialog.Root
          open={showConfirmDialog}
          onOpenChange={setShowConfirmDialog}
        >
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
            <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-[500px] bg-white rounded-2xl p-6 shadow-xl">
              <AlertDialog.Title className="text-xl font-semibold text-gray-900 mb-2">
                Confirm Public Information Update
              </AlertDialog.Title>
              <AlertDialog.Description className="text-gray-600 mb-6">
                <div className="space-y-4">
                  <p>
                    This information will be displayed publicly on your profile
                    page as contact buttons. Anyone visiting your profile will
                    be able to:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    {contactInfo.email && (
                      <li>
                        Click to email you directly at {contactInfo.email}
                      </li>
                    )}
                    {contactInfo.phone && (
                      <li>
                        Click to call your phone number {contactInfo.phone}
                      </li>
                    )}
                    {contactInfo.website && (
                      <li>Visit your website at {contactInfo.website}</li>
                    )}
                    {contactInfo.location && (
                      <li>See your location: {contactInfo.location}</li>
                    )}
                  </ul>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
                    <p className="text-amber-800 text-sm">
                      <strong>Note:</strong> To change your account email or
                      other private account information, please contact support
                      instead.
                    </p>
                  </div>
                </div>
              </AlertDialog.Description>
              <div className="flex justify-end gap-3">
                <AlertDialog.Cancel asChild>
                  <button className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={() => {
                      handleUpdateContactInfo();
                      setShowConfirmDialog(false);
                      setPreviousInfo(contactInfo);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Yes, Make Public
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </div>
    );
  }
);

ContactSection.displayName = 'ContactSection';

const DangerZone = React.memo(
  ({ handleDeleteAccount, isLoading, setIsDeleteDialogOpen }) => {
    return (
      <div className="max-w-[690px] mx-auto my-10" id="danger">
        <h3 className="text-xl font-semibold text-red-500 mb-4">Danger Zone</h3>
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-6 w-full">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-red-700">Delete Account</h4>
              <p className="text-sm text-red-600">
                Once you delete your account, there is no going back. Please be
                certain.
              </p>
            </div>
            <button
              onClick={() => setIsDeleteDialogOpen(true)}
              className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Deleting...' : 'Delete Account'}
            </button>
          </div>
        </div>
      </div>
    );
  }
);

DangerZone.displayName = 'DangerZone';

const Settings = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const { success, session_id } = router.query;
  const { isMobile } = useMediaQuery();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isHandleModalOpen, setIsHandleModalOpen] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isDowngradeModalOpen, setIsDowngradeModalOpen] = useState(false);
  const [hasProcessedPayment, setHasProcessedPayment] = useState(false);
  const [domain, setDomain] = useState('');
  const [contactInfo, setContactInfo] = useState({
    email: '',
    phone: '',
    location: '',
    website: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    handle: '',
    image: '',
    pronouns: [],
    customPronouns: '',
  });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDataExportModalOpen, setIsDataExportModalOpen] = useState(false);

  // Define mutations first
  const editMutation = useMutation({
    mutationFn: async (data) => {
      const response = await axios.patch('/api/edit', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['currentUser']);
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.error || 'Failed to update profile');
    },
  });

  const imageUpdateMutation = useMutation(
    async (newImage) => {
      try {
        console.log('Attempting to update image...');
        const response = await axios.patch(
          '/api/edit',
          {
            image: newImage || '', // Ensure we send an empty string if no image
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
            withCredentials: true,
          }
        );
        console.log('Image update response:', response.data);
        return response.data;
      } catch (error) {
        console.error('Detailed error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          error: error.message,
        });

        if (error.response?.status === 401) {
          toast.error('Please sign in to update your profile picture');
          signOut({ callbackUrl: '/auth/signin' });
        } else if (error.response?.status === 500) {
          toast.error(
            error.response?.data?.error ||
              'Server error while updating profile picture'
          );
        } else {
          toast.error(
            error.response?.data?.error || 'Failed to update profile picture'
          );
        }
        throw error;
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        queryClient.invalidateQueries(['currentUser']);
        toast.success('Profile picture updated');
        signalIframe();
      },
      onError: (error) => {
        console.error('Error in mutation:', error);
      },
    }
  );

  const deleteMutation = useMutation(
    async () => {
      await axios.delete('/api/edit');
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        router.push('/register');
      },
    }
  );

  // Initialize form data when user data is loaded
  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        bio: currentUser.bio || '',
        handle: currentUser.handle || '',
        image: currentUser.image || '',
        pronouns: currentUser.pronouns || [],
        customPronouns: currentUser.customPronouns || '',
      });
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const response = await axios.get('/api/contact-info');
        if (response.data) {
          setContactInfo(response.data);
        }
      } catch (error) {
        console.error('Error fetching contact info:', error);
      }
    };
    if (currentUser) {
      fetchContactInfo();
    }
  }, [currentUser]);

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  // Handle payment verification only once
  useEffect(() => {
    if (success && session_id && !hasProcessedPayment && currentUser?.id) {
      setHasProcessedPayment(true);
      axios
        .post('/api/verify-payment', { sessionId: session_id })
        .then(async () => {
          await editMutation.mutateAsync({
            isPro: true,
            hasPurchasedPro: true,
          });
          toast.success('PRO status activated! 🎉');
          router.replace('/admin/settings', undefined, { shallow: true });
        })
        .catch((error) => {
          console.error('Error verifying payment:', error);
          toast.error('Failed to verify payment. Please contact support.');
        });
    }
  }, [
    success,
    session_id,
    hasProcessedPayment,
    editMutation,
    router,
    currentUser?.id,
  ]);

  const handleInputChange = useCallback(
    (field) => (e) => {
      const value = field === 'handle' ? e.target.value.trim() : e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleProfileUpdate = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      if (!currentUser?.id) {
        toast.error('No user found');
        return;
      }

      setIsLoading(true);

      try {
        const response = await editMutation.mutateAsync({
          name: formData.name,
          bio: formData.bio,
          pronouns: formData.pronouns,
          customPronouns: formData.customPronouns,
        });
      } catch (error) {
        console.error('Error updating profile:', error);
        toast.error('Failed to update profile');
      } finally {
        setIsLoading(false);
      }
    },
    [formData, currentUser, editMutation]
  );

  const handleImageUpdate = useCallback(
    async (newImage) => {
      try {
        if (!newImage && newImage !== '') {
          toast.error('Invalid image data');
          return;
        }

        console.log('Starting image update...');
        await imageUpdateMutation.mutateAsync(newImage);
        setFormData((prev) => ({ ...prev, image: newImage }));
      } catch (error) {
        console.error('Error in handleImageUpdate:', error);
      }
    },
    [imageUpdateMutation]
  );

  const handleDeletePfp = useCallback(async () => {
    try {
      await imageUpdateMutation.mutateAsync('');
      setFormData((prev) => ({ ...prev, image: '' }));
      toast.success('Profile picture removed');
    } catch (error) {
      console.error('Error removing profile picture:', error);
      toast.error('Failed to remove profile picture');
    }
  }, [imageUpdateMutation]);

  const handleDeleteUser = useCallback(async () => {
    await toast.promise(deleteMutation.mutateAsync(), {
      loading: 'Deleting your account',
      success: 'So long partner 🫡',
      error: 'An error occurred',
    });
    await signOut();
  }, [deleteMutation]);

  const handleUpdateContactInfo = useCallback(async () => {
    try {
      await axios.patch('/api/contact-info', contactInfo);
      toast.success('Contact information updated successfully');
    } catch (error) {
      toast.error('Failed to update contact information');
    }
  }, [contactInfo]);

  const handleConfirmHandleChange = useCallback(
    async (newHandle) => {
      setIsLoading(true);

      try {
        const response = await axios.patch('/api/edit', {
          handle: newHandle,
        });

        if (response.status === 200) {
          queryClient.invalidateQueries('users');
          toast.success('Handle updated successfully');
          setIsHandleModalOpen(false);
        }
      } catch (error) {
        if (error.response?.data) {
          const errorType = error.response.data.type;
          const errorMessage = error.response.data.error;

          const errorMessages = {
            restricted: 'This handle is reserved for system use',
            trademark: 'This handle is a registered trademark',
            premium: 'This handle is reserved for verified figures',
            taken: 'This handle is already taken',
          };

          toast.error(
            errorMessages[errorType] ||
              errorMessage ||
              'Failed to update handle'
          );
        } else {
          toast.error('Failed to update handle');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [queryClient]
  );

  const handleDowngradeConfirm = async () => {
    if (!currentUser?.id) {
      toast.error('No user found');
      return;
    }

    try {
      setIsLoading(true);
      await editMutation.mutateAsync({
        isPro: false,
        hasPurchasedPro: false,
      });
      toast.success('Successfully downgraded to free plan');
      setIsDowngradeModalOpen(false);
      router.push('/admin');
    } catch (error) {
      toast.error('Failed to downgrade plan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDataExport = async () => {
    try {
      const response = await fetch('/api/data-export');
      if (!response.ok) {
        throw new Error('Failed to export data');
      }

      // Get the filename from the Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : 'data-export.json';

      // Convert response to blob
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Data exported successfully');
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Failed to export data');
    }
  };

  return (
    <>
      <Head>
        <title>{domain} | Settings</title>
      </Head>
      <Layout>
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
            {/* Profile Section */}
            <ProfileSection
              formData={formData}
              handleInputChange={handleInputChange}
              handleProfileUpdate={handleProfileUpdate}
              handleDeletePfp={handleDeletePfp}
              isLoading={isLoading}
              setIsUploadModalOpen={setIsUploadModalOpen}
              currentUser={currentUser}
              setIsHandleModalOpen={setIsHandleModalOpen}
            />

            {/* Upload Modal */}
            <UploadModal
              isOpen={isUploadModalOpen}
              setIsOpen={setIsUploadModalOpen}
              onChange={handleImageUpdate}
              value={formData.image || ''}
              submit={async () => {
                const response = await imageUpdateMutation.mutateAsync(
                  formData.image
                );
                return response;
              }}
            />

            {/* Contact Information */}
            <ContactSection
              contactInfo={contactInfo}
              setContactInfo={setContactInfo}
              handleUpdateContactInfo={handleUpdateContactInfo}
            />

            {/* PRO Plan Management */}
            {currentUser?.hasPurchasedPro && (
              <div className="max-w-[690px] mx-auto my-10">
                <h3 className="text-xl font-semibold text-amber-600 mb-4">
                  Plan Management
                </h3>
                <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-6 w-full">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Crown className="w-5 h-5 text-amber-600" />
                        <h4 className="font-medium text-amber-700">
                          PRO Plan Active
                        </h4>
                      </div>
                      <p className="text-sm text-amber-600 mb-2">
                        You have access to all PRO features. Downgrade anytime.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsDowngradeModalOpen(true)}
                      className="px-4 py-2 h-fit rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors"
                    >
                      Downgrade
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Data Export */}
            <div className="max-w-[690px] mx-auto my-10">
              <h3 className="text-xl font-semibold text-emerald-600 mb-4">
                Data Export
              </h3>
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-6 w-full">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <Download className="w-5 h-5 text-emerald-600" />
                      <h4 className="font-medium text-emerald-700">
                        Export Your Data
                      </h4>
                    </div>
                    <p className="text-sm text-emerald-600 mb-2">
                      Request a data export to be sent to your email address.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsDataExportModalOpen(true)}
                    className="px-4 py-2 h-fit rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    Request Export
                  </button>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <DangerZone
              handleDeleteAccount={handleDeleteUser}
              isLoading={isLoading}
              setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            />

            {isMobile ? (
              <div className="h-[100px] mb-24" />
            ) : (
              <div className="h-[40px] mb-12" />
            )}
          </div>
        </div>

        {/* Modals */}
        <HandleChangeModal
          isOpen={isHandleModalOpen}
          onClose={() => setIsHandleModalOpen(false)}
          onConfirm={handleConfirmHandleChange}
          currentHandle={currentUser?.handle}
        />

        <ProSubscriptionModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
        />

        <ProDowngradeModal
          isOpen={isDowngradeModalOpen}
          onClose={() => setIsDowngradeModalOpen(false)}
          onConfirm={handleDowngradeConfirm}
        />

        <DataExportModal
          isOpen={isDataExportModalOpen}
          onClose={() => setIsDataExportModalOpen(false)}
        />

        {/* Delete Account Confirmation Dialog */}
        <AlertDialog.Root
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50" />
            <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-6 w-[90vw] max-w-[500px] focus:outline-none">
              <AlertDialog.Title className="text-xl font-semibold text-red-900">
                Delete Account
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-3 text-gray-700">
                Are you sure you want to delete your account? This action cannot
                be undone and all your data will be permanently deleted.
              </AlertDialog.Description>
              <div className="mt-6 flex gap-4 justify-end">
                <AlertDialog.Cancel asChild>
                  <button className="px-4 py-2 text-gray-700 hover:text-gray-900">
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={handleDeleteUser}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Yes, delete my account
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </Layout>
    </>
  );
};

export default Settings;
