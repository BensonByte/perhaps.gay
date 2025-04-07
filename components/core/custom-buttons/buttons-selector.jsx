/* eslint-disable react-hooks/exhaustive-deps */
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';

const ButtonSelector = () => {
  const { data: currentUser } = useCurrentUser();
  const [buttonStyle, setButtonStyle] = useState(null);
  const [showAllButtons, setShowAllButtons] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const buttonFromDB = currentUser?.buttonStyle;

  const queryClient = useQueryClient();

  useEffect(() => {
    const storedButton = buttonFromDB || localStorage.getItem('button-style');
    if (storedButton) {
      setButtonStyle(storedButton);
    }
    getThemeStyles();
  }, [buttonFromDB]);

  const mutateButtonStyle = useMutation(
    async (buttonCSS) => {
      await axios.patch('/api/customize', {
        buttonStyle: buttonCSS,
        themePalette: currentUser?.themePalette
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        signalIframe();
        toast.success('Button style updated');
      },
      onError: (error) => {
        console.error('Error updating button style:', error);
        toast.error('Failed to update button style');
        // Revert to previous style on error
        setButtonStyle(buttonFromDB || localStorage.getItem('button-style'));
      }
    }
  );

  const handleChangeBtn = async (buttonCSS, proOnly) => {
    if (proOnly && !currentUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }

    try {
      setButtonStyle(buttonCSS);
      localStorage.setItem('button-style', buttonCSS);
      await mutateButtonStyle.mutateAsync(buttonCSS);
    } catch (error) {
      console.error('Error in handleChangeBtn:', error);
    }
  };

  const getThemeStyles = (css) => {
    if (buttonStyle === css) {
      return {
        border: '2px solid #a8aaa2',
        borderRadius: '0.735rem',
        padding: '7px',
        display: 'inline-flex',
        alignItems: 'center',
        transform: 'scale(0.9)',
        animation: 'zoomOut 0.3s',
      };
    }
  };

  const buttonOptions = [
    {
      category: 'Modern',
      buttonType: [
        {
          css: ' rounded-md',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-md" />
          ),
        },
        {
          css: ' rounded-full',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-full" />
          ),
        },
        {
          css: ' rounded-xl',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-xl" />
          ),
        }
      ],
    },
    {
      category: 'Fill',
      proOnly: true,
      buttonType: [
        {
          css: ' rounded-none',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none" />
          ),
        },
        {
          css: ' rounded-md',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-md" />
          ),
        },
        {
          css: ' rounded-full',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-full" />
          ),
        },
        {
          css: ' rounded-xl',
          button: (
            <button className="w-[180px] h-[36px] bg-black border-none rounded-xl" />
          ),
        }
      ],
    },
    {
      category: 'Transparent',
      proOnly: true,
      buttonType: [
        {
          css: 'rounded-none bg-transparent',
          button: <button className="w-[180px] h-[36px] border border-black" />,
        },
        {
          css: 'rounded-md bg-transparent',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-md" />
          ),
        },
        {
          css: 'rounded-full bg-transparent',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-full" />
          ),
        },
        {
          css: 'rounded-xl bg-transparent',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-xl" />
          ),
        }
      ],
    },
    {
      category: 'Hard shadow',
      proOnly: true,
      buttonType: [
        {
          css: ' rounded-none shadow',
          button: (
            <button className="w-[180px] h-[36px] border border-black shadow-[4px_4px_0_0_#000000]" />
          ),
        },
        {
          css: ' rounded-md shadow',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-md shadow-[4px_4px_0_0_#000000]" />
          ),
        },
        {
          css: ' rounded-full shadow',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-full shadow-[4px_4px_0_0_#000000]" />
          ),
        },
        {
          css: ' rounded-xl shadow',
          button: (
            <button className="w-[180px] h-[36px] border border-black rounded-xl shadow-[4px_4px_0_0_#000000]" />
          ),
        }
      ],
    },
    {
      category: 'Gradient',
      proOnly: true,
      buttonType: [
        {
          css: ' rounded-md gradient-blue',
          button: (
            <button className="w-[180px] h-[36px] border-none rounded-md bg-gradient-to-r from-blue-500 to-blue-700" />
          ),
        },
        {
          css: ' rounded-md gradient-purple',
          button: (
            <button className="w-[180px] h-[36px] border-none rounded-md bg-gradient-to-r from-purple-500 to-purple-700" />
          ),
        },
        {
          css: ' rounded-md gradient-sunset',
          button: (
            <button className="w-[180px] h-[36px] border-none rounded-md bg-gradient-to-r from-orange-500 to-pink-500" />
          ),
        }
      ],
    },
    {
      category: 'Glass',
      proOnly: true,
      buttonType: [
        {
          css: ' rounded-lg glass',
          button: (
            <button className="w-[180px] h-[36px] border border-white/20 rounded-lg bg-white/10 backdrop-blur-sm" />
          ),
        },
        {
          css: ' rounded-lg neon',
          button: (
            <button className="w-[180px] h-[36px] border-none rounded-lg bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          ),
        },
        {
          css: ' rounded-lg outline-glow',
          button: (
            <button className="w-[180px] h-[36px] border-2 border-blue-500 rounded-lg bg-transparent shadow-[0_0_10px_rgba(59,130,246,0.3)]" />
          ),
        }
      ],
    }
  ];

  const displayedCategories = showAllButtons 
    ? buttonOptions 
    : buttonOptions.filter(category => !category.proOnly);

  return (
    <>
      <div className="max-w-[640px] mx-auto my-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">Buttons</h3>
          <button
            onClick={() => setShowAllButtons(!showAllButtons)}
            className="text-sm text-gray-700 hover:text-gray-900 font-medium"
          >
            {showAllButtons ? 'Show less buttons' : 'View all buttons'}
          </button>
        </div>
        <div className="mt-4 rounded-2xl border bg-white p-4 w-full h-auto">
          {displayedCategories?.map(({ category, buttonType, proOnly }) => (
            <div key={category} className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-inherit">{category}</p>
                {proOnly && (
                  <span className="text-xs bg-gray-900 text-white px-2 py-0.5 rounded">
                    PRO
                  </span>
                )}
              </div>
              <div className="inline-grid w-full grid-cols-[repeat(auto-fit,_minmax(130px,_1fr))] gap-4">
                {buttonType?.map(({ css, button }) => (
                  <span
                    className={`inline-flex items-center relative ${proOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                    key={css}
                    onClick={() => handleChangeBtn(css, proOnly)}
                    style={getThemeStyles(css)}
                  >
                    {button}
                  </span>
                ))}
              </div>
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

export default ButtonSelector;
