import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const FontsPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const [showAll, setShowAll] = useState(false);
  const [selectedFont, setSelectedFont] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const fonts = [
    { name: 'Inter', proOnly: false },
    { name: 'Gochi Hand', proOnly: false },
    { name: 'Righteous', proOnly: false },
    { name: 'Roboto', proOnly: true },
    { name: 'Poppins', proOnly: true },
    { name: 'Montserrat', proOnly: true },
    { name: 'Playfair Display', proOnly: true },
    { name: 'Lato', proOnly: true },
    { name: 'Raleway', proOnly: true },
    { name: 'Oswald', proOnly: true },
    { name: 'Nunito', proOnly: true },
    { name: 'Ubuntu', proOnly: true },
    { name: 'Quicksand', proOnly: true },
    { name: 'Pacifico', proOnly: true },
    { name: 'Comfortaa', proOnly: true },
  ];

  const freeFonts = fonts.filter((f) => !f.proOnly);
  const proFonts = fonts.filter((f) => f.proOnly);
  const displayedFonts = showAll ? [...freeFonts, ...proFonts] : freeFonts;

  useEffect(() => {
    if (currentUser?.headingFont) setSelectedFont(currentUser.headingFont);
  }, [currentUser?.headingFont]);

  const mutateFonts = useMutation(
    async (fontName) => {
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
    }
  );

  const handleFontSelect = async (fontName) => {
    const font = fonts.find((f) => f.name === fontName);
    if (font.proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }
    try {
      await toast.promise(mutateFonts.mutateAsync(fontName), {
        loading: 'Saving...',
        success: 'Saved',
        error: 'Failed',
      });
      setSelectedFont(fontName);
    } catch {}
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">{displayedFonts.length} fonts</p>
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-gray-600 hover:text-gray-900"
          >
            {showAll ? 'Show less' : 'Show all'}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {displayedFonts.map((font) => (
            <button
              key={font.name}
              onClick={() => handleFontSelect(font.name)}
              className={`relative p-3 rounded-md border transition-all text-center ${
                selectedFont === font.name
                  ? 'border-gray-900 bg-gray-50'
                  : 'border-gray-200 hover:border-gray-300'
              } ${
                font.proOnly && !currentUser?.hasPurchasedPro
                  ? 'opacity-60'
                  : ''
              }`}
            >
              <span
                className="text-lg block mb-1"
                style={{ fontFamily: `${font.name}, sans-serif` }}
              >
                Aa
              </span>
              <span className="text-[10px] text-gray-500 block truncate">
                {font.name}
              </span>
              {selectedFont === font.name && (
                <div className="absolute top-1 right-1 w-4 h-4 bg-gray-900 rounded-full flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white" />
                </div>
              )}
              {font.proOnly && !currentUser?.hasPurchasedPro && (
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded">
                  PRO
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default FontsPicker;
