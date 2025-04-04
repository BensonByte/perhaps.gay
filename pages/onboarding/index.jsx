import { useCallback, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { TinyLoader } from '@/components/utils/tiny-loader';
import { useRouter } from 'next/router';
import Confetti from 'react-dom-confetti';
import Balancer from 'react-wrap-balancer';
import { RESTRICTED_HANDLES, TRADEMARKED_HANDLES, PREMIUM_HANDLES } from '@/utils/constants';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const Onboarding = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [handle, setHandle] = useState('');
  const [handleTaken, setHandleTaken] = useState(false);
  const [isExploding, setIsExploding] = useState(false);
  const [handleError, setHandleError] = useState('');
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const router = useRouter();

  useEffect(() => {
    if (currentUser?.handle) {
      setHandle(currentUser.handle);
    }
  }, [currentUser]);

  const validateHandle = async (handle) => {
    // Check if handle is empty
    if (!handle) {
      setHandleError('Handle is required');
      return false;
    }

    // Check handle format (alphanumeric and underscores only)
    if (!/^[a-zA-Z0-9_]+$/.test(handle)) {
      setHandleError('Handle can only contain letters, numbers, and underscores');
      return false;
    }

    // Check handle length
    if (handle.length < 3 || handle.length > 30) {
      setHandleError('Handle must be between 3 and 30 characters');
      return false;
    }

    const lowerHandle = handle.toLowerCase();

    // Check if handle is restricted
    if (RESTRICTED_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle is reserved for system use');
      return false;
    }

    // Check if handle is trademarked
    if (TRADEMARKED_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle represents a trademark');
      return false;
    }

    // Check if handle is premium
    if (PREMIUM_HANDLES.includes(lowerHandle)) {
      setHandleError('This handle is reserved for verified political figures');
      return false;
    }

    try {
      // Check if handle is already taken by another user
      const response = await axios.get(`/api/users/${lowerHandle}`);
      if (response.status === 200 && response.data.id !== currentUser?.id) {
        setHandleError('This handle is already taken');
        return false;
      }
    } catch (error) {
      // If we get a 404, the handle is available
      if (error.response?.status === 404) {
        setHandleError('');
        return true;
      }
      // For other errors, show a generic message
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
          router.push('/admin');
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
    setHandle(value);
    setHandleTaken(false);
    setHandleError('');
  };

  return (
    <>
      <div
        className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center 
       			[mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat"
      />
      <div className="absolute w-full flex min-h-full flex-1 flex-col justify-center px-6 py-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <div className="mx-auto h-[30px] w-[30px] bg-slate-900 rounded-full" />
          <h2 className="mt-4 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
            <Balancer>{currentUser?.handle ? 'Claim your unique handle' : 'Claim your unique handle'} ✨</Balancer>
          </h2>
        </div>
        <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-sm">
          <form onSubmit={handleAddHandle}>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="handle"
                  className="block text-sm font-medium leading-6 text-gray-700"
                >
                  {currentUser?.handle ? 'Type your handle' : 'Type your handle'}
                </label>
              </div>
              <div className="mt-2">
                <input
                  id="handle"
                  placeholder="ex: naruto"
                  onChange={handleOnChange}
                  type="text"
                  required
                  className="block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6"
                />
              </div>
              {handleError && (
                <p className="mt-1 text-sm text-red-500">
                  {handleError}
                </p>
              )}
              {handleTaken && (
                <p className="mt-1 text-sm text-red-500">
                  {handle} is not available
                </p>
              )}
            </div>

            <div className="mt-4">
              <button
                disabled={isLoading}
                type="submit"
                className="flex w-full justify-center rounded-md bg-slate-900 px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
              >
                {isLoading ? (
                  <>
                    <div className="flex justify-center w-[100px]">
                      <TinyLoader color="white" size={20} stroke={2} />
                    </div>
                  </>
                ) : (
                  <span className="text-md">{currentUser?.handle ? 'Update handle' : 'Submit'} 🚀</span>
                )}
              </button>
            </div>
            <div className="w-full hidden justify-center h-full lg:flex">
              <Confetti active={isExploding} config={config} />
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Onboarding;
