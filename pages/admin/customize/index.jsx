import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import Footer from '@/components/layout/footer/footer';
import ButtonSelector from '@/components/core/custom-buttons/buttons-selector';
import ThemesPicker from '@/components/core/custom-page-themes/themes-picker';
import Head from 'next/head';
import * as Switch from '@radix-ui/react-switch';
import { BsCheckCircleFill, BsBuilding, BsGlobe, BsShieldFill, BsStarFill, BsAwardFill, BsImage, BsMusicNote } from 'react-icons/bs';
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
import Image from 'next/image';

const Customize = () => {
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
  const [headingFont, setHeadingFont] = useState('Inter');
  const [bodyFont, setBodyFont] = useState('Inter');
  const queryClient = useQueryClient();
  const [domain, setDomain] = useState('');
  const [companyNameTimeout, setCompanyNameTimeout] = useState(null);

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  // Sync states with currentUser data when it changes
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
      setHeadingFont(currentUser.headingFont || 'Inter');
      setBodyFont(currentUser.bodyFont || 'Inter');
    }
  }, [currentUser]);

  const editMutation = useMutation(
    async ({ isVerified, isCompany, companyName, isAdultContent, isPro, isStaff, isPartner, isEarlySupporter }) => {
      await axios.patch('/api/edit', {
        isVerified,
        isCompany,
        companyName,
        isAdultContent,
        isPro,
        isStaff,
        isPartner,
        isEarlySupporter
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

  const handleCompanyNameChange = async (e) => {
    const newCompanyName = e.target.value;
    setCompanyName(newCompanyName);
    
    // Clear any existing timeout
    if (companyNameTimeout) {
      clearTimeout(companyNameTimeout);
    }

    // Set new timeout
    const timeoutId = setTimeout(async () => {
      try {
        await editMutation.mutateAsync({ 
          isCompany,
          companyName: newCompanyName
        });
        toast.success('Company name updated');
      } catch (error) {
        toast.error('Failed to update company name');
      }
    }, 500); // Wait 500ms after last keystroke before saving

    setCompanyNameTimeout(timeoutId);
  };

  const handleCompanyToggle = async (checked) => {
    setIsCompany(checked);
    try {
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
    if (!checked) {
      const hasAdultContent = userLinks?.some(link => isAdultContentUrl(link.url));
      if (hasAdultContent) {
        toast.error('Cannot disable adult content while you have adult content links');
        return;
      }
    }

    setIsAdultContent(checked);
    try {
      await editMutation.mutateAsync({ isAdultContent: checked });
      toast.success(checked ? 'Adult content enabled' : 'Adult content disabled');
    } catch (error) {
      setIsAdultContent(!checked);
      toast.error('Failed to update adult content status');
    }
  };

  const handleVerifiedToggle = async (checked) => {
    if (checked && !VERIFIED_HANDLES.includes(currentUser?.handle)) {
      toast.error('Your profile is not eligible for verification');
      return;
    }

    setIsVerified(checked);
    try {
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
      setIsVerified(!checked);
      toast.error('Failed to update verification status');
    }
  };

  const handleProToggle = async (checked) => {
    if (!currentUser?.hasPurchasedPro && checked) {
      setIsProUpgradeModalOpen(true);
      return;
    }

    // Store current state to revert if needed
    const previousState = currentUser?.isPro;
    // Optimistically update the UI through query client
    queryClient.setQueryData(['users', 'current'], old => ({
      ...old,
      isPro: checked
    }));

    try {
      await editMutation.mutateAsync({ 
        isPro: checked,
        isCompany,
        companyName,
        isAdultContent
      });
      toast.success(checked ? 'PRO badge enabled' : 'PRO badge hidden');
    } catch (error) {
      // Revert on error
      queryClient.setQueryData(['users', 'current'], old => ({
        ...old,
        isPro: previousState
      }));
      toast.error('Failed to update badge visibility');
    }
  };

  const handleStaffToggle = async (checked) => {
    setIsStaffVisible(checked);
    try {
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
    setIsPartnerVisible(checked);
    try {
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
    setIsEarlySupporterVisible(checked);
    try {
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
      
      let processedMusicUrl = musicUrl;
      
      // Basic validation for YouTube URL
      if (musicUrl) {
        const youtubeMatch = musicUrl.match(/^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})$/);
        if (!youtubeMatch) {
          setMusicUrlError('Please enter a valid YouTube video URL (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)');
          return;
        }
        
        // Store the clean URL without any parameters
        const videoId = youtubeMatch[1];
        processedMusicUrl = `https://www.youtube.com/watch?v=${videoId}`;
      }

      await axios.patch('/api/customize', {
        musicUrl: processedMusicUrl,
        buttonStyle: currentUser?.buttonStyle,
        themePalette: currentUser?.themePalette,
        backgroundImage: currentUser?.backgroundImage,
      });

      queryClient.invalidateQueries('users');
      toast.success(processedMusicUrl ? 'Music updated' : 'Music removed');
      signalIframe();
    } catch (error) {
      console.error('Failed to update music:', error);
      toast.error('Failed to update music');
    }
  };

  const handleProfilePictureShapeChange = async (shape) => {
    setProfilePictureShape(shape);
    try {
      await axios.patch('/api/customize', {
        profilePictureShape: shape
      });
      queryClient.invalidateQueries('users');
      toast.success('Profile picture shape updated');
      signalIframe();
    } catch (error) {
      toast.error('Failed to update profile picture shape');
      setProfilePictureShape(currentUser?.profilePictureShape || 'circle');
    }
  };

  const handleFontChange = async (type, value) => {
    const originalHeadingFont = headingFont;
    const originalBodyFont = bodyFont;

    try {
      // Update local state immediately for better UX
      if (type === 'headingFont') {
        setHeadingFont(value);
      } else if (type === 'bodyFont') {
        setBodyFont(value);
      }

      // Only allow Pro fonts for Pro users
      if (!currentUser?.hasPurchasedPro && value !== 'Inter' && value !== 'Gochi Hand') {
        setIsProUpgradeModalOpen(true);
        // Revert the changes
        setHeadingFont(originalHeadingFont);
        setBodyFont(originalBodyFont);
        return;
      }

      await axios.patch('/api/customize', {
        [type]: value,
        themePalette: currentUser?.themePalette,
        buttonStyle: currentUser?.buttonStyle
      });

      queryClient.invalidateQueries('users');
      toast.success('Font updated successfully');
      signalIframe();
    } catch (error) {
      console.error('Error updating font:', error);
      toast.error('Failed to update font');
      
      // Revert to original values on error
      if (type === 'headingFont') {
        setHeadingFont(originalHeadingFont);
      } else if (type === 'bodyFont') {
        setBodyFont(originalBodyFont);
      }
    }
  };

  // Update the font buttons section
  const fontOptions = [
    { name: 'Inter', proOnly: false },
    { name: 'Gochi Hand', proOnly: false },
    { name: 'Roboto', proOnly: true },
    { name: 'Poppins', proOnly: true },
    { name: 'Montserrat', proOnly: true },
    { name: 'Open Sans', proOnly: true },
    { name: 'Playfair Display', proOnly: true }
  ];

  return (
    <>
      <Head>
        <title>{domain} | Customize</title>
        {/* Load custom fonts */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Source+Sans+Pro:wght@400;600;700&family=Gochi+Hand&display=swap" rel="stylesheet" />
        <style jsx global>{`
          .heart-shape {
            position: relative;
            width: 32px;
            height: 32px;
            transform: rotate(45deg);
          }
          
          .heart-shape::before,
          .heart-shape::after {
            content: '';
            position: absolute;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background-color: currentColor;
          }
          
          .heart-shape::before {
            left: 0;
            bottom: 0;
          }
          
          .heart-shape::after {
            top: -16px;
            right: 16px;
          }

          .triangle-shape {
            width: 0;
            height: 0;
            border-left: 16px solid transparent;
            border-right: 16px solid transparent;
            border-bottom: 28px solid currentColor;
          }
        `}</style>
      </Head>
      <Layout>
        <div className="w-full lg:basis-3/5 pl-4 pr-4 border-r overflow-auto">
          <ThemesPicker />
          <ButtonSelector />
          <div className="max-w-[640px] mx-auto my-6">
            {/* Background Customization Section */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold">Background Customization</h3>
                <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  Customize your profile's look
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {/* Music Section */}
              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <BsMusicNote className="w-5 h-5 text-gray-700" />
                    <span className="font-medium text-gray-900">Background Music</span>
                  </div>
                  <div className="mt-2">
                    <input
                      type="text"
                      value={musicUrl}
                      onChange={(e) => setMusicUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-4 py-2 rounded-lg border bg-gray-50 text-black focus:border-slate-900 text-sm"
                    />
                    {musicUrlError && (
                      <p className="text-sm text-red-500 mt-1">{musicUrlError}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      Paste a YouTube video URL here
                    </p>
                  </div>
                  <div className="flex justify-end items-center gap-3 mt-3">
                    <button
                      onClick={() => {
                        setMusicUrl('');
                        handleMusicUrlSubmit();
                      }}
                      className="text-gray-700 hover:text-gray-900 text-sm font-medium"
                    >
                      Remove
                    </button>
                    <button
                      onClick={handleMusicUrlSubmit}
                      className="bg-gray-900 text-white px-4 py-2 rounded-md hover:bg-gray-800 text-sm font-medium"
                    >
                      Save Music
                    </button>
                  </div>
                </div>
              </div>

              {/* Background Image Section */}
              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <BsImage className="w-5 h-5 text-gray-700" />
                    <span className="font-medium text-gray-900">Background Image</span>
                  </div>
                  <div className="mt-2">
                    <input
                      type="text"
                      value={backgroundImage}
                      onChange={(e) => setBackgroundImage(e.target.value)}
                      placeholder="https://i.imgur.com/example.jpg"
                      className="w-full px-4 py-2 rounded-lg border bg-gray-50 text-black focus:border-slate-900 text-sm"
                    />
                    {backgroundImageError && (
                      <p className="text-sm text-red-500 mt-1">{backgroundImageError}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      Upload to <a href="https://imgur.com/upload" target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-gray-900 underline">Imgur</a> and paste the direct link
                    </p>
                  </div>
                  <div className="flex justify-end items-center gap-3 mt-3">
                    <button
                      onClick={() => {
                        setBackgroundImage('');
                        handleBackgroundImageSubmit();
                      }}
                      className="text-gray-700 hover:text-gray-900 text-sm font-medium"
                    >
                      Remove
                    </button>
                    <button
                      onClick={handleBackgroundImageSubmit}
                      className="bg-gray-900 text-white px-4 py-2 rounded-md hover:bg-gray-800 text-sm font-medium"
                    >
                      Save Background
                    </button>
                  </div>
                  {backgroundImage && (
                    <div className="mt-3">
                      <Image
                        src={backgroundImage}
                        alt="Background preview"
                        width={500}
                        height={300}
                        className="w-full h-auto rounded-lg"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Features Section */}
            <div className="flex items-center justify-between mb-4 mt-8">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold">Profile Features</h3>
                <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  Customize your profile settings
                </div>
              </div>
            </div>

            {/* Profile Picture Shape */}
            <div className="mb-6">
              <div className="text-sm text-gray-700 mb-2 font-medium">Profile Picture Shape</div>
              <div className="p-4 rounded-xl border-2 border-gray-200 bg-white">
                <div className="flex items-center gap-4">
                  {['circle', 'square'].map((shape) => (
                    <button
                      key={shape}
                      onClick={() => handleProfilePictureShapeChange(shape)}
                      className={`relative w-12 h-12 rounded-lg flex items-center justify-center border-2 transition-all ${
                        profilePictureShape === shape 
                          ? 'border-gray-900 bg-gray-50' 
                          : 'border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      <div 
                        className={`w-8 h-8 bg-gray-900 ${
                          shape === 'circle' ? 'rounded-full' : 'rounded-none'
                        }`}
                      />
                      {profilePictureShape === shape && (
                        <div className="absolute -top-2 -right-2 w-4 h-4 bg-gray-900 rounded-full flex items-center justify-center">
                          <BsCheckCircleFill className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Choose how your profile picture is displayed on your page
                </p>
              </div>
            </div>

            {/* Font Customization */}
            <div className="mb-6">
              <div className="text-sm text-gray-700 mb-2 font-medium">Font Style</div>
              <div className="p-4 rounded-xl border-2 border-gray-200 bg-white">
                <div className="grid grid-cols-2 gap-4">
                  {fontOptions.map(({ name: font, proOnly }) => (
                    <button
                      key={font}
                      onClick={() => {
                        handleFontChange('headingFont', font);
                        handleFontChange('bodyFont', font);
                      }}
                      className={`relative p-4 rounded-lg flex items-center justify-center border-2 transition-all ${
                        headingFont === font
                          ? 'border-gray-900 bg-gray-50'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}
                      style={{ fontFamily: font }}
                    >
                      <span className="text-lg">{font}</span>
                      {proOnly && !currentUser?.hasPurchasedPro && (
                        <span className="absolute top-1 right-1 text-xs bg-yellow-400 text-black px-1 rounded">
                          PRO
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-4">
                  {currentUser?.hasPurchasedPro 
                    ? 'Choose any font style for your profile'
                    : 'Upgrade to PRO to unlock all font styles'}
                </p>
              </div>
            </div>

            {/* Profile Type Settings */}
            <div className="mb-6">
              <div className="text-sm text-gray-700 mb-2 font-medium">Profile Type</div>
              <div className="space-y-3">
                {/* Business Profile Toggle */}
                <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BsBuilding className="w-5 h-5 text-gray-700" />
                        <div>
                          <span className="font-medium text-gray-900">Business Profile</span>
                          <p className="text-sm text-gray-500 mt-0.5">Mark this profile as a business or organization</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isCompany}
                        onCheckedChange={handleCompanyToggle}
                        className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                      >
                        <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                    {isCompany && (
                      <div className="mt-3 pt-3 border-t">
                        <input
                          type="text"
                          value={companyName}
                          onChange={handleCompanyNameChange}
                          placeholder="Enter company name"
                          className="w-full px-4 py-2 rounded-lg border bg-gray-50 text-black focus:border-slate-900 text-sm"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Adult Content Toggle */}
                <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-gray-700" />
                        <div>
                          <span className="font-medium text-gray-900">Adult Content / Age Restricted</span>
                          <p className="text-sm text-gray-500 mt-0.5">Enable if your profile contains adult or age-restricted content</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isAdultContent}
                        onCheckedChange={handleAdultContentToggle}
                        className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                      >
                        <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                    {isAdultContent && (
                      <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-5 h-5 text-gray-700 mt-0.5 flex-shrink-0" />
                          <div className="text-sm text-gray-700">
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
                </div>
              </div>
            </div>

            {/* Badges and Verification */}
            <div className="mb-6">
              <div className="text-sm text-gray-700 mb-2 font-medium">Badges & Verification</div>
              <div className="space-y-3">
                {/* Verified Profile Toggle */}
                <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BsCheckCircleFill className="w-5 h-5 text-gray-700" />
                        <div>
                          <span className="font-medium text-gray-900">Verified Profile</span>
                          <p className="text-sm text-gray-500 mt-0.5">Toggle your verified badge if requirements are met</p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={isVerified}
                        onCheckedChange={handleVerifiedToggle}
                        className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                      >
                        <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                    {!VERIFIED_HANDLES.includes(currentUser?.handle) && (
                      <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-5 h-5 text-gray-700 mt-0.5 flex-shrink-0" />
                          <div className="text-sm text-gray-700">
                            <p className="font-medium">You do not meet the requirements to enable this feature.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* PRO Badge Toggle */}
                <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Crown className="w-5 h-5 text-gray-700" />
                        <div>
                          <span className="font-medium text-gray-900">PRO Badge</span>
                          <p className="text-sm text-gray-500 mt-0.5">
                            {currentUser?.hasPurchasedPro 
                              ? "Show or hide your PRO badge" 
                              : "Upgrade to PRO to display the badge"}
                          </p>
                        </div>
                      </div>
                      <Switch.Root
                        checked={currentUser?.isPro}
                        onCheckedChange={handleProToggle}
                        className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                      >
                        <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                      </Switch.Root>
                    </div>
                  </div>
                </div>

                {/* Staff Badge Toggle */}
                {STAFF_HANDLES.includes(currentUser?.handle) && (
                  <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BsShieldFill className="w-5 h-5 text-gray-700" />
                          <div>
                            <span className="font-medium text-gray-900">Staff Badge</span>
                            <p className="text-sm text-gray-500 mt-0.5">Show or hide your staff badge</p>
                          </div>
                        </div>
                        <Switch.Root
                          checked={isStaffVisible}
                          onCheckedChange={handleStaffToggle}
                          className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                        >
                          <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                        </Switch.Root>
                      </div>
                    </div>
                  </div>
                )}

                {/* Partner Badge Toggle */}
                {PARTNER_HANDLES.includes(currentUser?.handle) && (
                  <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BsStarFill className="w-5 h-5 text-gray-700" />
                          <div>
                            <span className="font-medium text-gray-900">Partner Badge</span>
                            <p className="text-sm text-gray-500 mt-0.5">Show or hide your partner badge</p>
                          </div>
                        </div>
                        <Switch.Root
                          checked={isPartnerVisible}
                          onCheckedChange={handlePartnerToggle}
                          className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                        >
                          <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                        </Switch.Root>
                      </div>
                    </div>
                  </div>
                )}

                {/* Early Supporter Badge Toggle */}
                {EARLY_SUPPORTER_HANDLES.includes(currentUser?.handle) && (
                  <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 bg-white">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <BsAwardFill className="w-5 h-5 text-gray-700" />
                          <div>
                            <span className="font-medium text-gray-900">Early Supporter Badge</span>
                            <p className="text-sm text-gray-500 mt-0.5">Show or hide your early supporter badge</p>
                          </div>
                        </div>
                        <Switch.Root
                          checked={isEarlySupporterVisible}
                          onCheckedChange={handleEarlySupporterToggle}
                          className="w-[42px] h-[25px] bg-gray-300 rounded-full relative data-[state=checked]:bg-gray-900 outline-none cursor-default"
                        >
                          <Switch.Thumb className="block w-[21px] h-[21px] bg-white rounded-full transition-transform duration-100 translate-x-0.5 will-change-transform data-[state=checked]:translate-x-[19px]" />
                        </Switch.Root>
                      </div>
                    </div>
                  </div>
                )}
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
