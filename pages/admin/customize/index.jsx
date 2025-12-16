import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ButtonSelector from '@/components/core/custom-buttons/buttons-selector';
import ThemesPicker from '@/components/core/custom-page-themes/themes-picker';
import FontsPicker from '@/components/core/custom-fonts/fonts-picker';
import Head from 'next/head';
import * as Switch from '@radix-ui/react-switch';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import useEditableLinks from '@/hooks/useEditableLinks';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe, isAdultContentUrl } from '@/utils/helpers';
import ProDowngradeModal from '@/components/shared/modals/pro-downgrade-modal';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import UploadModal from '@/components/shared/modals/upload-modal';
import {
  STAFF_HANDLES,
  PARTNER_HANDLES,
  EARLY_SUPPORTER_HANDLES,
  VERIFIED_HANDLES,
} from '@/utils/constants';
import useLinks from '@/hooks/useLinks';
import Image from 'next/image';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Building01Icon,
  ViewOffIcon,
  CheckmarkBadge01Icon,
  CrownIcon,
  SecurityCheckIcon,
  Agreement01Icon,
  HeartCheckIcon,
  LockIcon,
  SparklesIcon,
  InformationCircleIcon,
} from '@hugeicons/core-free-icons';

const Toggle = ({ checked, onChange, disabled }) => (
  <Switch.Root
    checked={checked}
    onCheckedChange={onChange}
    disabled={disabled}
    className="w-9 h-5 bg-gray-200 rounded-full relative data-[state=checked]:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    <Switch.Thumb className="block w-4 h-4 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[18px] shadow-sm" />
  </Switch.Root>
);

const Section = ({ title, children }) => (
  <div className="mb-8">
    <h2 className="text-sm font-medium text-gray-900 mb-3">{title}</h2>
    {children}
  </div>
);

const Card = ({ children }) => (
  <div className="border border-gray-200 rounded-lg bg-white p-4">
    {children}
  </div>
);

const SettingRow = ({ title, description, action, children }) => (
  <div className="flex items-start justify-between gap-4">
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{title}</p>
      <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      {children}
    </div>
    {action}
  </div>
);





