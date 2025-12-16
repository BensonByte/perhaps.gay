import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RESTRICTED_HANDLES,
  TRADEMARKED_HANDLES,
  PREMIUM_HANDLES,
} from '@/utils/constants';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
  User,
  Camera,
  Link2,
} from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Head from 'next/head';
import { themes, getFreeThemes } from '@/utils/themes';

const STEPS = ['Username', 'Profile', 'Theme', 'Link'];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [domain, setDomain] = useState('');

  // Form state
  const [handle, setHandle] = useState('');
  const [handleError, setHandleError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState('');
  const [selectedTheme, setSelectedTheme] = useState(themes[0]);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  const fileInputRef = useRef(null);
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const queryClient = useQueryClient();
  const router = useRouter();
  const freeThemes = getFreeThemes();

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (currentUser?.name && !name) setName(currentUser.name);
    if (currentUser?.image && !image) setImage(currentUser.image);
  }, [currentUser]);

  // Validation
  const validateHandle = async (h) => {
    setSuggestions([]);
    if (!h) return setHandleError('Required'), false;
    if (!/^[a-zA-Z0-9_]+$/.test(h)) return setHandleError('Letters, numbers, underscores only'), false;
    if (h.length < 3 || h.length > 30) return setHandleError('3-30 characters'), false;

    const lower = h.toLowerCase();
    if ([...RESTRICTED_HANDLES, ...TRADEMARKED_HANDLES, ...PREMIUM_HANDLES].includes(lower)) {
      setHandleError('Unavailable');
      setSuggestions([`${lower}${Math.floor(Math.random() * 99)}`, `${lower}_`, `the_${lower}`]);
      return false;
    }

    try {
      const res = await axios.get(`/api/users/${lower}`);
      if (res.status === 200 && res.data.id !== currentUser?.id) {
        setHandleError('Taken');
        setSuggestions([`${lower}${Math.floor(Math.random() * 99)}`, `${lower}_`, `the_${lower}`]);
        return false;
      }
    } catch (e) {
      if (e.response?.status === 404) return setHandleError(''), true;
      return setHandleError('Error'), false;
    }
    return setHandleError(''), true;
  };

  const validateUrl = (url) => {
    if (!url) return true;
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Max 5MB');
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const saveAllData = async () => {
    setIsLoading(true);
    try {
      const editPayload = { handle: handle.toLowerCase() };
      if (name) editPayload.name = name;
      if (bio) editPayload.bio = bio;
      if (image) editPayload.image = image;
      await axios.patch('/api/edit', editPayload);

      if (selectedTheme) {
        await axios.patch('/api/customize', {
          themePalette: { name: selectedTheme.name, palette: selectedTheme.palette },
        });
      }

      if (linkUrl) {
        const normalizedUrl = linkUrl.startsWith('http') ? linkUrl : `https://${linkUrl}`;
        await axios.post('/api/links', { title: linkTitle || linkUrl, url: normalizedUrl });
      }

      queryClient.invalidateQueries('users');
      queryClient.invalidateQueries('currentUser');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || 'Something went wrong');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const next = async () => {
    if (step === 0 && !(await validateHandle(handle))) return;
    if (step === 3) {
      if (linkUrl && !validateUrl(linkUrl)) return setUrlError('Invalid URL');
      const success = await saveAllData();
      if (success) router.push('/onboarding/welcome');
    } else {
      setStep(step + 1);
    }
  };

  const back = () => step > 0 && setStep(step - 1);

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Get Started – {domain}</title>
      </Head>

      <div className="min-h-screen bg-[#f5f5f7]">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
            <button
              onClick={() => setShowSkip(true)}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Skip
            </button>
          </div>
        </header>

        {/* Progress */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-2xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-900">
                Step {step + 1} of {STEPS.length}
              </span>
              <span className="text-sm text-gray-500">{STEPS[step]}</span>
            </div>
            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <main className="max-w-2xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            {/* Step 0: Username */}
            {step === 0 && (
              <motion.div
                key="username"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-lg font-semibold text-gray-900">Choose your username</h1>
                  <p className="text-sm text-gray-500 mt-1">This will be your profile URL.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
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
                      placeholder="yourname"
                      className="flex-1 min-w-0 px-3 h-10 text-sm border border-gray-200 rounded-r-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    />
                  </div>
                  {handleError && <p className="mt-2 text-sm text-red-600">{handleError}</p>}
                  {suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="text-sm text-gray-500">Try:</span>
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          onClick={() => { setHandle(s); setHandleError(''); setSuggestions([]); }}
                          className="px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 1: Profile */}
            {step === 1 && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-lg font-semibold text-gray-900">Set up your profile</h1>
                  <p className="text-sm text-gray-500 mt-1">Tell visitors who you are.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                  {/* Avatar */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-gray-200 hover:border-blue-500 transition-colors"
                    >
                      {image ? (
                        <img src={image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                    <div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                      >
                        Upload photo
                      </button>
                      <p className="text-xs text-gray-500 mt-0.5">JPG, PNG. Max 5MB.</p>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      maxLength={50}
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bio <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="A short bio..."
                      rows={2}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                      maxLength={160}
                    />
                    <p className="text-xs text-gray-400 text-right mt-1">{bio.length}/160</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Theme */}
            {step === 2 && (
              <motion.div
                key="theme"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-lg font-semibold text-gray-900">Pick a theme</h1>
                  <p className="text-sm text-gray-500 mt-1">Set the look of your page.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-3 gap-3">
                    {freeThemes.map((theme) => {
                      const isSelected = selectedTheme?.name === theme.name;
                      const [bg, secondary, text] = theme.palette;
                      return (
                        <button
                          key={theme.name}
                          onClick={() => setSelectedTheme(theme)}
                          className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                            isSelected ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="absolute inset-0" style={{ backgroundColor: bg }}>
                            <div className="absolute inset-x-2 top-3">
                              <div className="w-6 h-6 rounded-full mx-auto mb-1.5" style={{ backgroundColor: secondary }} />
                              <div className="h-1 w-8 mx-auto rounded-full" style={{ backgroundColor: text, opacity: 0.4 }} />
                            </div>
                            <div className="absolute inset-x-2 bottom-3 space-y-1">
                              <div className="h-3 rounded" style={{ backgroundColor: secondary }} />
                              <div className="h-3 rounded" style={{ backgroundColor: secondary }} />
                            </div>
                          </div>
                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-sm text-gray-600 text-center mt-3">{selectedTheme?.name}</p>
                  {!currentUser?.hasPurchasedPro && (
                    <p className="text-xs text-gray-400 text-center mt-1">50+ more with PRO</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Link */}
            {step === 3 && (
              <motion.div
                key="link"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-lg font-semibold text-gray-900">Add your first link</h1>
                  <p className="text-sm text-gray-500 mt-1">Share something important.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      placeholder="e.g., My Instagram"
                      className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                    <input
                      type="text"
                      value={linkUrl}
                      onChange={(e) => { setLinkUrl(e.target.value); setUrlError(''); }}
                      placeholder="https://..."
                      className={`w-full h-10 px-3 text-sm border rounded-lg outline-none ${
                        urlError ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                      }`}
                    />
                    {urlError && <p className="mt-1 text-sm text-red-600">{urlError}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['Instagram', 'Twitter', 'YouTube', 'TikTok', 'LinkedIn'].map((l) => (
                      <button
                        key={l}
                        onClick={() => setLinkTitle(l)}
                        className="px-2.5 py-1 text-xs bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200"
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex items-center justify-between mt-6">
            {step > 0 ? (
              <button
                onClick={back}
                className="h-9 px-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}
            <button
              onClick={next}
              disabled={isLoading || (step === 0 && (!handle || handleError))}
              className="h-9 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {step === 3 ? (linkUrl ? 'Finish' : 'Skip & Finish') : 'Continue'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </main>

        {/* Skip Dialog */}
        <AlertDialog.Root open={showSkip} onOpenChange={setShowSkip}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg p-5 shadow-lg">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">Skip setup?</AlertDialog.Title>
              <AlertDialog.Description className="mt-1.5 text-sm text-gray-500">
                You can finish this later from settings.
              </AlertDialog.Description>
              <div className="mt-4 flex gap-2 justify-end">
                <AlertDialog.Cancel className="h-9 px-4 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                  Cancel
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={() => router.push('/admin')}
                  className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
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
