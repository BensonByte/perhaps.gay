import { useState, useEffect } from 'react';
import { RotateCcw, Check, Wand2 } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

// Predefined color harmonies for generating themes
const colorHarmonies = [
  { name: 'Ocean Breeze', colors: ['#E3F2FD', '#90CAF9', '#1565C0', '#0D47A1'] },
  { name: 'Forest Walk', colors: ['#E8F5E9', '#81C784', '#2E7D32', '#1B5E20'] },
  { name: 'Sunset Glow', colors: ['#FFF3E0', '#FFB74D', '#E65100', '#BF360C'] },
  { name: 'Berry Burst', colors: ['#FCE4EC', '#F06292', '#AD1457', '#880E4F'] },
  { name: 'Midnight', colors: ['#1A237E', '#283593', '#E8EAF6', '#7986CB'] },
  { name: 'Warm Sand', colors: ['#EFEBE9', '#BCAAA4', '#5D4037', '#3E2723'] },
  { name: 'Purple Haze', colors: ['#EDE7F6', '#B39DDB', '#512DA8', '#311B92'] },
  { name: 'Minty Fresh', colors: ['#E0F2F1', '#80CBC4', '#00695C', '#004D40'] },
];

const ThemeDesigner = () => {
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [customTheme, setCustomTheme] = useState({
    name: 'My Custom Theme',
    palette: ['#FFFFFF', '#F5F5F5', '#1A1A1A', '#6366F1'],
  });

  // Color labels for user understanding
  const colorLabels = [
    { index: 0, label: 'Background', description: 'Page background' },
    { index: 1, label: 'Cards', description: 'Link cards' },
    { index: 2, label: 'Text', description: 'Text color' },
    { index: 3, label: 'Accent', description: 'Highlights' },
  ];

  // Check if user has Pro
  const isPro = currentUser?.hasPurchasedPro;

  // Load saved custom theme from user data
  useEffect(() => {
    if (currentUser?.themePalette) {
      const savedTheme = currentUser.themePalette;
      if (savedTheme.name === 'Custom' || savedTheme.name?.startsWith('My ')) {
        setCustomTheme(savedTheme);
      }
    }
  }, [currentUser]);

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

  const handleColorChange = (index, color) => {
    const newPalette = [...customTheme.palette];
    newPalette[index] = color;
    setCustomTheme({ ...customTheme, palette: newPalette });
  };

  const handleApplyTheme = async () => {
    if (!isPro) {
      setIsProModalOpen(true);
      return;
    }

    try {
      await toast.promise(mutateTheme.mutateAsync(customTheme), {
        loading: 'Saving...',
        success: 'Saved',
        error: 'Failed',
      });
    } catch (error) {
      console.error('Failed to apply theme:', error);
    }
  };

  const handleApplyHarmony = (harmony) => {
    setCustomTheme({
      name: harmony.name,
      palette: harmony.colors,
    });
  };

  const handleRandomize = () => {
    const randomHarmony =
      colorHarmonies[Math.floor(Math.random() * colorHarmonies.length)];
    setCustomTheme({
      name: randomHarmony.name,
      palette: randomHarmony.colors,
    });
  };

  const handleReset = () => {
    setCustomTheme({
      name: 'My Custom Theme',
      palette: ['#FFFFFF', '#F5F5F5', '#1A1A1A', '#6366F1'],
    });
  };

  // Calculate contrast for text visibility
  const getContrastColor = (hexColor) => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  };

  return (
    <>
      <div className="border border-gray-200 rounded-lg bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">Custom theme designer</p>
          {!isPro && (
            <span className="text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded">
              PRO
            </span>
          )}
        </div>

        {/* Preview */}
        <div
          className="rounded-lg p-3 mb-4"
          style={{ backgroundColor: customTheme.palette[0] }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-full"
              style={{ backgroundColor: customTheme.palette[3] }}
            />
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: customTheme.palette[2] }}
              >
                Preview
              </p>
              <p
                className="text-[10px] opacity-70"
                style={{ color: customTheme.palette[2] }}
              >
                @username
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div
              className="rounded-md p-2 text-center text-xs font-medium"
              style={{
                backgroundColor: customTheme.palette[1],
                color: customTheme.palette[2],
              }}
            >
              Link Button
            </div>
            <div
              className="rounded-md p-2 text-center text-xs font-medium"
              style={{
                backgroundColor: customTheme.palette[3],
                color: getContrastColor(customTheme.palette[3]),
              }}
            >
              Accent Button
            </div>
          </div>
        </div>

        {/* Color Pickers */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {colorLabels.map(({ index, label, description }) => (
            <div key={index}>
              <label className="text-[10px] text-gray-500 block mb-1">
                {label}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={customTheme.palette[index]}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border border-gray-200"
                />
                <input
                  type="text"
                  value={customTheme.palette[index]}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  className="flex-1 px-2 py-1 text-[10px] font-mono border border-gray-200 rounded focus:border-gray-400 outline-none uppercase"
                  maxLength={7}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Quick Palettes */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-gray-500">Quick palettes</p>
            <div className="flex gap-1">
              <button
                onClick={handleRandomize}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                title="Randomize"
              >
                <Wand2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleReset}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {colorHarmonies.map((harmony) => (
              <button
                key={harmony.name}
                onClick={() => handleApplyHarmony(harmony)}
                className={`rounded border transition-all ${
                  customTheme.name === harmony.name
                    ? 'border-gray-900 ring-1 ring-gray-900'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                title={harmony.name}
              >
                <div className="grid grid-cols-4 h-6 rounded overflow-hidden">
                  {harmony.colors.map((color, i) => (
                    <div key={i} style={{ backgroundColor: color }} />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Theme Name */}
        <div className="mb-4">
          <label className="text-[10px] text-gray-500 block mb-1">
            Theme name
          </label>
          <input
            type="text"
            value={customTheme.name}
            onChange={(e) =>
              setCustomTheme({ ...customTheme, name: e.target.value })
            }
            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:border-gray-400 outline-none"
            placeholder="My Custom Theme"
            maxLength={30}
          />
        </div>

        {/* Apply Button */}
        <button
          onClick={handleApplyTheme}
          disabled={mutateTheme.isLoading}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
            isPro
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {mutateTheme.isLoading ? (
            'Saving...'
          ) : isPro ? (
            <>
              <Check className="w-4 h-4" />
              Apply Theme
            </>
          ) : (
            'Unlock with Pro'
          )}
        </button>
      </div>

      <ProSubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
      />
    </>
  );
};

export default ThemeDesigner;