export default function Customize() {
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, isEditingOwnPage, targetUserId } = useEditableUser();
  const { data: userLinks, effectiveUserId } = useEditableLinks();
  // Use editableUser for display, fall back to currentUser
  const displayUser = editableUser || currentUser;
  const [isCompany, setIsCompany] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [isAdultContent, setIsAdultContent] = useState(false);
  const [isStaffVisible, setIsStaffVisible] = useState(false);
  const [isPartnerVisible, setIsPartnerVisible] = useState(false);
  const [isEarlySupporterVisible, setIsEarlySupporterVisible] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isProDowngradeModalOpen, setIsProDowngradeModalOpen] = useState(false);
  const [isProUpgradeModalOpen, setIsProUpgradeModalOpen] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState('');
  const [backgroundImageError, setBackgroundImageError] = useState('');
  const [isBackgroundUploadModalOpen, setIsBackgroundUploadModalOpen] = useState(false);
  const [musicUrl, setMusicUrl] = useState('');
  const [musicUrlError, setMusicUrlError] = useState('');
  const [profilePictureShape, setProfilePictureShape] = useState('circle');
  const [hideBranding, setHideBranding] = useState(false);
  const queryClient = useQueryClient();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (displayUser) {
      setIsCompany(displayUser.isCompany || false);
      setCompanyName(displayUser.companyName || '');
      setIsAdultContent(displayUser.isAdultContent || false);
      setIsStaffVisible(displayUser.isStaff || false);
      setIsPartnerVisible(displayUser.isPartner || false);
      setIsEarlySupporterVisible(displayUser.isEarlySupporter || false);
      setIsVerified(displayUser.isVerified || false);
      setBackgroundImage(displayUser.backgroundImage || '');
      setMusicUrl(displayUser.musicUrl || '');
      setProfilePictureShape(displayUser.profilePictureShape || 'circle');
      setHideBranding(displayUser.hideBranding || false);
    }
  }, [displayUser]);

  const editMutation = useMutation(
    async (data) => axios.patch('/api/edit', { ...data, targetUserId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['targetUser', targetUserId]);
        toast.success('Saved');
        signalIframe();
      },
      onError: (error) => toast.error(error.response?.data?.error || 'Failed to save'),
    }
  );

  const handleCompanyToggle = async (checked) => {
    setIsCompany(checked);
    try {
      await editMutation.mutateAsync({
        isCompany: checked,
        companyName: checked ? companyName : null,
      });
      if (!checked) setCompanyName('');
    } catch {
      setIsCompany(!checked);
    }
  };

  const handleAdultContentToggle = async (checked) => {
    if (!checked && userLinks?.some((link) => isAdultContentUrl(link.url))) {
      toast.error('Remove adult links first');
      return;
    }
    setIsAdultContent(checked);
    try {
      await editMutation.mutateAsync({ isAdultContent: checked });
    } catch {
      setIsAdultContent(!checked);
    }
  };

  const handleVerifiedToggle = async (checked) => {
    if (checked && !VERIFIED_HANDLES.includes(displayUser?.handle)) {
      toast.error('Not eligible');
      return;
    }
    setIsVerified(checked);
    try {
      await editMutation.mutateAsync({ isVerified: checked });
    } catch {
      setIsVerified(!checked);
    }
  };

  const handleProToggle = async (checked) => {
    if (!displayUser?.hasPurchasedPro && checked) {
      setIsProUpgradeModalOpen(true);
      return;
    }
    queryClient.setQueryData(['users', 'current'], (old) => ({
      ...old,
      isPro: checked,
    }));
    try {
      await editMutation.mutateAsync({ isPro: checked });
    } catch {
      queryClient.setQueryData(['users', 'current'], (old) => ({
        ...old,
        isPro: !checked,
      }));
    }
  };

  const handleStaffToggle = async (checked) => {
    setIsStaffVisible(checked);
    try {
      await editMutation.mutateAsync({ isStaff: checked });
    } catch {
      setIsStaffVisible(!checked);
    }
  };

  const handlePartnerToggle = async (checked) => {
    setIsPartnerVisible(checked);
    try {
      await editMutation.mutateAsync({ isPartner: checked });
    } catch {
      setIsPartnerVisible(!checked);
    }
  };

  const handleEarlySupporterToggle = async (checked) => {
    setIsEarlySupporterVisible(checked);
    try {
      await editMutation.mutateAsync({ isEarlySupporter: checked });
    } catch {
      setIsEarlySupporterVisible(!checked);
    }
  };

  const handleHideBrandingToggle = async (checked) => {
    if (!displayUser?.hasPurchasedPro) {
      setIsProUpgradeModalOpen(true);
      return;
    }
    setHideBranding(checked);
    try {
      await editMutation.mutateAsync({ hideBranding: checked });
    } catch {
      setHideBranding(!checked);
    }
  };

  const handleBackgroundImageSubmit = async () => {
    setBackgroundImageError('');
    // Allow R2 URLs (cdn.townhall.gg), Imgur, or any HTTPS URL
    if (
      backgroundImage &&
      !backgroundImage.match(/^https?:\/\/.+/)
    ) {
      setBackgroundImageError('Invalid URL');
      return;
    }
    try {
      await axios.patch('/api/customize', {
        backgroundImage: backgroundImage || null,
        targetUserId,
      });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Saved');
      signalIframe();
    } catch {
      toast.error('Failed');
    }
  };

  const handleMusicUrlSubmit = async () => {
    setMusicUrlError('');
    let processed = musicUrl;
    if (musicUrl) {
      const match = musicUrl.match(
        /^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})$/
      );
      if (!match) {
        setMusicUrlError('Invalid YouTube URL');
        return;
      }
      processed = `https://www.youtube.com/watch?v=${match[1]}`;
    }
    try {
      await axios.patch('/api/customize', { musicUrl: processed || null, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Saved');
      signalIframe();
    } catch {
      toast.error('Failed');
    }
  };

  const handleShapeChange = async (shape) => {
    setProfilePictureShape(shape);
    try {
      await axios.patch('/api/customize', { profilePictureShape: shape, targetUserId });
      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries(['currentUser']);
      queryClient.invalidateQueries(['targetUser', targetUserId]);
      toast.success('Saved');
      signalIframe();
    } catch {
      setProfilePictureShape(displayUser?.profilePictureShape || 'circle');
    }
  };

  return (
    <>
      <Head>
        <title>Appearance – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-gray-900">Appearance</h1>
            <p className="text-sm text-gray-500">Customize your profile.</p>
          </div>

          <Section title="Theme">
            <ThemesPicker />
          </Section>

          <Section title="Buttons">
            <ButtonSelector />
          </Section>

          <Section title="Font">
            <FontsPicker />
          </Section>

          <Section title="Profile Picture">
            <Card>
              <p className="text-sm text-gray-600 mb-3">Shape</p>
              <div className="flex gap-2">
                {['circle', 'square'].map((shape) => (
                  <button
                    key={shape}
                    onClick={() => handleShapeChange(shape)}
                    className={`px-3 py-1.5 text-sm rounded-md border ${
                      profilePictureShape === shape
                        ? 'border-gray-900 bg-gray-50 text-gray-900 font-medium'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {shape.charAt(0).toUpperCase() + shape.slice(1)}
                  </button>
                ))}
              </div>
            </Card>
          </Section>

          <Section title="Background">
            <div className="space-y-3">
              <Card>
                <SettingRow title="Music" description="YouTube video URL">
                  <div className="mt-2">
                    <input
                      type="text"
                      value={musicUrl}
                      onChange={(e) => setMusicUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
                    {musicUrlError && (
                      <p className="text-xs text-red-600 mt-1">
                        {musicUrlError}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={handleMusicUrlSubmit}
                        className="h-8 px-3 bg-gray-900 text-white text-xs rounded-md hover:bg-gray-800"
                      >
                        Save
                      </button>
                      {musicUrl && (
                        <button
                          onClick={() => {
                            setMusicUrl('');
                            handleMusicUrlSubmit();
                          }}
                          className="h-8 px-3 text-xs text-gray-600 hover:text-gray-900"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </SettingRow>
              </Card>

              <Card>
                <SettingRow title="Image" description="Upload or paste image URL">
                  <div className="mt-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={backgroundImage}
                        onChange={(e) => setBackgroundImage(e.target.value)}
                        placeholder="https://..."
                        className="flex-1 h-9 px-3 text-sm border border-gray-200 rounded-md"
                      />
                      <button
                        onClick={() => setIsBackgroundUploadModalOpen(true)}
                        className="h-9 px-3 bg-gray-100 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-200 border border-gray-200"
                      >
                        Upload
                      </button>
                    </div>
                    {backgroundImageError && (
                      <p className="text-xs text-red-600 mt-1">
                        {backgroundImageError}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={handleBackgroundImageSubmit}
                        className="h-8 px-3 bg-gray-900 text-white text-xs rounded-md hover:bg-gray-800"
                      >
                        Save
                      </button>
                      {backgroundImage && (
                        <button
                          onClick={async () => {
                            setBackgroundImage('');
                            try {
                              await axios.patch('/api/customize', {
                                backgroundImage: null,
                                targetUserId,
                              });
                              queryClient.invalidateQueries('users');
                              queryClient.invalidateQueries(['currentUser']);
                              queryClient.invalidateQueries(['targetUser', targetUserId]);
                              toast.success('Removed');
                              signalIframe();
                            } catch {
                              toast.error('Failed to remove');
                            }
                          }}
                          className="h-8 px-3 text-xs text-gray-600 hover:text-gray-900"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {backgroundImage && (
                      <div className="mt-2 rounded-md overflow-hidden border border-gray-200">
                        <Image
                          src={backgroundImage}
                          alt="Preview"
                          width={400}
                          height={150}
                          className="w-full h-24 object-cover"
                        />
                      </div>
                    )}
                  </div>
                </SettingRow>
              </Card>
            </div>
          </Section>

          <Section title="Profile Type">
            <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
              {/* Business Profile */}
              <div className={`p-4 transition-colors ${isCompany ? 'bg-indigo-50/50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isCompany ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                    <HugeiconsIcon icon={Building01Icon} size={20} strokeWidth={1.5} className={`transition-colors ${isCompany ? 'text-indigo-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">Business Profile</h3>
                          {isCompany && (
                            <span className="px-1.5 py-0.5 text-[10px] font-medium bg-indigo-100 text-indigo-600 rounded">
                              ON
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Mark as a business or organization account
                        </p>
                      </div>
                      <Toggle checked={isCompany} onChange={handleCompanyToggle} />
                    </div>
                    {isCompany && (
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        onBlur={() => editMutation.mutate({ isCompany, companyName })}
                        placeholder="Enter company name"
                        className="mt-3 w-full h-9 px-3 text-sm border border-indigo-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* Age Restricted */}
              <div className={`p-4 transition-colors ${isAdultContent ? 'bg-rose-50/50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isAdultContent ? 'bg-rose-100' : 'bg-gray-100'}`}>
                    <HugeiconsIcon icon={ViewOffIcon} size={20} strokeWidth={1.5} className={`transition-colors ${isAdultContent ? 'text-rose-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">Age Restricted</h3>
                          {isAdultContent && (
                            <span className="px-1.5 py-0.5 text-[10px] font-medium bg-rose-100 text-rose-600 rounded">
                              18+
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Display content warning before viewing profile
                        </p>
                      </div>
                      <Toggle checked={isAdultContent} onChange={handleAdultContentToggle} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          <Section title="Badges">
            <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
              {/* Verified Badge */}
              <div className={`p-4 transition-colors ${isVerified ? 'bg-blue-50/50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isVerified ? 'bg-blue-100' : 'bg-gray-100'}`}>
                    <HugeiconsIcon icon={CheckmarkBadge01Icon} size={20} strokeWidth={1.5} className={`transition-colors ${isVerified ? 'text-blue-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">Verified</h3>
                          {isVerified && (
                            <span className="px-1.5 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-600 rounded flex items-center gap-0.5">
                              <HugeiconsIcon icon={CheckmarkBadge01Icon} size={12} strokeWidth={1.5} /> Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {VERIFIED_HANDLES.includes(displayUser?.handle)
                            ? 'Display blue verification checkmark'
                            : 'Not currently eligible for verification'}
                        </p>
                      </div>
                      {VERIFIED_HANDLES.includes(displayUser?.handle) ? (
                        <Toggle checked={isVerified} onChange={handleVerifiedToggle} />
                      ) : (
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded text-[10px] text-gray-500">
                          <HugeiconsIcon icon={LockIcon} size={12} strokeWidth={1.5} /> Locked
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* PRO Badge */}
              <div className={`p-4 transition-colors ${displayUser?.isPro ? 'bg-amber-50/50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${displayUser?.isPro ? 'bg-gradient-to-br from-amber-400 to-orange-500' : 'bg-gray-100'}`}>
                    <HugeiconsIcon icon={CrownIcon} size={20} strokeWidth={1.5} className={`transition-colors ${displayUser?.isPro ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">PRO</h3>
                          {displayUser?.isPro && (
                            <span className="px-1.5 py-0.5 text-[10px] font-medium bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded flex items-center gap-0.5">
                              <HugeiconsIcon icon={SparklesIcon} size={12} strokeWidth={1.5} /> Premium
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {displayUser?.hasPurchasedPro
                            ? 'Display golden PRO badge on your profile'
                            : 'Upgrade to unlock PRO badge and features'}
                        </p>
                      </div>
                      {displayUser?.hasPurchasedPro ? (
                        <Toggle checked={displayUser?.isPro} onChange={handleProToggle} />
                      ) : (
                        <button
                          onClick={() => setIsProUpgradeModalOpen(true)}
                          className="px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors"
                        >
                          Upgrade
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Staff Badge - Only shown if eligible */}
              {STAFF_HANDLES.includes(displayUser?.handle) && (
                <>
                  <div className="border-t border-gray-100" />
                  <div className={`p-4 transition-colors ${isStaffVisible ? 'bg-purple-50/50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isStaffVisible ? 'bg-purple-100' : 'bg-gray-100'}`}>
                        <HugeiconsIcon icon={SecurityCheckIcon} size={20} strokeWidth={1.5} className={`transition-colors ${isStaffVisible ? 'text-purple-600' : 'text-gray-400'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-medium text-gray-900">Staff</h3>
                              {isStaffVisible && (
                                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-purple-100 text-purple-600 rounded">
                                  Team
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Display official team member badge
                            </p>
                          </div>
                          <Toggle checked={isStaffVisible} onChange={handleStaffToggle} />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Partner Badge - Only shown if eligible */}
              {PARTNER_HANDLES.includes(displayUser?.handle) && (
                <>
                  <div className="border-t border-gray-100" />
                  <div className={`p-4 transition-colors ${isPartnerVisible ? 'bg-emerald-50/50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isPartnerVisible ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                        <HugeiconsIcon icon={Agreement01Icon} size={20} strokeWidth={1.5} className={`transition-colors ${isPartnerVisible ? 'text-emerald-600' : 'text-gray-400'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-medium text-gray-900">Partner</h3>
                              {isPartnerVisible && (
                                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-600 rounded">
                                  Official
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Display official partner status badge
                            </p>
                          </div>
                          <Toggle checked={isPartnerVisible} onChange={handlePartnerToggle} />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Early Supporter Badge - Only shown if eligible */}
              {EARLY_SUPPORTER_HANDLES.includes(displayUser?.handle) && (
                <>
                  <div className="border-t border-gray-100" />
                  <div className={`p-4 transition-colors ${isEarlySupporterVisible ? 'bg-pink-50/50' : ''}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isEarlySupporterVisible ? 'bg-pink-100' : 'bg-gray-100'}`}>
                        <HugeiconsIcon icon={HeartCheckIcon} size={20} strokeWidth={1.5} className={`transition-colors ${isEarlySupporterVisible ? 'text-pink-600' : 'text-gray-400'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-medium text-gray-900">Early Supporter</h3>
                              {isEarlySupporterVisible && (
                                <span className="px-1.5 py-0.5 text-[10px] font-medium bg-pink-100 text-pink-600 rounded">
                                  Founding
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Display founding member recognition badge
                            </p>
                          </div>
                          <Toggle checked={isEarlySupporterVisible} onChange={handleEarlySupporterToggle} />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Badge Preview */}
            {(isVerified || displayUser?.isPro || isStaffVisible || isPartnerVisible || isEarlySupporterVisible) && (
              <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-[10px] uppercase tracking-wide text-gray-400 font-medium mb-2">Preview</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-[11px] font-medium rounded-full">
                      <HugeiconsIcon icon={CheckmarkBadge01Icon} size={12} strokeWidth={1.5} /> Verified
                    </span>
                  )}
                  {displayUser?.isPro && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[11px] font-medium rounded-full">
                      <HugeiconsIcon icon={CrownIcon} size={12} strokeWidth={1.5} /> PRO
                    </span>
                  )}
                  {isStaffVisible && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-[11px] font-medium rounded-full">
                      <HugeiconsIcon icon={SecurityCheckIcon} size={12} strokeWidth={1.5} /> Staff
                    </span>
                  )}
                  {isPartnerVisible && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[11px] font-medium rounded-full">
                      <HugeiconsIcon icon={Agreement01Icon} size={12} strokeWidth={1.5} /> Partner
                    </span>
                  )}
                  {isEarlySupporterVisible && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-pink-100 text-pink-700 text-[11px] font-medium rounded-full">
                      <HugeiconsIcon icon={HeartCheckIcon} size={12} strokeWidth={1.5} /> Early Supporter
                    </span>
                  )}
                </div>
              </div>
            )}
          </Section>

          <Section title="PRO Features">
            <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
              {/* Hide Branding */}
              <div className={`p-4 transition-colors ${hideBranding ? 'bg-amber-50/50' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${hideBranding ? 'bg-amber-100' : 'bg-gray-100'}`}>
                    <HugeiconsIcon icon={ViewOffIcon} size={20} strokeWidth={1.5} className={`transition-colors ${hideBranding ? 'text-amber-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">Hide Branding</h3>
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded flex items-center gap-0.5">
                            <HugeiconsIcon icon={CrownIcon} size={10} strokeWidth={1.5} /> PRO
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Remove &quot;Create your own link page&quot; banner from your profile
                        </p>
                      </div>
                      {displayUser?.hasPurchasedPro ? (
                        <Toggle checked={hideBranding} onChange={handleHideBrandingToggle} />
                      ) : (
                        <button
                          onClick={() => setIsProUpgradeModalOpen(true)}
                          className="px-3 py-1.5 text-xs font-medium bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-lg hover:opacity-90 transition-opacity"
                        >
                          Upgrade
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          <div className="h-20" />
        </div>
      </Layout>

      <ProDowngradeModal
        isOpen={isProDowngradeModalOpen}
        onClose={() => setIsProDowngradeModalOpen(false)}
      />
      <ProSubscriptionModal
        isOpen={isProUpgradeModalOpen}
        onClose={() => setIsProUpgradeModalOpen(false)}
      />
      <UploadModal
        isOpen={isBackgroundUploadModalOpen}
        setIsOpen={setIsBackgroundUploadModalOpen}
        onChange={(url) => {
          setBackgroundImage(url);
          // Refresh data after R2 upload
          queryClient.invalidateQueries('users');
          queryClient.invalidateQueries(['currentUser']);
          queryClient.invalidateQueries(['targetUser', targetUserId]);
          signalIframe();
        }}
        value={backgroundImage || ''}
        uploadType="background"
        targetUserId={targetUserId}
      />
    </>
  );
}
