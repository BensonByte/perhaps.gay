import { useEffect, useState } from 'react';
import { themes, themeCategories, getThemesByCategory } from '@/utils/themes';
import { Check, ChevronDown } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import ThemeDesigner from './theme-designer';

const ThemesPicker = () => {
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId, effectiveUserId } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showDesigner, setShowDesigner] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(['basics']);

  const themeFromDB = displayUser?.themePalette?.name;
  const isPro = displayUser?.hasPurchasedPro;

  const freeThemes = themes.filter((theme) => !theme.proOnly);
  const proThemes = themes.filter((theme) => theme.proOnly);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedTheme =
      themeFromDB || localStorage.getItem('selectedTheme') || 'Light';
    const theme = themes.find((t) => t.name === storedTheme);
    if (theme) setSelectedTheme(theme);
    if (displayUser?.themePalette && !theme) {
      setSelectedTheme(displayUser.themePalette);
    }
  }, [themeFromDB, displayUser]);

  const mutateTheme = useMutation(
    async (theme) => {
      const response = await axios.patch('/api/customize', {
        themePalette: JSON.stringify(theme),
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

  const handleThemeSelect = async (theme) => {
    if (theme.proOnly && !isPro) {
      setIsProModalOpen(true);
      return;
    }
    try {
      await toast.promise(mutateTheme.mutateAsync(theme), {
        loading: 'Saving...',
        success: 'Saved',
        error: (err) => err?.response?.data?.error || 'Failed to save',
      });
      setSelectedTheme(theme);
      localStorage.setItem('selectedTheme', theme.name);
    } catch {}
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  return (
    <>
      <div className="space-y-3">
        {/* Toggle Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowDesigner(false)}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-md border transition-all ${
              !showDesigner
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Browse Themes
          </button>
          <button
            onClick={() => setShowDesigner(true)}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-md border transition-all flex items-center justify-center gap-1.5 ${
              showDesigner
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            Create Custom
            {!isPro && (
              <span className="text-[9px] bg-amber-400 text-amber-900 px-1 py-0.5 rounded">
                PRO
              </span>
            )}
          </button>
        </div>

        {showDesigner ? (
          <ThemeDesigner />
        ) : (
          <div className="border border-gray-200 rounded-lg bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-500">
                {isPro ? themes.length : freeThemes.length} themes
              </p>
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-xs text-gray-600 hover:text-gray-900"
              >
                {showAll ? (
                  'Show less'
                ) : (
                  <>
                    {isPro ? (
                      'Show all'
                    ) : (
                      <span className="text-amber-600 font-medium">
                        +{proThemes.length} PRO
                      </span>
                    )}
                  </>
                )}
              </button>
            </div>

            {/* Categorized View */}
            <div className="space-y-3">
              {themeCategories.map((category) => {
                const categoryThemes = getThemesByCategory(category.id);
                const filteredThemes = showAll
                  ? categoryThemes
                  : categoryThemes.filter((t) => !t.proOnly || isPro);

                if (filteredThemes.length === 0) return null;

                const isExpanded = expandedCategories.includes(category.id);

                return (
                  <div key={category.id}>
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full flex items-center justify-between py-1.5 text-left hover:bg-gray-50 rounded transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs">{category.icon}</span>
                        <span className="text-xs font-medium text-gray-700">
                          {category.name}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          ({filteredThemes.length})
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isExpanded && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
                        {filteredThemes.map((theme) => (
                          <button
                            key={theme.name}
                            onClick={() => handleThemeSelect(theme)}
                            className={`relative rounded-md overflow-hidden border transition-all ${
                              selectedTheme?.name === theme.name
                                ? 'border-gray-900 ring-1 ring-gray-900'
                                : 'border-gray-200 hover:border-gray-300'
                            } ${
                              theme.proOnly && !isPro ? 'opacity-60' : ''
                            }`}
                            title={theme.name}
                          >
                            <div className="grid grid-cols-4 h-10">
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
                              {theme.proOnly && !isPro && (
                                <span className="text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded">
                                  PRO
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default ThemesPicker;
