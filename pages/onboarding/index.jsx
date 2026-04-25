/* eslint-disable @next/next/no-img-element */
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
  Link2,
  AtSign,
  UserCircle,
  Palette,
  LinkIcon,
} from 'lucide-react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import Head from 'next/head';
import { themes, getFreeThemes } from '@/utils/themes';

const STEPS = [
  { key: 'username', label: 'Username', icon: AtSign },
  { key: 'profile', label: 'Profile', icon: UserCircle },
  { key: 'theme', label: 'Theme', icon: Palette },
  { key: 'link', label: 'Add Link', icon: LinkIcon },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [domain, setDomain] = useState('');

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

  // If they already completed all onboarding steps (handle, profile, theme; link is optional), skip to welcome
  useEffect(() => {
    if (userLoading || !currentUser) return;
    const hasHandle = currentUser.handle && !String(currentUser.handle).startsWith('user_');
    const hasProfile = !!(currentUser.name || currentUser.image);
    const hasTheme = !!(currentUser.themePalette && typeof currentUser.themePalette === 'string');
    if (hasHandle && hasProfile && hasTheme) {
      router.replace('/onboarding/welcome');
    }
  }, [currentUser, userLoading, router]);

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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Get Started – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50/50">
        <header className="bg-white border-b border-gray-200/80">
          <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
            <button
              onClick={() => setShowSkip(true)}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Skip for now
            </button>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6 py-10 sm:py-16">
          {/* Step indicator */}
          <div className="flex items-center justify-between mb-10">
            {STEPS.map((s, i) => {
              const StepIcon = s.icon;
              const isActive = i === step;
              const isCompleted = i < step;
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
                        isCompleted
                          ? 'bg-blue-600 text-white'
                          : isActive
                          ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <StepIcon className="w-4 h-4" />
                      )}
                    </div>
                    <span className={`text-[11px] mt-1.5 font-medium ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-px mx-3 mt-[-16px] transition-colors duration-200 ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />
                  )}
                </div>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="username"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Choose your username</h1>
                  <p className="text-sm text-gray-500 mt-1">This will be your unique profile URL.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3.5 text-sm text-gray-400 bg-gray-50 border border-r-0 border-gray-200 rounded-l-lg font-mono">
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
                      className="flex-1 min-w-0 px-3 h-10 text-sm border border-gray-200 rounded-r-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-shadow"
                      autoFocus
                    />
                  </div>
                  {handleError && <p className="mt-2.5 text-sm text-red-600">{handleError}</p>}
                  {suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="text-sm text-gray-400">Try:</span>
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          onClick={() => { setHandle(s); setHandleError(''); setSuggestions([]); }}
                          className="px-2.5 py-1 text-sm bg-gray-50 text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Set up your profile</h1>
                  <p className="text-sm text-gray-500 mt-1">Tell visitors who you are.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-5">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-200 hover:border-blue-400 transition-colors flex-shrink-0"
                    >
                      {image ? (
                        <img src={image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-gray-300" />
                      )}
                    </button>
                    <div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        Upload photo
                      </button>
                      <p className="text-xs text-gray-400 mt-0.5">JPG, PNG. Max 5MB.</p>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Display name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-shadow"
                      maxLength={50}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Bio <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="A short bio about you..."
                      rows={2}
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 resize-none transition-shadow"
                      maxLength={160}
                    />
                    <p className="text-xs text-gray-400 text-right mt-1">{bio.length}/160</p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="theme"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Pick a theme</h1>
                  <p className="text-sm text-gray-500 mt-1">Set the visual style of your page.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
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
                            <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center shadow-sm">
                              <Check className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-sm text-gray-600 text-center mt-4 font-medium">{selectedTheme?.name}</p>
                  {!currentUser?.hasPurchasedPro && (
                    <p className="text-xs text-gray-400 text-center mt-0.5">50+ more available with PRO</p>
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="link"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mb-6">
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Add your first link</h1>
                  <p className="text-sm text-gray-500 mt-1">Share something important with your audience.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
                    <input
                      type="text"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      placeholder="e.g., My Instagram"
                      className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">URL</label>
                    <input
                      type="text"
                      value={linkUrl}
                      onChange={(e) => { setLinkUrl(e.target.value); setUrlError(''); }}
                      placeholder="https://..."
                      className={`w-full h-10 px-3 text-sm border rounded-lg outline-none transition-shadow ${
                        urlError ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/10' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'
                      }`}
                    />
                    {urlError && <p className="mt-1.5 text-sm text-red-600">{urlError}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-2">Quick pick:</p>
                    <div className="flex flex-wrap gap-2">
                      {['Instagram', 'Twitter', 'YouTube', 'TikTok', 'LinkedIn'].map((l) => (
                        <button
                          key={l}
                          onClick={() => setLinkTitle(l)}
                          className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                            linkTitle === l
                              ? 'bg-blue-50 text-blue-600 border-blue-200'
                              : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex items-center justify-between mt-8">
            {step > 0 ? (
              <button
                onClick={back}
                className="h-10 px-4 text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1.5 transition-colors"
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
              className="h-11 px-6 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {step === 3 ? (linkUrl ? 'Finish setup' : 'Skip & finish') : 'Continue'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </main>

        {/* Skip Dialog */}
        <AlertDialog.Root open={showSkip} onOpenChange={setShowSkip}>
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
            <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-xl p-6 shadow-xl">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">Skip setup?</AlertDialog.Title>
              <AlertDialog.Description className="mt-1.5 text-sm text-gray-500">
                You can always finish setting up your profile later from settings.
              </AlertDialog.Description>
              <div className="mt-5 flex gap-2.5 justify-end">
                <AlertDialog.Cancel className="h-9 px-4 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  Cancel
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  onClick={() => router.push('/admin')}
                  className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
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
