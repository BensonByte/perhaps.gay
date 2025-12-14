import { useEffect, useState } from 'react';
import { themes } from '@/utils/themes';
import { Check } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const ThemesPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const [showAll, setShowAll] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [proThemes, setProThemes] = useState([]);
  const themeFromDB = currentUser?.themePalette.name;

  const freeThemes = themes.filter((theme) => !theme.proOnly);

  useEffect(() => {
    const savedOrder = sessionStorage.getItem('proThemesOrder');
    if (savedOrder) {
      const orderMap = JSON.parse(savedOrder);
      const sortedThemes = [...themes.filter((theme) => theme.proOnly)].sort(
        (a, b) => orderMap[a.name] - orderMap[b.name]
      );
      setProThemes(sortedThemes);
    } else {
      const shuffled = [...themes.filter((theme) => theme.proOnly)].sort(
        () => Math.random() - 0.5
      );
      setProThemes(shuffled);
      const orderMap = {};
      shuffled.forEach((theme, i) => {
        orderMap[theme.name] = i;
      });
      sessionStorage.setItem('proThemesOrder', JSON.stringify(orderMap));
    }
  }, []);

  const displayedThemes = showAll ? [...freeThemes, ...proThemes] : freeThemes;
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedTheme =
      themeFromDB || localStorage.getItem('selectedTheme') || 'Light';
    const theme = themes.find((t) => t.name === storedTheme);
    if (theme) setSelectedTheme(theme);
  }, [themeFromDB]);

  const mutateTheme = useMutation(
    async (theme) => {
      const response = await axios.patch('/api/customize', {
        themePalette: JSON.stringify(theme),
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

  const handleThemeSelect = async (theme) => {
    if (theme.proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }
    try {
      await toast.promise(mutateTheme.mutateAsync(theme), {
        loading: 'Saving...',
        success: 'Saved',
        error: 'Failed',
      });
      setSelectedTheme(theme);
      localStorage.setItem('selectedTheme', theme.name);
    } catch {}
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">
            {displayedThemes.length} themes
          </p>
          {!currentUser?.hasPurchasedPro && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1"
            >
              {showAll ? (
                'Show less'
              ) : (
                <>
                  <span className="text-amber-600 font-medium">
                    +{proThemes.length} PRO
                  </span>
                </>
              )}
            </button>
          )}
          {currentUser?.hasPurchasedPro && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-xs text-gray-600 hover:text-gray-900"
            >
              {showAll ? 'Show less' : 'Show all'}
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {displayedThemes?.map((theme) => (
            <button
              key={theme.name}
              onClick={() => handleThemeSelect(theme)}
              className={`relative rounded-md overflow-hidden border transition-all ${
                selectedTheme?.name === theme.name
                  ? 'border-gray-900 ring-1 ring-gray-900'
                  : 'border-gray-200 hover:border-gray-300'
              } ${
                theme.proOnly && !currentUser?.hasPurchasedPro
                  ? 'opacity-60'
                  : ''
              }`}
            >
              <div className="grid grid-cols-4 h-12">
                {theme.palette.map((color, i) => (
                  <div key={i} style={{ background: color }} />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                {selectedTheme?.name === theme.name && (
                  <div className="w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
                {theme.proOnly && !currentUser?.hasPurchasedPro && (
                  <span className="text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded">
                    PRO
                  </span>
                )}
              </div>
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

export default ThemesPicker;
