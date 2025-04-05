import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Footer from '@/components/layout/footer/footer';
import ButtonSelector from '@/components/core/custom-buttons/buttons-selector';
import ThemesPicker from '@/components/core/custom-page-themes/themes-picker';
import Head from 'next/head';
import * as Switch from '@radix-ui/react-switch';
import { BsCheckCircleFill, BsBuilding, BsGlobe, BsShieldFill, BsStarFill, BsAwardFill, BsGrid, BsListUl, BsImage, BsMusicNote } from 'react-icons/bs';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe, isAdultContentUrl } from '@/utils/helpers';
import { AlertTriangle, Crown } from 'lucide-react';
import ProDowngradeModal from '@/components/shared/modals/pro-downgrade-modal';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import { STAFF_HANDLES, PARTNER_HANDLES, EARLY_SUPPORTER_HANDLES, VERIFIED_HANDLES } from '@/utils/constants';
import useLinks from '@/hooks/useLinks';

const Customize = () => {
  const { data: currentUser } = useCurrentUser();
  const { data: userLinks } = useLinks(currentUser?.id);
  const [isCompany, setIsCompany] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [isAdultContent, setIsAdultContent] = useState(false);
  const [isStaffVisible, setIsStaffVisible] = useState(false);
  const [isPartnerVisible, setIsPartnerVisible] = useState(false);
  const [isEarlySupporterVisible, setIsEarlySupporterVisible] = useState(false);
  const [isProDowngradeModalOpen, setIsProDowngradeModalOpen] = useState(false);
  const [isProUpgradeModalOpen, setIsProUpgradeModalOpen] = useState(false);
  const [isGridLayout, setIsGridLayout] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState('');
  const [backgroundImageError, setBackgroundImageError] = useState('');
  const [musicUrl, setMusicUrl] = useState('');
  const [musicUrlError, setMusicUrlError] = useState('');
  const queryClient = useQueryClient();

  // Sync states with currentUser data when it changes
  useEffect(() => {
    if (currentUser) {
      setIsCompany(currentUser.isCompany || false);
      setCompanyName(currentUser.companyName || '');
      setIsAdultContent(currentUser.isAdultContent || false);
      setIsStaffVisible(currentUser.isStaff || false);
      setIsPartnerVisible(currentUser.isPartner || false);
      setIsEarlySupporterVisible(currentUser.isEarlySupporter || false);
      setIsGridLayout(currentUser.linksLayout === 'grid' || false);
      setBackgroundImage(currentUser.backgroundImage || '');
      setMusicUrl(currentUser.musicUrl || '');
    }
  }, [currentUser]);

  const editMutation = useMutation(
    async ({ isVerified, isCompany, companyName, isAdultContent, isPro, isStaff, isPartner, isEarlySupporter, linksLayout }) => {
      await axios.patch('/api/edit', {
        isVerified,
        isCompany,
        companyName,
        isAdultContent,
        isPro,
        isStaff,
        isPartner,
        isEarlySupporter,
        linksLayout
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('Changes applied');
        signalIframe();
      },
      onError: () => {
        toast.error('An error occurred');
      }
    }
  );

  const handleLayoutToggle = async (checked) => {
    try {
      setIsGridLayout(checked);
      await editMutation.mutateAsync({ 
        linksLayout: checked ? 'grid' : 'list',
        isCompany,
        companyName,
        isAdultContent
      });
      toast.success(checked ? 'Grid layout enabled' : 'List layout enabled');
    } catch (error) {
      setIsGridLayout(!checked);
      toast.error('Failed to update layout');
    }
  };

  const handleCompanyToggle = async (checked) => {
    try {
      setIsCompany(checked);
      await editMutation.mutateAsync({ 
        isCompany: checked,
        companyName: checked ? companyName : null,
        isAdultContent
      });
      if (!checked) {
        setCompanyName('');
      }
      toast.success(checked ? 'Business profile enabled' : 'Business profile disabled');
    } catch (error) {
      setIsCompany(!checked);
      toast.error('Failed to update business status');
    }
  };

  const handleAdultContentToggle = async (checked) => {
    try {
      // If trying to disable adult content, check for adult content URLs
      if (!checked) {
        const hasAdultContent = userLinks?.some(link => isAdultContentUrl(link.url));
        if (hasAdultContent) {
          toast.error('Cannot disable adult content while you have adult content links');
          return;
        }
      }

      setIsAdultContent(checked);
      await editMutation.mutateAsync({ isAdultContent: checked });
      toast.success(checked ? 'Adult content enabled' : 'Adult content disabled');
    } catch (error) {
      setIsAdultContent(!checked);
      toast.error('Failed to update adult content status');
    }
  };

  const handleProToggle = async (checked) => {
    if (!currentUser?.hasPurchasedPro && checked) {
      // If trying to enable PRO without having purchased it, show upgrade modal
      setIsProUpgradeModalOpen(true);
      return;
    }

    // If user has purchased PRO, just toggle badge visibility
    try {
      await editMutation.mutateAsync({ 
        isPro: checked,
        isCompany,
        companyName,
        isAdultContent
      });
      toast.success(checked ? 'PRO badge enabled' : 'PRO badge hidden');
    } catch (error) {
      toast.error('Failed to update badge visibility');
    }
  };

  const handleStaffToggle = async (checked) => {
    try {
      setIsStaffVisible(checked);
      await editMutation.mutateAsync({
        isStaff: checked,
        isCompany,
        companyName,
        isAdultContent,
        isPro: currentUser?.isPro,
        isVerified: currentUser?.isVerified,
        isPartner: isPartnerVisible,
        isEarlySupporter: isEarlySupporterVisible
      });
      toast.success(checked ? 'Staff badge enabled' : 'Staff badge hidden');
    } catch (error) {
      setIsStaffVisible(!checked);
      toast.error('Failed to update staff badge');
    }
  };

  const handlePartnerToggle = async (checked) => {
    try {
      setIsPartnerVisible(checked);
      await editMutation.mutateAsync({
        isPartner: checked,
        isCompany,
        companyName,
        isAdultContent,
        isPro: currentUser?.isPro,
        isVerified: currentUser?.isVerified,
        isStaff: isStaffVisible,
        isEarlySupporter: isEarlySupporterVisible
      });
      toast.success(checked ? 'Partner badge enabled' : 'Partner badge hidden');
    } catch (error) {
      setIsPartnerVisible(!checked);
      toast.error('Failed to update partner badge');
    }
  };

  const handleEarlySupporterToggle = async (checked) => {
    try {
      setIsEarlySupporterVisible(checked);
      await editMutation.mutateAsync({
        isEarlySupporter: checked,
        isCompany,
        companyName,
        isAdultContent,
        isPro: currentUser?.isPro,
        isVerified: currentUser?.isVerified,
        isStaff: isStaffVisible,
        isPartner: isPartnerVisible
      });
      toast.success(checked ? 'Early supporter badge enabled' : 'Early supporter badge hidden');
    } catch (error) {
      setIsEarlySupporterVisible(!checked);
      toast.error('Failed to update early supporter badge');
    }
  };

  const handleVerifiedToggle = async (checked) => {
    try {
      if (checked && !VERIFIED_HANDLES.includes(currentUser?.handle)) {
        toast.error('Your profile is not eligible for verification');
        return;
      }
      await editMutation.mutateAsync({
        isVerified: checked,
        isCompany,
        companyName,
        isAdultContent,
        isPro: currentUser?.isPro,
        isStaff: isStaffVisible,
        isPartner: isPartnerVisible,
        isEarlySupporter: isEarlySupporterVisible
      });
      toast.success(checked ? 'Profile verified' : 'Profile unverified');
    } catch (error) {
      toast.error('Failed to update verification status');
    }
  };

  const handleBackgroundImageSubmit = async () => {
    try {
      setBackgroundImageError('');
      
      // Basic validation for Imgur URL
      if (backgroundImage && !backgroundImage.match(/^https?:\/\/(?:i\.)?imgur\.com\/[a-zA-Z0-9]{7}\.[a-zA-Z]{3,4}$/)) {
        setBackgroundImageError('Please enter a valid Imgur direct image link (e.g., https://i.imgur.com/abcd123.jpg)');
        return;
      }

      await axios.patch('/api/customize', {
        backgroundImage,
        buttonStyle: currentUser?.buttonStyle,
        themePalette: currentUser?.themePalette,
      });

      queryClient.invalidateQueries('users');
      toast.success(backgroundImage ? 'Background image updated' : 'Background image removed');
      signalIframe();
    } catch (error) {
      console.error('Failed to update background image:', error);
      toast.error('Failed to update background image');
    }
  };

  const handleMusicUrlSubmit = async () => {
    try {
      setMusicUrlError('');
      
      // Basic validation for YouTube URL
      if (musicUrl && !musicUrl.match(/^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11}$/)) {
        setMusicUrlError('Please enter a valid YouTube video URL (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)');
        return;
      }

      await axios.patch('/api/customize', {
        musicUrl,
        buttonStyle: currentUser?.buttonStyle,
        themePalette: currentUser?.themePalette,
        backgroundImage: currentUser?.backgroundImage,
      });

      queryClient.invalidateQueries('users');
      toast.success(musicUrl ? 'Music updated' : 'Music removed');
      signalIframe();
    } catch (error) {
      console.error('Failed to update music:', error);
      toast.error('Failed to update music');
    }
  };

  return (
    <>
      <Head>
        <title>vibez.lol | Customize</title>
      </Head>
      <Layout>
        <div className="w-full lg:basis-3/5 pl-4 pr-4 border-r overflow-auto">
          <ThemesPicker />
          <ButtonSelector />
          <div className="max-w-[640px] mx-auto my-6">
            <h3 className="text-xl font-semibold">Profile Features</h3>
            <div className="mt-4 rounded-2xl border bg-white p-6 w-full">
              <div className="flex flex-col gap-4">
                {/* Music Section */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BsMusicNote className="w-5 h-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium">Background Music</h4>
                        <p className="text-sm text-gray-600">Add music that autoplays when someone visits your profile</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={musicUrl}
                        onChange={(e) => setMusicUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50 text-black focus:border-slate-900"
                      />
                      {musicUrlError && (
                        <p className="text-sm text-red-500">{musicUrlError}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        Paste a YouTube video URL here. The audio will autoplay when someone visits your profile.
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => {
                          setMusicUrl('');
                          handleMusicUrlSubmit();
                        }}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Remove Music
                      </button>
                      <button
                        onClick={handleMusicUrlSubmit}
                        className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      >
                        Save Music
                      </button>
                    </div>
                  </div>
                </div>

                {/* Background Image Section */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BsImage className="w-5 h-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium">Background Image</h4>
                        <p className="text-sm text-gray-600">Add a custom background image from Imgur</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-4">
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={backgroundImage}
                        onChange={(e) => setBackgroundImage(e.target.value)}
                        placeholder="https://i.imgur.com/example.jpg"
                        className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50 text-black focus:border-slate-900"
                      />
                      {backgroundImageError && (
                        <p className="text-sm text-red-500">{backgroundImageError}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        Upload your image to <a href="https://imgur.com/upload" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Imgur</a> and paste the direct image link here.
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => {
                          setBackgroundImage('');
                          handleBackgroundImageSubmit();
                        }}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Remove Background
                      </button>
                      <button
                        onClick={handleBackgroundImageSubmit}
                        className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      >
                        Save Background
                      </button>
                    </div>
                    {backgroundImage && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                        <div className="relative w-full h-40 rounded-md overflow-hidden">
                          <img
                            src={backgroundImage}
                            alt="Background preview"
                            className="w-full h-full object-cover"
                            onError={() => setBackgroundImageError('Failed to load image. Please check the URL.')}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Layout Toggle */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isGridLayout ? (
                        <BsGrid className="w-5 h-5 text-gray-500" />
                      ) : (
                        <BsListUl className="w-5 h-5 text-gray-500" />
                      )}
                      <div>
                        <h4 className="font-medium">Links Layout</h4>
                        <p className="text-sm text-gray-600">Choose between grid or list layout for your links</p>
                      </div>
                    </div>
                    <Switch.Root
                      checked={isGridLayout}
                      onCheckedChange={handleLayoutToggle}
                      className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-slate-900 outline-none cursor-default"
                    >
                      <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                    </Switch.Root>
                  </div>
                </div>

                {/* Business Profile Toggle */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BsBuilding className="w-5 h-5 text-gray-500" />
                      <div>
                        <h4 className="font-medium">Business Profile</h4>
                        <p className="text-sm text-gray-600">Mark this profile as a business or organization</p>
                      </div>
                    </div>
                    <Switch.Root
                      checked={isCompany}
                      onCheckedChange={handleCompanyToggle}
                      className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-slate-900 outline-none cursor-default"
                    >
                      <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                    </Switch.Root>
                  </div>
                  {isCompany && (
                    <div className="mt-4 border-t pt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Enter company name"
                        className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50 text-black focus:border-slate-900"
                      />
                    </div>
                  )}
                </div>

                {/* Adult Content Toggle */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                      <div>
                        <h4 className="font-medium">Adult Content / Age Restricted</h4>
                        <p className="text-sm text-gray-600">Enable if your profile contains adult or age-restricted content</p>
                      </div>
                    </div>
                    <Switch.Root
                      checked={isAdultContent}
                      onCheckedChange={handleAdultContentToggle}
                      className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-red-500 outline-none cursor-default"
                    >
                      <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                    </Switch.Root>
                  </div>
                  {isAdultContent && (
                    <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-red-700">
                          <p className="font-medium mb-1">Important Notice:</p>
                          <ul className="list-disc pl-4 space-y-1">
                            <li>Visitors will see an age verification prompt before accessing your profile</li>
                            <li>Your profile will be marked as containing adult content</li>
                            <li>Some features may be restricted</li>
                            <li>You must comply with our content guidelines and local laws</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Staff Badge Toggle */}
                {STAFF_HANDLES.includes(currentUser?.handle) && (
                  <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <BsShieldFill className="w-5 h-5 text-blue-500" />
                        <div>
                          <h4 className="font-medium">Staff Badge</h4>
                          <p className="text-sm text-gray-600">Show or hide your staff badge</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isStaffVisible}
                        onCheckedChange={handleStaffToggle}
                        className="relative h-[25px] w-[42px] cursor-pointer rounded-full outline-none bg-gray-300 data-[state=checked]:bg-blue-500"
                      >
                        <Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                  </div>
                )}

                {/* Partner Badge Toggle */}
                {PARTNER_HANDLES.includes(currentUser?.handle) && (
                  <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <BsStarFill className="w-5 h-5 text-purple-500" />
                        <div>
                          <h4 className="font-medium">Partner Badge</h4>
                          <p className="text-sm text-gray-600">Show or hide your partner badge</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isPartnerVisible}
                        onCheckedChange={handlePartnerToggle}
                        className="relative h-[25px] w-[42px] cursor-pointer rounded-full outline-none bg-gray-300 data-[state=checked]:bg-purple-500"
                      >
                        <Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                  </div>
                )}

                {/* Early Supporter Badge Toggle */}
                {EARLY_SUPPORTER_HANDLES.includes(currentUser?.handle) && (
                  <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <BsAwardFill className="w-5 h-5 text-amber-500" />
                        <div>
                          <h4 className="font-medium">Early Supporter Badge</h4>
                          <p className="text-sm text-gray-600">Show or hide your early supporter badge</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isEarlySupporterVisible}
                        onCheckedChange={handleEarlySupporterToggle}
                        className="relative h-[25px] w-[42px] cursor-pointer rounded-full outline-none bg-gray-300 data-[state=checked]:bg-amber-500"
                      >
                        <Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                  </div>
                )}

                {/* Verified Profile Toggle */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BsCheckCircleFill className="w-5 h-5 text-blue-500" />
                      <div>
                        <h4 className="font-medium">Verified Profile</h4>
                        <p className="text-sm text-gray-600">Toggle your verified badge if requirements are met</p>
                      </div>
                    </div>
                    <Switch.Root
                      checked={currentUser?.isVerified}
                      onCheckedChange={handleVerifiedToggle}
                      className="relative h-[25px] w-[42px] cursor-pointer rounded-full outline-none bg-gray-300 data-[state=checked]:bg-blue-500"
                    >
                      <Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
                    </Switch.Root>
                  </div>
                  {!VERIFIED_HANDLES.includes(currentUser?.handle) && (
                    <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-yellow-700">
                          <p className="font-medium mb-1">You do not meet the requirements to enable this feature.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* PRO Badge Toggle */}
                <div className="p-4 border rounded-xl bg-gray-50 hover:bg-gray-100/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-amber-500" />
                      <div>
                        <h4 className="font-medium">PRO Badge</h4>
                        <p className="text-sm text-gray-600">
                          {currentUser?.hasPurchasedPro 
                            ? "Show or hide your PRO badge" 
                            : "Upgrade to PRO to display the badge"}
                        </p>
                      </div>
                    </div>
                    <Switch.Root
                      checked={currentUser?.isPro}
                      onCheckedChange={handleProToggle}
                      className="relative h-[25px] w-[42px] cursor-pointer rounded-full outline-none bg-gray-300 data-[state=checked]:bg-amber-500"
                    >
                      <Switch.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
                    </Switch.Root>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Footer />
        </div>
      </Layout>

      {/* Modals */}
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
};

export default Customize;
