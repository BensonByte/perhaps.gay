import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import ButtonSelector from '@/components/core/custom-buttons/buttons-selector';
import ThemesPicker from '@/components/core/custom-page-themes/themes-picker';
import FontsPicker from '@/components/core/custom-fonts/fonts-picker';
import Head from 'next/head';
import * as Switch from '@radix-ui/react-switch';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe, isAdultContentUrl } from '@/utils/helpers';
import ProDowngradeModal from '@/components/shared/modals/pro-downgrade-modal';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import {
  STAFF_HANDLES,
  PARTNER_HANDLES,
  EARLY_SUPPORTER_HANDLES,
  VERIFIED_HANDLES,
} from '@/utils/constants';
import useLinks from '@/hooks/useLinks';
import Image from 'next/image';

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
  const { data: userLinks } = useLinks(currentUser?.id);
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
  const [musicUrl, setMusicUrl] = useState('');
  const [musicUrlError, setMusicUrlError] = useState('');
  const [profilePictureShape, setProfilePictureShape] = useState('circle');
  const queryClient = useQueryClient();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (currentUser) {
      setIsCompany(currentUser.isCompany || false);
      setCompanyName(currentUser.companyName || '');
      setIsAdultContent(currentUser.isAdultContent || false);
      setIsStaffVisible(currentUser.isStaff || false);
      setIsPartnerVisible(currentUser.isPartner || false);
      setIsEarlySupporterVisible(currentUser.isEarlySupporter || false);
      setIsVerified(currentUser.isVerified || false);
      setBackgroundImage(currentUser.backgroundImage || '');
      setMusicUrl(currentUser.musicUrl || '');
      setProfilePictureShape(currentUser.profilePictureShape || 'circle');
    }
  }, [currentUser]);

  const editMutation = useMutation(
    async (data) => axios.patch('/api/edit', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('Saved');
        signalIframe();
      },
      onError: () => toast.error('Failed to save'),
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
    if (checked && !VERIFIED_HANDLES.includes(currentUser?.handle)) {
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
    if (!currentUser?.hasPurchasedPro && checked) {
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

  const handleBackgroundImageSubmit = async () => {
    setBackgroundImageError('');
    if (
      backgroundImage &&
      !backgroundImage.match(
        /^https?:\/\/(?:i\.)?imgur\.com\/[a-zA-Z0-9]{7}\.[a-zA-Z]{3,4}$/
      )
    ) {
      setBackgroundImageError('Invalid Imgur URL');
      return;
    }
    try {
      await axios.patch('/api/customize', {
        backgroundImage: backgroundImage || null,
      });
      queryClient.invalidateQueries('users');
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
      await axios.patch('/api/customize', { musicUrl: processed || null });
      queryClient.invalidateQueries('users');
      toast.success('Saved');
      signalIframe();
    } catch {
      toast.error('Failed');
    }
  };

  const handleShapeChange = async (shape) => {
    setProfilePictureShape(shape);
    try {
      await axios.patch('/api/customize', { profilePictureShape: shape });
      queryClient.invalidateQueries('users');
      toast.success('Saved');
      signalIframe();
    } catch {
      setProfilePictureShape(currentUser?.profilePictureShape || 'circle');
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
                <SettingRow title="Image" description="Imgur direct link">
                  <div className="mt-2">
                    <input
                      type="text"
                      value={backgroundImage}
                      onChange={(e) => setBackgroundImage(e.target.value)}
                      placeholder="https://i.imgur.com/..."
                      className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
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
                          onClick={() => {
                            setBackgroundImage('');
                            handleBackgroundImageSubmit();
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
            <div className="space-y-3">
              <Card>
                <SettingRow
                  title="Business"
                  description="Mark as organization"
                  action={
                    <Toggle
                      checked={isCompany}
                      onChange={handleCompanyToggle}
                    />
                  }
                >
                  {isCompany && (
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      onBlur={() =>
                        editMutation.mutate({ isCompany, companyName })
                      }
                      placeholder="Company name"
                      className="mt-2 w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
                    />
                  )}
                </SettingRow>
              </Card>

              <Card>
                <SettingRow
                  title="Age Restricted"
                  description="Adult content warning"
                  action={
                    <Toggle
                      checked={isAdultContent}
                      onChange={handleAdultContentToggle}
                    />
                  }
                />
              </Card>
            </div>
          </Section>

          <Section title="Badges">
            <div className="space-y-3">
              <Card>
                <SettingRow
                  title="Verified"
                  description={
                    VERIFIED_HANDLES.includes(currentUser?.handle)
                      ? 'Show verified badge'
                      : 'Not eligible'
                  }
                  action={
                    <Toggle
                      checked={isVerified}
                      onChange={handleVerifiedToggle}
                      disabled={!VERIFIED_HANDLES.includes(currentUser?.handle)}
                    />
                  }
                />
              </Card>

              <Card>
                <SettingRow
                  title="PRO"
                  description={
                    currentUser?.hasPurchasedPro
                      ? 'Show PRO badge'
                      : 'Upgrade to unlock'
                  }
                  action={
                    <Toggle
                      checked={currentUser?.isPro}
                      onChange={handleProToggle}
                    />
                  }
                />
              </Card>

              {STAFF_HANDLES.includes(currentUser?.handle) && (
                <Card>
                  <SettingRow
                    title="Staff"
                    description="Show staff badge"
                    action={
                      <Toggle
                        checked={isStaffVisible}
                        onChange={handleStaffToggle}
                      />
                    }
                  />
                </Card>
              )}

              {PARTNER_HANDLES.includes(currentUser?.handle) && (
                <Card>
                  <SettingRow
                    title="Partner"
                    description="Show partner badge"
                    action={
                      <Toggle
                        checked={isPartnerVisible}
                        onChange={handlePartnerToggle}
                      />
                    }
                  />
                </Card>
              )}

              {EARLY_SUPPORTER_HANDLES.includes(currentUser?.handle) && (
                <Card>
                  <SettingRow
                    title="Early Supporter"
                    description="Show supporter badge"
                    action={
                      <Toggle
                        checked={isEarlySupporterVisible}
                        onChange={handleEarlySupporterToggle}
                      />
                    }
                  />
                </Card>
              )}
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
    </>
  );
}
