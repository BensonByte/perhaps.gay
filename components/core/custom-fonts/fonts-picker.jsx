import { useEffect, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

// Font categories with all Google Fonts
const fontCategories = [
  {
    name: 'Sans Serif',
    icon: 'Aa',
    fonts: [
      // Free
      { name: 'Inter', proOnly: false },
      { name: 'Roboto', proOnly: false },
      { name: 'Open Sans', proOnly: false },
      { name: 'Lato', proOnly: false },
      { name: 'Poppins', proOnly: false },
      { name: 'Nunito', proOnly: false },
      // Pro
      { name: 'Montserrat', proOnly: true },
      { name: 'Raleway', proOnly: true },
      { name: 'Ubuntu', proOnly: true },
      { name: 'Quicksand', proOnly: true },
      { name: 'Work Sans', proOnly: true },
      { name: 'Rubik', proOnly: true },
      { name: 'Mulish', proOnly: true },
      { name: 'Karla', proOnly: true },
      { name: 'Manrope', proOnly: true },
      { name: 'DM Sans', proOnly: true },
      { name: 'Space Grotesk', proOnly: true },
      { name: 'Plus Jakarta Sans', proOnly: true },
      { name: 'Outfit', proOnly: true },
      { name: 'Sora', proOnly: true },
      { name: 'Figtree', proOnly: true },
      { name: 'Lexend', proOnly: true },
      { name: 'Be Vietnam Pro', proOnly: true },
      { name: 'Albert Sans', proOnly: true },
    ],
  },
  {
    name: 'Serif',
    icon: 'Tt',
    fonts: [
      // Free
      { name: 'Merriweather', proOnly: false },
      { name: 'Lora', proOnly: false },
      { name: 'PT Serif', proOnly: false },
      // Pro
      { name: 'Playfair Display', proOnly: true },
      { name: 'Libre Baskerville', proOnly: true },
      { name: 'Source Serif Pro', proOnly: true },
      { name: 'Crimson Text', proOnly: true },
      { name: 'Cormorant Garamond', proOnly: true },
      { name: 'EB Garamond', proOnly: true },
      { name: 'Spectral', proOnly: true },
      { name: 'Bitter', proOnly: true },
      { name: 'Zilla Slab', proOnly: true },
      { name: 'Noto Serif', proOnly: true },
      { name: 'DM Serif Display', proOnly: true },
      { name: 'Fraunces', proOnly: true },
    ],
  },
  {
    name: 'Display',
    icon: '✦',
    fonts: [
      // Free
      { name: 'Righteous', proOnly: false },
      { name: 'Oswald', proOnly: false },
      { name: 'Bebas Neue', proOnly: false },
      // Pro
      { name: 'Anton', proOnly: true },
      { name: 'Archivo Black', proOnly: true },
      { name: 'Bowlby One SC', proOnly: true },
      { name: 'Bungee', proOnly: true },
      { name: 'Fredoka One', proOnly: true },
      { name: 'Passion One', proOnly: true },
      { name: 'Russo One', proOnly: true },
      { name: 'Teko', proOnly: true },
      { name: 'Titan One', proOnly: true },
      { name: 'Black Ops One', proOnly: true },
      { name: 'Bungee Shade', proOnly: true },
      { name: 'Monoton', proOnly: true },
    ],
  },
  {
    name: 'Handwriting',
    icon: '✎',
    fonts: [
      // Free
      { name: 'Gochi Hand', proOnly: false },
      { name: 'Caveat', proOnly: false },
      { name: 'Patrick Hand', proOnly: false },
      // Pro
      { name: 'Pacifico', proOnly: true },
      { name: 'Dancing Script', proOnly: true },
      { name: 'Satisfy', proOnly: true },
      { name: 'Great Vibes', proOnly: true },
      { name: 'Sacramento', proOnly: true },
      { name: 'Kalam', proOnly: true },
      { name: 'Indie Flower', proOnly: true },
      { name: 'Shadows Into Light', proOnly: true },
      { name: 'Amatic SC', proOnly: true },
      { name: 'Permanent Marker', proOnly: true },
      { name: 'Architects Daughter', proOnly: true },
      { name: 'Reenie Beanie', proOnly: true },
      { name: 'Rock Salt', proOnly: true },
      { name: 'Homemade Apple', proOnly: true },
      { name: 'Covered By Your Grace', proOnly: true },
    ],
  },
  {
    name: 'Rounded',
    icon: '○',
    fonts: [
      // Free
      { name: 'Comfortaa', proOnly: false },
      { name: 'Varela Round', proOnly: false },
      // Pro
      { name: 'Quicksand', proOnly: true },
      { name: 'Nunito Sans', proOnly: true },
      { name: 'M PLUS Rounded 1c', proOnly: true },
      { name: 'Baloo 2', proOnly: true },
      { name: 'Fredoka', proOnly: true },
    ],
  },
  {
    name: 'Monospace',
    icon: '</>',
    fonts: [
      // Free
      { name: 'Roboto Mono', proOnly: false },
      { name: 'Source Code Pro', proOnly: false },
      // Pro
      { name: 'Fira Code', proOnly: true },
      { name: 'JetBrains Mono', proOnly: true },
      { name: 'Space Mono', proOnly: true },
      { name: 'IBM Plex Mono', proOnly: true },
      { name: 'Inconsolata', proOnly: true },
      { name: 'Ubuntu Mono', proOnly: true },
    ],
  },
];

// Flatten all fonts for counting
const allFonts = fontCategories.flatMap((cat) => cat.fonts);
const freeFonts = allFonts.filter((f) => !f.proOnly);
const proFonts = allFonts.filter((f) => f.proOnly);

const FontsPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const [showAll, setShowAll] = useState(false);
  const [selectedFont, setSelectedFont] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(['Sans Serif']);
  const queryClient = useQueryClient();
  const isPro = displayUser?.hasPurchasedPro;

  useEffect(() => {
    if (displayUser?.headingFont) setSelectedFont(displayUser.headingFont);
  }, [displayUser?.headingFont]);

  const mutateFonts = useMutation(
    async (fontName) => {
      const response = await axios.patch('/api/customize', {
        headingFont: fontName,
        bodyFont: fontName,
        targetUserId,
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['targetUser', targetUserId]);
        signalIframe();
      },
    }
  );

  const handleFontSelect = async (fontName, isProFont) => {
    if (isProFont && !isPro) {
      setIsProModalOpen(true);
      return;
    }
    try {
      await toast.promise(mutateFonts.mutateAsync(fontName), {
        loading: 'Saving...',
        success: 'Saved',
        error: (err) => err?.response?.data?.error || 'Failed to save',
      });
      setSelectedFont(fontName);
    } catch {}
  };

  const toggleCategory = (categoryName) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">
            {allFonts.length} fonts {!isPro && <span className="text-amber-600">({proFonts.length} PRO)</span>}
          </p>
          {!isPro && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-xs text-gray-600 hover:text-gray-900"
            >
              {showAll ? 'Hide PRO' : 'Show PRO'}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {fontCategories.map((category) => {
            // Count free and pro fonts in this category
            const freeFontsInCategory = category.fonts.filter(f => !f.proOnly);
            const proFontsInCategory = category.fonts.filter(f => f.proOnly);
            
            // Show free fonts always, show pro fonts if user is pro OR showAll is true
            const categoryFonts = isPro 
              ? category.fonts 
              : showAll 
                ? category.fonts 
                : freeFontsInCategory;

            if (categoryFonts.length === 0) return null;

            const isExpanded = expandedCategories.includes(category.name);

            return (
              <div key={category.name}>
                <button
                  onClick={() => toggleCategory(category.name)}
                  className="w-full flex items-center justify-between py-1.5 text-left hover:bg-gray-50 rounded transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs w-6 text-center text-gray-400">
                      {category.icon}
                    </span>
                    <span className="text-xs font-medium text-gray-700">
                      {category.name}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      ({freeFontsInCategory.length})
                    </span>
                    {!isPro && proFontsInCategory.length > 0 && (
                      <span className="text-[10px] text-amber-600">
                        +{proFontsInCategory.length} PRO
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {categoryFonts.map((font) => (
                      <button
                        key={font.name}
                        onClick={() =>
                          handleFontSelect(font.name, font.proOnly)
                        }
                        className={`relative p-2 rounded-md border transition-all text-center ${
                          selectedFont === font.name
                            ? 'border-gray-900 bg-gray-50'
                            : 'border-gray-200 hover:border-gray-300'
                        } ${font.proOnly && !isPro ? 'opacity-60' : ''}`}
                      >
                        <span
                          className="text-base block mb-0.5"
                          style={{ fontFamily: `${font.name}, sans-serif` }}
                        >
                          Aa
                        </span>
                        <span className="text-[9px] text-gray-500 block truncate">
                          {font.name}
                        </span>
                        {selectedFont === font.name && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 bg-gray-900 rounded-full flex items-center justify-center">
                            <Check className="w-2 h-2 text-white" />
                          </div>
                        )}
                        {font.proOnly && !isPro && (
                          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] bg-gray-900 text-white px-1 py-0.5 rounded">
                            PRO
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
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
