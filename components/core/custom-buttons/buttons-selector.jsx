/* eslint-disable react-hooks/exhaustive-deps */
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { signalIframe } from '@/utils/helpers';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import { Check } from 'lucide-react';

const ButtonSelector = () => {
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const [buttonStyle, setButtonStyle] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const buttonFromDB = displayUser?.buttonStyle;
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedButton = buttonFromDB || localStorage.getItem('button-style');
    if (storedButton) setButtonStyle(storedButton);
  }, [buttonFromDB]);

  const mutateButtonStyle = useMutation(
    async (buttonCSS) => {
      await axios.patch('/api/customize', {
        buttonStyle: buttonCSS,
        targetUserId,
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['targetUser', targetUserId]);
        signalIframe();
        toast.success('Saved');
      },
      onError: (err) => {
        toast.error(err?.response?.data?.error || 'Failed to save');
        setButtonStyle(buttonFromDB || localStorage.getItem('button-style'));
      },
    }
  );

  const handleChangeBtn = async (buttonCSS, proOnly) => {
    if (proOnly && !displayUser?.hasPurchasedPro) {
      setIsProModalOpen(true);
      return;
    }
    setButtonStyle(buttonCSS);
    localStorage.setItem('button-style', buttonCSS);
    await mutateButtonStyle.mutateAsync(buttonCSS);
  };

  const buttonOptions = [
    {
      category: 'Standard',
      buttons: [
        {
          css: ' rounded-md',
          render: <div className="w-full h-7 bg-gray-900 rounded-md" />,
        },
        {
          css: ' rounded-full',
          render: <div className="w-full h-7 bg-gray-900 rounded-full" />,
        },
        {
          css: ' rounded-xl',
          render: <div className="w-full h-7 bg-gray-900 rounded-xl" />,
        },
      ],
    },
    {
      category: 'Outline',
      proOnly: true,
      buttons: [
        {
          css: 'rounded-md bg-transparent',
          render: (
            <div className="w-full h-7 border-2 border-gray-900 rounded-md" />
          ),
        },
        {
          css: 'rounded-full bg-transparent',
          render: (
            <div className="w-full h-7 border-2 border-gray-900 rounded-full" />
          ),
        },
        {
          css: 'rounded-xl bg-transparent',
          render: (
            <div className="w-full h-7 border-2 border-gray-900 rounded-xl" />
          ),
        },
      ],
    },
    {
      category: 'Shadow',
      proOnly: true,
      buttons: [
        {
          css: ' rounded-md shadow',
          render: (
            <div className="w-full h-7 border-2 border-gray-900 rounded-md shadow-[3px_3px_0_0_#1f2937]" />
          ),
        },
        {
          css: ' rounded-full shadow',
          render: (
            <div className="w-full h-7 border-2 border-gray-900 rounded-full shadow-[3px_3px_0_0_#1f2937]" />
          ),
        },
      ],
    },
  ];

  const displayedCategories = showAll
    ? buttonOptions
    : buttonOptions.filter((c) => !c.proOnly);

  return (
    <>
      <div className="border border-gray-200 rounded-lg bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">Button style</p>
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-gray-600 hover:text-gray-900"
          >
            {showAll ? 'Show less' : 'Show all'}
          </button>
        </div>
        <div className="space-y-4">
          {displayedCategories?.map(({ category, buttons, proOnly }) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs font-medium text-gray-700">{category}</p>
                {proOnly && (
                  <span className="text-[10px] bg-gray-900 text-white px-1.5 py-0.5 rounded">
                    PRO
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {buttons?.map(({ css, render }) => (
                  <button
                    key={css}
                    onClick={() => handleChangeBtn(css, proOnly)}
                    className={`relative p-2 rounded-md border transition-all ${
                      buttonStyle === css
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${
                      proOnly && !currentUser?.hasPurchasedPro
                        ? 'opacity-60'
                        : ''
                    }`}
                  >
                    {render}
                    {buttonStyle === css && (
                      <div className="absolute top-1 right-1 w-4 h-4 bg-gray-900 rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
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
