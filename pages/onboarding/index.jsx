import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
  RESTRICTED_HANDLES,
  TRADEMARKED_HANDLES,
  PREMIUM_HANDLES,
} from '@/utils/constants';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Loader2 } from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Head from 'next/head';

export default function Onboarding() {
  const [isLoading, setIsLoading] = useState(false);
  const [handle, setHandle] = useState('');
  const [handleError, setHandleError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSkip, setShowSkip] = useState(false);
  const [domain, setDomain] = useState('');
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const generateSuggestions = (base) => {
    const clean = base.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 12);
    return [
      `${clean}${Math.floor(Math.random() * 99)}`,
      `${clean}_`,
      `the_${clean}`,
    ].slice(0, 3);
  };

  const validate = async (h) => {
    setSuggestions([]);
    if (!h) return setHandleError('Required'), false;
    if (!/^[a-zA-Z0-9_]+$/.test(h))
      return setHandleError('Letters, numbers, underscores only'), false;
    if (h.length < 3 || h.length > 30)
      return setHandleError('3-30 characters'), false;

    const lower = h.toLowerCase();
    if (
      [
        ...RESTRICTED_HANDLES,
        ...TRADEMARKED_HANDLES,
        ...PREMIUM_HANDLES,
      ].includes(lower)
    ) {
      setHandleError('Unavailable');
      setSuggestions(generateSuggestions(lower));
      return false;
    }

    try {
      const res = await axios.get(`/api/users/${lower}`);
      if (res.status === 200 && res.data.id !== currentUser?.id) {
        setHandleError('Taken');
        setSuggestions(generateSuggestions(lower));
        return false;
      }
    } catch (e) {
      if (e.response?.status === 404) return setHandleError(''), true;
      return setHandleError('Error'), false;
    }
    return true;
  };

  const mutation = useMutation(
    async ({ handle }) =>
      axios.patch('/api/edit', { handle: handle.toLowerCase() }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        router.push('/onboarding/welcome');
      },
      onError: () => toast.error('Failed'),
    }
  );

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (await validate(handle)) await mutation.mutateAsync({ handle });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Claim your handle – {domain}</title>
      </Head>

      <div className="min-h-screen bg-white flex flex-col">
        <header className="border-b border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-black" />
              <span className="text-sm font-medium text-gray-900">
                {domain}
              </span>
            </div>
            <button
              onClick={() => setShowSkip(true)}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Skip
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
          >
            <div className="mb-8">
              <h1 className="text-xl font-semibold text-gray-900">
                Claim your handle
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Choose a unique username for your profile URL.
              </p>
            </div>

            <form onSubmit={submit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Handle
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 text-sm text-gray-500 bg-gray-50 border border-r-0 border-gray-200 rounded-l-lg">
                    {domain}/
                  </span>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => {
                      setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''));
                      setHandleError('');
                      setSuggestions([]);
                    }}
                    placeholder="username"
                    className={`flex-1 min-w-0 px-3 py-2 text-sm border rounded-r-lg outline-none transition-colors ${
                      handleError
                        ? 'border-red-300 focus:border-red-400'
                        : 'border-gray-200 focus:border-gray-400'
                    }`}
                  />
                </div>
                {handleError && (
                  <p className="mt-1.5 text-sm text-red-600">{handleError}</p>
                )}
                {suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setHandle(s);
                          setHandleError('');
                          setSuggestions([]);
                        }}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !handle}
                className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Continue
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-4 text-xs text-gray-400 text-center">
              You can change this later in settings.
            </p>
          </motion.div>
        </main>

        <AlertDialog.Root open={showSkip} onOpenChange={setShowSkip}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg p-5 shadow-lg">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">
                Skip for now?
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-1.5 text-sm text-gray-500">
                Your handle will stay as @{currentUser?.handle}.
              </AlertDialog.Description>
              <div className="mt-4 flex justify-end gap-2">
                <AlertDialog.Cancel className="h-8 px-3 text-sm text-gray-600 hover:bg-gray-100 rounded-md">
                  Cancel
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={() => router.push('/admin')}
                  className="h-8 px-3 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-800"
                >
                  Skip
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </div>
    </>
  );
}
