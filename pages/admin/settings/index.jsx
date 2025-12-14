/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState, useCallback } from 'react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import UploadModal from '@/components/shared/modals/upload-modal';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/layout/Layout';
import { UserAvatarSetting } from '@/components/utils/avatar';
import { signalIframe } from '@/utils/helpers';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import useMediaQuery from '@/hooks/use-media-query';
import { signOut } from 'next-auth/react';
import Head from 'next/head';
import { AlertTriangle, Crown, Download, Camera, Trash2 } from 'lucide-react';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import HandleChangeModal from '@/components/shared/modals/handle-change-modal';
import ProDowngradeModal from '@/components/shared/modals/pro-downgrade-modal';
import DataExportModal from '@/components/shared/modals/data-export-modal';

const PRONOUNS = [
  { value: 'he/him', label: 'He/Him' },
  { value: 'she/her', label: 'She/Her' },
  { value: 'they/them', label: 'They/Them' },
  { value: 'he/they', label: 'He/They' },
  { value: 'she/they', label: 'She/They' },
  { value: 'any', label: 'Any pronouns' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const Section = ({ title, children, danger }) => (
  <div className="mb-6">
    <h2
      className={`text-sm font-medium mb-2 ${
        danger ? 'text-red-600' : 'text-gray-900'
      }`}
    >
      {title}
    </h2>
    {children}
  </div>
);

const Card = ({ children, danger }) => (
  <div
    className={`border rounded-lg p-4 ${
      danger ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
    }`}
  >
    {children}
  </div>
);

const Settings = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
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
    pronouns: '',
  });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDataExportModalOpen, setIsDataExportModalOpen] = useState(false);

  const editMutation = useMutation({
    mutationFn: async (data) => axios.patch('/api/edit', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['currentUser']);
      toast.success('Saved');
      signalIframe();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed');
    },
  });

  const imageUpdateMutation = useMutation(
    async (newImage) => axios.patch('/api/edit', { image: newImage || '' }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        queryClient.invalidateQueries(['currentUser']);
        toast.success('Saved');
        signalIframe();
      },
    }
  );

  const deleteMutation = useMutation(async () => axios.delete('/api/edit'), {
    onSuccess: () => router.push('/register'),
  });

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        bio: currentUser.bio || '',
        handle: currentUser.handle || '',
        image: currentUser.image || '',
        pronouns: currentUser.pronouns || '',
      });
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const response = await axios.get('/api/contact-info');
        if (response.data) setContactInfo(response.data);
      } catch (error) {
        console.error('Error fetching contact info:', error);
      }
    };
    if (currentUser) fetchContactInfo();
  }, [currentUser]);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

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
          toast.success('PRO activated');
          router.replace('/admin/settings', undefined, { shallow: true });
        })
        .catch(() => toast.error('Failed to verify'));
    }
  }, [
    success,
    session_id,
    hasProcessedPayment,
    editMutation,
    router,
    currentUser?.id,
  ]);

  const handleInputChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleProfileUpdate = async (e) => {
    e?.preventDefault();
    if (!currentUser?.id) return toast.error('No user found');
    setIsLoading(true);
    try {
      await editMutation.mutateAsync({
        name: formData.name,
        bio: formData.bio,
        pronouns: formData.pronouns,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePfp = async () => {
    try {
      await imageUpdateMutation.mutateAsync('');
      setFormData((prev) => ({ ...prev, image: '' }));
    } catch {
      toast.error('Failed');
    }
  };

  const handleDeleteUser = async () => {
    await toast.promise(deleteMutation.mutateAsync(), {
      loading: 'Deleting...',
      success: 'Deleted',
      error: 'Failed',
    });
    await signOut();
  };

  const handleUpdateContactInfo = async () => {
    try {
      await axios.patch('/api/contact-info', contactInfo);
      toast.success('Saved');
    } catch {
      toast.error('Failed');
    }
  };

  const handleConfirmHandleChange = async (newHandle) => {
    setIsLoading(true);
    try {
      const response = await axios.patch('/api/edit', { handle: newHandle });
      if (response.status === 200) {
        queryClient.invalidateQueries('users');
        toast.success('Handle updated');
        setIsHandleModalOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDowngradeConfirm = async () => {
    if (!currentUser?.id) return toast.error('No user found');
    try {
      setIsLoading(true);
      await editMutation.mutateAsync({ isPro: false, hasPurchasedPro: false });
      toast.success('Downgraded');
      setIsDowngradeModalOpen(false);
      router.push('/admin');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Settings – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">Manage your account.</p>
          </div>

          {/* Profile */}
          <Section title="Profile">
            <Card>
              {/* Avatar */}
              <div className="flex items-center gap-4 pb-4 mb-4 border-b border-gray-100">
                <UserAvatarSetting size="md" />
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="h-8 px-3 bg-gray-900 text-white text-xs font-medium rounded-md hover:bg-gray-800 flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Change
                  </button>
                  <button
                    onClick={handleDeletePfp}
                    className="h-8 px-3 text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    placeholder="Your name"
                    className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Handle
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 h-9 px-3 bg-gray-50 border border-gray-200 rounded-md flex items-center text-sm text-gray-600">
                      @{currentUser?.handle}
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsHandleModalOpen(true)}
                      className="h-9 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Pronouns
                  </label>
                  {currentUser?.isCompany ? (
                    <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-md">
                      <p className="text-xs text-amber-700">
                        Not available for business profiles.{' '}
                        <Link href="/admin/customize" className="underline">
                          Disable
                        </Link>
                      </p>
                    </div>
                  ) : (
                    <select
                      value={formData.pronouns}
                      onChange={handleInputChange('pronouns')}
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    >
                      <option value="">Select</option>
                      {PRONOUNS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-gray-700">
                      Bio
                    </label>
                    <span
                      className={`text-xs ${
                        (formData.bio?.length || 0) > 180
                          ? 'text-amber-600'
                          : 'text-gray-400'
                      }`}
                    >
                      {formData.bio?.length || 0}/200
                    </span>
                  </div>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => {
                      if (e.target.value.length <= 200) {
                        handleInputChange('bio')(e);
                      }
                    }}
                    placeholder="Tell others about yourself..."
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save'}
                </button>
              </form>
            </Card>
          </Section>

          {/* Contact */}
          <Section title="Contact">
            <Card>
              <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-md mb-4">
                <p className="text-xs text-blue-700">
                  Displayed publicly on your profile.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'email',
                    label: 'Email',
                    type: 'email',
                    placeholder: 'you@example.com',
                  },
                  {
                    key: 'phone',
                    label: 'Phone',
                    type: 'tel',
                    placeholder: '+1 555 123 4567',
                  },
                  {
                    key: 'location',
                    label: 'Location',
                    type: 'text',
                    placeholder: 'City, Country',
                  },
                  {
                    key: 'website',
                    label: 'Website',
                    type: 'url',
                    placeholder: 'https://...',
                  },
                ].map(({ key, label, type, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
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
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
                  </div>
                ))}

                <button
                  onClick={handleUpdateContactInfo}
                  className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
                >
                  Save
                </button>
              </div>
            </Card>
          </Section>

          {/* Plan */}
          <Section title="Plan">
            {currentUser?.hasPurchasedPro ? (
              <Card>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-amber-100 rounded-md flex items-center justify-center">
                      <Crown className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">PRO</p>
                      <p className="text-xs text-gray-500">
                        All features unlocked
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDowngradeModalOpen(true)}
                    className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                  >
                    Downgrade
                  </button>
                </div>
              </Card>
            ) : (
              <div className="border border-gray-200 rounded-lg bg-gradient-to-br from-gray-50 to-white overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-900">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-400" />
                    <h3 className="font-semibold text-white">Upgrade to PRO</h3>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    Unlock all premium features
                  </p>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {[
                      'PRO badge',
                      'Premium themes',
                      'No branding',
                      'Priority support',
                    ].map((f) => (
                      <div
                        key={f}
                        className="flex items-center gap-1.5 text-xs text-gray-600"
                      >
                        <svg
                          className="w-3 h-3 text-green-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {f}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setIsProModalOpen(true)}
                    className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2"
                  >
                    Upgrade Now — $7.00
                    <svg
                      className="w-4 h-4"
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
                  <p className="text-[10px] text-gray-400 text-center mt-2">
                    One-time • Lifetime access
                  </p>
                </div>
              </div>
            )}
          </Section>

          {/* Data */}
          <Section title="Data">
            <Card>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gray-100 rounded-md flex items-center justify-center">
                    <Download className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Export</p>
                    <p className="text-xs text-gray-500">Download your data</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDataExportModalOpen(true)}
                  className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                >
                  Export
                </button>
              </div>
            </Card>
          </Section>

          {/* Danger */}
          <Section title="Danger Zone" danger>
            <Card danger>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-red-100 rounded-md flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-900">
                      Delete Account
                    </p>
                    <p className="text-xs text-red-600">Cannot be undone</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="h-8 px-3 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </Card>
          </Section>

          <div className="h-20" />
        </div>

        {/* Modals */}
        <UploadModal
          isOpen={isUploadModalOpen}
          setIsOpen={setIsUploadModalOpen}
          onChange={(img) => setFormData((prev) => ({ ...prev, image: img }))}
          value={formData.image || ''}
          submit={async () => imageUpdateMutation.mutateAsync(formData.image)}
        />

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

        {/* Delete Dialog */}
        <AlertDialog.Root
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
            <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-5 w-[90vw] max-w-sm z-50 shadow-lg">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">
                Delete Account
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-sm text-gray-600">
                This cannot be undone. All data will be permanently deleted.
              </AlertDialog.Description>
              <div className="mt-4 flex gap-2 justify-end">
                <AlertDialog.Cancel asChild>
                  <button className="h-8 px-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md">
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={handleDeleteUser}
                    className="h-8 px-3 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
                  >
                    Delete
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
