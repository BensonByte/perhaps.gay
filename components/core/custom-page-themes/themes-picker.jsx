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
  const [proThemes, setProThemes] = useState([]);
  const themeFromDB = currentUser?.themePalette.name;

  // Get free themes (always at top)
  const freeThemes = themes.filter(theme => !theme.proOnly);

  // Get pro themes and shuffle them
  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  // Initialize pro themes with saved order or shuffle new order
  useEffect(() => {
    const savedOrder = sessionStorage.getItem('proThemesOrder');
    if (savedOrder) {
      // If we have a saved order, use it to sort the pro themes
      const orderMap = JSON.parse(savedOrder);
      const sortedThemes = [...themes.filter(theme => theme.proOnly)]
        .sort((a, b) => orderMap[a.name] - orderMap[b.name]);
      setProThemes(sortedThemes);
    } else {
      // If no saved order, create a new shuffled order
      const shuffledThemes = shuffleArray([...themes.filter(theme => theme.proOnly)]);
      setProThemes(shuffledThemes);
      // Save the order as a map of theme name to position
      const orderMap = {};
      shuffledThemes.forEach((theme, index) => {
        orderMap[theme.name] = index;
      });
      sessionStorage.setItem('proThemesOrder', JSON.stringify(orderMap));
    }
  }, []); // Only run on mount

  // Combine themes with free ones always at top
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
      const response = await axios.patch('/api/customize', {
        themePalette: JSON.stringify(theme)
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        signalIframe();
      },
      onError: (error) => {
        console.error('Error updating theme:', error);
        throw new Error(error.response?.data?.error || 'Failed to update theme');
      }
    }
  );

  const handleThemeSelect = async (theme) => {
    if (theme.proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }
    
    try {
      await toast.promise(mutateTheme.mutateAsync(theme), {
        loading: 'Changing theme...',
        success: 'Theme updated successfully',
        error: (err) => err.message || 'Failed to update theme'
      });
      setSelectedTheme(theme);
      localStorage.setItem('selectedTheme', theme.name);
    } catch (error) {
      console.error('Theme update error:', error);
    }
  };

  return (
    <>
      <div className="max-w-[640px] mx-auto my-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Themes</h3>
          <button
            onClick={() => setShowAllThemes(!showAllThemes)}
            className="text-sm text-gray-700 hover:text-gray-900 font-medium"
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
                  ? 'border-[2.5px] border-gray-900'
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
