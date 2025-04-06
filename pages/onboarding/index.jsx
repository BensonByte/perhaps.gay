import { useCallback, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { TinyLoader } from '@/components/utils/tiny-loader';
import { useRouter } from 'next/router';
import Confetti from 'react-dom-confetti';
import Balancer from 'react-wrap-balancer';
import { motion } from 'framer-motion';
import { RESTRICTED_HANDLES, TRADEMARKED_HANDLES, PREMIUM_HANDLES } from '@/utils/constants';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import { ChevronRight } from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import CustomAlert from '@/components/shared/alerts/custom-alert';
import Head from 'next/head';

const Onboarding = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [handle, setHandle] = useState('');
  const [handleTaken, setHandleTaken] = useState(false);
  const [isExploding, setIsExploding] = useState(false);
  const [handleError, setHandleError] = useState('');
  const [handleSuggestions, setHandleSuggestions] = useState([]);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isConfirmSkipOpen, setIsConfirmSkipOpen] = useState(false);
  const [domain, setDomain] = useState('');
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const router = useRouter();

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (currentUser?.handle) {
    }
  }, [currentUser]);

  const generateHandleSuggestions = (baseHandle) => {
    const suggestions = new Set();
    const cleanHandle = baseHandle.replace(/[^a-zA-Z0-9_]/g, '');
    const maxBaseLength = 10;
    const truncatedHandle = cleanHandle.slice(0, maxBaseLength);

    const variations = [
      `${truncatedHandle}${Math.floor(Math.random() * 100)}`,
      `${truncatedHandle}_${Math.floor(Math.random() * 100)}`,
    ];

    if (currentUser?.name) {
      const userName = currentUser.name.toLowerCase()
        .replace(/[^a-zA-Z0-9_]/g, '')
        .slice(0, 8);
      variations.push(
        `${userName}${Math.floor(Math.random() * 100)}`,
        `${truncatedHandle}_${userName.slice(0, 4)}`
      );
    }

    if (currentUser?.email) {
      const emailPrefix = currentUser.email.split('@')[0]
        .replace(/[^a-zA-Z0-9_]/g, '')
        .slice(0, 8);
      variations.push(
        `${emailPrefix}${Math.floor(Math.random() * 100)}`
      );
    }

    variations
      .sort(() => Math.random() - 0.5)
      .forEach(suggestion => {
        if (suggestion !== currentUser?.handle && suggestions.size < 3) {
          suggestions.add(suggestion);
        }
      });

    while (suggestions.size < 3) {
      const randomNum = Math.floor(Math.random() * 100);
      const suggestion = `${truncatedHandle}${randomNum}`;
      if (suggestion !== currentUser?.handle) {
        suggestions.add(suggestion);
      }
    }

    return Array.from(suggestions);
  };

  const validateHandle = async (handle) => {
    setHandleSuggestions([]);

    if (!handle) {
      setHandleError('Handle is required');
      return false;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(handle)) {
      setHandleError('Handle can only contain letters, numbers, and underscores');
      return false;
    }

    if (handle.length < 3 || handle.length > 30) {
      setHandleError('Handle must be between 3 and 30 characters');
      return false;
    }

    const lowerHandle = handle.toLowerCase();

    if (RESTRICTED_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle is reserved for system use');
      setHandleSuggestions(generateHandleSuggestions(lowerHandle));
      return false;
    }

    if (TRADEMARKED_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle represents a trademark');
      setHandleSuggestions(generateHandleSuggestions(lowerHandle));
      return false;
    }

    if (PREMIUM_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle is reserved for verified political figures');
      setHandleSuggestions(generateHandleSuggestions(lowerHandle));
      return false;
    }

    try {
      const response = await axios.get(`/api/users/${lowerHandle}`);
      if (response.status === 200 && response.data.id !== currentUser?.id) {
        setHandleError('This handle is already taken');
        setHandleSuggestions(generateHandleSuggestions(lowerHandle));
        return false;
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setHandleError('');
        return true;
      }
      setHandleError('Error checking handle availability');
      return false;
    }

    return true;
  };

  const editMutation = useMutation(
    async ({ handle }) => {
      await axios.patch('/api/edit', {
        handle: handle.toLowerCase()
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        setIsExploding(true);
        setTimeout(() => {
          router.push('/onboarding/welcome');
        }, 1000);
      },
      onError: () => {
        toast.error('Failed to update handle');
      }
    }
  );

  const handleAddHandle = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (await validateHandle(handle)) {
        await editMutation.mutateAsync({ handle });
      }
    } catch (error) {
      toast.error('Failed to update handle');
    } finally {
      setIsLoading(false);
    }
  };

  const config = {
    angle: '109',
    spread: '284',
    startVelocity: 40,
    elementCount: '113',
    dragFriction: '0.19',
    duration: '4080',
    stagger: 3,
    width: '10px',
    height: '10px',
    perspective: '500px',
    colors: ['#a864fd', '#29cdff', '#78ff44', '#ff718d', '#fdff6a'],
  };

  const handleOnChange = (event) => {
    const value = event.target.value;
    const cleanValue = value.replace(/[^a-zA-Z0-9_]/g, '');
    setHandle(cleanValue);
    setHandleTaken(false);
    setHandleError('');
    setHandleSuggestions([]);
  };

  return (
    <>
      <Head>
        <title>{domain} | Get Started</title>
      </Head>
      <div className="relative min-h-screen">
        <AlertDialog.Root open={isConfirmSkipOpen} onOpenChange={setIsConfirmSkipOpen}>
          <div
            className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center 
                  [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat"
          />
          
          {/* Skip Button */}
          <div className="fixed top-4 right-4 sm:top-8 sm:right-8 z-50">
            <AlertDialog.Trigger asChild>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-sm text-gray-500 hover:text-gray-800 transition-colors duration-200 flex items-center gap-1"
              >
                Skip to Dashboard
                <ChevronRight className="w-3 h-3" />
              </motion.button>
            </AlertDialog.Trigger>
          </div>

          <CustomAlert
            title="Are you sure?"
            desc={<>Your handle will remain as <strong>@{currentUser?.handle || 'default'}</strong>. You can always change it later from your settings.</>}
            confirmMsg="I'm sure"
            action={() => router.push('/admin')}
            close={() => setIsConfirmSkipOpen(false)}
          />

          <div className="absolute inset-0 flex items-center justify-center px-6 py-12">
            <div className="w-full max-w-sm">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <motion.div 
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="mx-auto h-[30px] w-[30px] bg-slate-900 rounded-full" 
                />
                <motion.h2 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mt-4 text-2xl font-bold leading-9 tracking-tight text-gray-900"
                >
                  <Balancer>{currentUser?.handle ? 'Claim your unique handle' : 'Claim your unique handle'} ✨</Balancer>
                </motion.h2>
              </motion.div>

              <div className="mt-4">
                <form onSubmit={handleAddHandle}>
                  <div className="space-y-6">
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="flex items-center justify-between"
                    >
                      <label
                        htmlFor="handle"
                        className="block text-sm font-medium leading-6 text-gray-700"
                      >
                        {currentUser?.handle ? 'Type your handle' : 'Type your handle'}
                      </label>
                    </motion.div>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="mt-2"
                    >
                      <input
                        id="handle"
                        placeholder="ex: naruto"
                        onChange={handleOnChange}
                        value={handle}
                        type="text"
                        required
                        className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                      />
                    </motion.div>

                    {/* Handle error and suggestions */}
                    {handleError && (
                      <motion.p 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mt-1 text-sm text-red-500"
                      >
                        {handleError}
                      </motion.p>
                    )}

                    {handleSuggestions.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4"
                      >
                        <p className="text-sm text-gray-600 mb-3">
                          Try these available handles instead:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {handleSuggestions.map((suggestion, index) => (
                            <motion.button
                              key={suggestion}
                              type="button"
                              onClick={() => {
                                setHandle(suggestion);
                                setHandleError('');
                                setHandleSuggestions([]);
                              }}
                              className={`px-3 py-1.5 text-sm bg-white border border-gray-200 text-gray-800 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm min-w-[100px] text-center ${
                                handle === suggestion ? 'bg-gray-50 border-gray-300' : ''
                              }`}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              {suggestion}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6"
                  >
                    <motion.button
                      disabled={isLoading}
                      type="submit"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex w-full justify-center rounded-md bg-slate-900 px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 transition-colors duration-200"
                    >
                      {isLoading ? (
                        <div className="flex justify-center w-[100px]">
                          <TinyLoader color="white" size={20} stroke={2} />
                        </div>
                      ) : (
                        <span className="text-md">Submit 🚀</span>
                      )}
                    </motion.button>
                  </motion.div>
                </form>

                <div className="w-full hidden justify-center h-full lg:flex">
                  <Confetti active={isExploding} config={config} />
                </div>
              </div>
            </div>
          </div>
        </AlertDialog.Root>

        <ProSubscriptionModal 
          isOpen={isProModalOpen}
          onClose={() => {
            setIsProModalOpen(false);
            router.push('/admin');
          }}
        />
      </div>
    </>
  );
};

export default Onboarding;