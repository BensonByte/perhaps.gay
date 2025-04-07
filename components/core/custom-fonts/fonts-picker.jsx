import { useEffect, useState } from 'react';
import { CheckMark } from '@/components/utils/checkmark';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const FontsPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const [showAllFonts, setShowAllFonts] = useState(false);
  const [selectedFont, setSelectedFont] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);

  // Define free fonts explicitly
  const FREE_FONTS = ['Inter', 'Gochi Hand', 'Righteous'];

  // Define all the available fonts
  const fonts = [
    // Free fonts
    { name: 'Inter', proOnly: false },
    { name: 'Gochi Hand', proOnly: false },
    { name: 'Righteous', proOnly: false },

    // PRO fonts
    { name: 'Roboto', proOnly: true },
    { name: 'Poppins', proOnly: true },
    { name: 'Montserrat', proOnly: true },
    { name: 'Open Sans', proOnly: true },
    { name: 'Playfair Display', proOnly: true },
    { name: 'Lato', proOnly: true },
    { name: 'Raleway', proOnly: true },
    { name: 'Oswald', proOnly: true },
    { name: 'Source Sans Pro', proOnly: true },
    { name: 'Nunito', proOnly: true },
    { name: 'Merriweather', proOnly: true },
    { name: 'Ubuntu', proOnly: true },
    { name: 'Quicksand', proOnly: true },
    { name: 'Josefin Sans', proOnly: true },
    { name: 'Pacifico', proOnly: true },
    { name: 'Dancing Script', proOnly: true },
    { name: 'Comfortaa', proOnly: true },
  ];

  // Separate free and PRO fonts
  const freeFonts = fonts.filter((font) => !font.proOnly);
  const proFonts = fonts.filter((font) => font.proOnly);

  // Determine which fonts to display based on toggle
  const displayedFonts = showAllFonts ? [...freeFonts, ...proFonts] : freeFonts;

  const queryClient = useQueryClient();

  // Set the initial selected font from current user
  useEffect(() => {
    if (currentUser?.headingFont) {
      setSelectedFont(currentUser.headingFont);
    }
  }, [currentUser?.headingFont]);

  // Font update mutation
  const mutateFonts = useMutation(
    async (fontName) => {
      // Make sure to include the current theme and button style to avoid validation errors
      const response = await axios.patch('/api/customize', {
        headingFont: fontName,
        bodyFont: fontName,
        themePalette: currentUser?.themePalette,
        buttonStyle: currentUser?.buttonStyle,
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        signalIframe();
      },
      onError: (error) => {
        console.error('Error updating font:', error);
        throw new Error(error.response?.data?.error || 'Failed to update font');
      },
    }
  );

  const handleFontSelect = async (fontName) => {
    const font = fonts.find((f) => f.name === fontName);

    // Check if font is PRO-only and user doesn't have PRO
    if (font.proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }

    try {
      await toast.promise(mutateFonts.mutateAsync(fontName), {
        loading: 'Changing font...',
        success: 'Font updated successfully',
        error: (err) => err.message || 'Failed to update font',
      });
      setSelectedFont(fontName);
    } catch (error) {
      console.error('Font update error:', error);
      // If the API is still returning PRO error for a free font, log it clearly
      if (FREE_FONTS.includes(fontName)) {
        console.error('API incorrectly blocking free font:', fontName);
      }
    }
  };

  return (
    <>
      <div className="max-w-[640px] mx-auto my-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Fonts</h3>
          <button
            onClick={() => setShowAllFonts(!showAllFonts)}
            className="text-sm text-gray-700 hover:text-gray-900 font-medium"
          >
            {showAllFonts ? 'Show less fonts' : 'View all fonts'}
          </button>
        </div>
        <div className="my-4 grid grid-cols-2 sm:grid-cols-3 rounded-2xl auto-rows-max gap-4 p-4 mx-auto w-full overflow-y-auto bg-white">
          {displayedFonts.map((font) => (
            <div
              key={font.name}
              className={`rounded-xl overflow-hidden cursor-pointer relative z-0 duration-200 w-full border-2 transition-all ${
                font.proOnly && !currentUser?.hasPurchasedPro
                  ? 'opacity-75 cursor-not-allowed'
                  : 'hover:shadow-md'
              } ${
                selectedFont === font.name
                  ? 'border-[2.5px] border-gray-900 shadow-sm'
                  : 'border-gray-200 hover:border-gray-400'
              }`}
              onClick={() => handleFontSelect(font.name)}
            >
              <div className="h-20 flex items-center justify-center bg-white">
                <span
                  className="text-2xl font-medium"
                  style={{
                    fontFamily: `${font.name}, sans-serif`,
                    fontWeight: 500,
                  }}
                >
                  Aa
                </span>
              </div>
              <div className="flex items-center justify-center py-2 bg-gray-50 border-t border-gray-200">
                <span
                  className="text-sm"
                  style={{
                    fontFamily: `${font.name}, sans-serif`,
                    fontWeight: 400,
                  }}
                >
                  {font.name}
                </span>
              </div>
              {selectedFont === font.name && (
                <span className="absolute top-2 right-2 z-10 text-xs text-gray-900">
                  <CheckMark />
                </span>
              )}
              {font.proOnly && !currentUser?.hasPurchasedPro && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                  PRO
                </div>
              )}
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 text-center mt-2">
          {currentUser?.hasPurchasedPro
            ? 'Choose any font style for your profile'
            : 'Upgrade to PRO to unlock all font styles'}
        </p>
      </div>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default FontsPicker;
