import { useEffect, useState } from 'react';
import { themes } from '@/utils/themes';
import { CheckMark } from '@/components/utils/checkmark';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const ThemesPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const [showAllThemes, setShowAllThemes] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const themeFromDB = currentUser?.themePalette.name;

  const freeThemes = themes.filter(theme => !theme.proOnly).slice(0, 2); // Only Light and Dark
  const proThemes = themes.filter(theme => theme.proOnly); // Black, Coffee, Forest, Ocean, Sunset

  const displayedThemes = showAllThemes ? [...freeThemes, ...proThemes] : freeThemes;

  const queryClient = useQueryClient();

  useEffect(() => {
    const storedTheme = themeFromDB || localStorage.getItem('selectedTheme') || 'Light';
    const theme = themes.find((t) => t.name === storedTheme);
    if (theme) {
      setSelectedTheme(theme);
    }
  }, [themeFromDB]);

  const mutateTheme = useMutation(
    async (theme) => {
      await axios.patch('/api/customize', {
        themePalette: theme,
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        signalIframe();
      },
    }
  );

  const handleThemeSelect = async (theme) => {
    if (theme.proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }
    
    await toast.promise(mutateTheme.mutateAsync(theme), {
      loading: 'Changing theme',
      success: 'New theme applied',
      error: 'An error occurred',
    });
    setSelectedTheme(theme);
    localStorage.setItem('selectedTheme', theme.name);
  };

  return (
    <>
      <div className="max-w-[640px] mx-auto my-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Themes</h3>
          <button
            onClick={() => setShowAllThemes(!showAllThemes)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            {showAllThemes ? 'Show less themes' : 'View all themes'}
          </button>
        </div>
        <div className="my-4 grid grid-cols-2 lg:grid-cols-3 rounded-2xl auto-rows-max gap-4 max-w-md md:gap-6 md:max-w-2xl lg:max-w-3xl p-4 mx-auto md:basis-3/5 w-full overflow-y-auto bg-white">
          {displayedThemes?.map((theme) => (
            <div
              key={theme.name}
              className={`rounded-2xl overflow-hidden cursor-pointer relative z-0 duration-200 w-full border-2 ${
                theme.proOnly && !currentUser?.hasPurchasedPro ? 'opacity-60 cursor-not-allowed' : ''
              } ${
                selectedTheme?.name === theme.name
                  ? 'border-[2.5px] border-blue-500'
                  : 'border-primary'
              }`}
              onClick={() => handleThemeSelect(theme)}
            >
              <div className="grid grid-cols-4 h-24 md:h-28">
                {theme.palette.map((color) => (
                  <div
                    key={color}
                    className="h-full"
                    style={{ background: color }}
                  />
                ))}
              </div>
              <span
                style={{ color: theme.palette[2] }}
                className="absolute top-2 left-2 z-10 text-xs text-base-content/80"
              >
                {theme.name}
              </span>
              {selectedTheme?.name === theme.name && (
                <span
                  style={{ color: theme.palette[0] }}
                  className="absolute top-2 right-2 z-10 text-xs text-base-content/80"
                >
                  <CheckMark />
                </span>
              )}
              {theme.proOnly && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                  PRO
                </div>
              )}
            </div>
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

export default ThemesPicker;
