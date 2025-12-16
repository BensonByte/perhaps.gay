import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import GoogleIcon from '@/components/utils/google-icon';
import DiscordIcon from '@/components/utils/discord-icon';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft, Check, Loader2, Clock } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';

const LAST_PROVIDER_KEY = 'lastUsedProvider';

// Helper to get relative time
const getRelativeTime = (timestamp) => {
  if (!timestamp) return null;
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return null; // Don't show if older than a week
};

export default function Form({ type }) {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(type === 'register' ? 'agreement' : 'auth');
  const [provider, setProvider] = useState('');
  const [email, setEmail] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [lastUsed, setLastUsed] = useState(null);
  const searchParams = useSearchParams();
  const next = searchParams?.get('next');

  // Load last used provider from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LAST_PROVIDER_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Only show if less than 30 days old
        if (parsed.timestamp && Date.now() - parsed.timestamp < 30 * 24 * 60 * 60 * 1000) {
          setLastUsed(parsed);
        }
      }
    } catch (e) {
      // Ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    const error = searchParams?.get('error');
    const message = searchParams?.get('message');
    
    if (error) {
      if (error === 'EmailSignin') {
        toast.error('Something went wrong. Try signing in with Google.');
        trackEvent('signin_error', { provider: 'email', error });
      } else if (error === 'NoAccount') {
        toast.error(message?.replace(/\+/g, ' ') || 'No account found. Please sign up first.');
        trackEvent('signin_error', { error: 'no_account' });
      } else {
        toast.error(error);
        trackEvent('signin_error', { error });
      }
    }
  }, [searchParams]);

  // Save last used provider to localStorage
  const saveLastUsedProvider = (providerName) => {
    try {
      localStorage.setItem(
        LAST_PROVIDER_KEY,
        JSON.stringify({ provider: providerName, timestamp: Date.now() })
      );
    } catch (e) {
      // Ignore localStorage errors
    }
  };

  const handleSignIn = async (providerName, e) => {
    e?.preventDefault();

    if (
      type === 'register' &&
      (!agreedToTerms || !agreedToPrivacy)
    ) {
      toast.error('Please agree to all policies');
      return;
    }

    setIsLoading(true);
    setProvider(providerName);
    saveLastUsedProvider(providerName);
    trackEvent('signin_attempt', { provider: providerName });

    // For login page with email, check if user exists first
    if (type === 'login' && providerName === 'email') {
      if (!email) {
        toast.error('Enter your email');
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/user-exists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();

        if (!data.exists) {
          toast.error('No account found. Please sign up first.');
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.error('Error checking user:', error);
        // Continue anyway if check fails
      }

      signIn('email', { email, ...(next ? { callbackUrl: next } : {}) });
    } else if (providerName === 'email') {
      if (!email) {
        toast.error('Enter your email');
        setIsLoading(false);
        return;
      }
      signIn('email', { email, ...(next ? { callbackUrl: next } : {}) });
    } else {
      signIn(providerName, { ...(next ? { callbackUrl: next } : {}) });
    }
  };

  const canProceed = agreedToTerms && agreedToPrivacy;
  const isLastUsed = (providerName) => lastUsed?.provider === providerName;
  const relativeTime = lastUsed ? getRelativeTime(lastUsed.timestamp) : null;

  // Last used badge component
  const LastUsedBadge = ({ show }) => {
    if (!show || !relativeTime) return null;
    return (
      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-gray-900 text-white text-[10px] font-medium rounded-full flex items-center gap-1 whitespace-nowrap shadow-sm z-10 pointer-events-none transition-all duration-200 group-hover:scale-105 group-hover:-top-3 group-hover:shadow-md">
        <Clock className="w-2.5 h-2.5" />
        Last used {relativeTime}
      </span>
    );
  };

  const Checkbox = ({ checked, onChange, children }) => (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-start gap-3 cursor-pointer group select-none"
    >
      <div
        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
          checked
            ? 'bg-gray-900 border-gray-900'
            : 'border-gray-300 group-hover:border-gray-400'
        }`}
      >
        {checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
      </div>
      <span className="text-sm text-gray-600 leading-relaxed group-hover:text-gray-900 transition-colors">
        {children}
      </span>
    </div>
  );

  // Agreement step for registration
  if (type === 'register' && step === 'agreement') {
    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <Checkbox checked={agreedToTerms} onChange={setAgreedToTerms}>
            I agree to the{' '}
            <Link
              href="/terms"
              target="_blank"
              className="text-gray-900 underline underline-offset-2 hover:no-underline"
            >
              Terms of Service
            </Link>
          </Checkbox>
          <Checkbox checked={agreedToPrivacy} onChange={setAgreedToPrivacy}>
            I agree to the{' '}
            <Link
              href="/privacy"
              target="_blank"
              className="text-gray-900 underline underline-offset-2 hover:no-underline"
            >
              Privacy Policy
            </Link>{' '}
          </Checkbox>
        </div>

        <button
          onClick={() => canProceed && setStep('auth')}
          disabled={!canProceed}
          className="w-full h-11 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Continue
        </button>
      </div>
    );
  }

  // Auth step
  return (
    <div className="space-y-4">
      {type === 'register' && (
        <button
          type="button"
          onClick={() => setStep('agreement')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to policies
        </button>
      )}

      <form onSubmit={(e) => handleSignIn('email', e)} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Email address
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="w-full h-11 px-4 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent disabled:opacity-50 transition-shadow"
          />
        </div>

        <div className="relative group">
          <LastUsedBadge show={isLastUsed('email')} />
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full h-11 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-all duration-200 ${
              isLastUsed('email') ? 'ring-2 ring-gray-900 ring-offset-2 hover:ring-offset-4' : ''
            }`}
          >
            {isLoading && provider === 'email' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Continue with Email
              </>
            )}
          </button>
        </div>
      </form>

      <div className="relative py-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-4 text-xs text-gray-400 uppercase tracking-wide">
            or
          </span>
        </div>
      </div>

      <div className="relative group">
        <LastUsedBadge show={isLastUsed('google')} />
        <button
          onClick={() => handleSignIn('google')}
          disabled={isLoading}
          className={`w-full h-11 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 flex items-center justify-center gap-2 transition-all duration-200 ${
            isLastUsed('google') ? 'ring-2 ring-gray-900 ring-offset-2 hover:ring-offset-4' : ''
          }`}
        >
          {isLoading && provider === 'google' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <GoogleIcon />
              Continue with Google
            </>
          )}
        </button>
      </div>

      <div className="relative group">
        <LastUsedBadge show={isLastUsed('discord')} />
        <button
          onClick={() => handleSignIn('discord')}
          disabled={isLoading}
          className={`w-full h-11 bg-[#5865F2] text-white text-sm font-medium rounded-lg hover:bg-[#4752C4] disabled:opacity-50 flex items-center justify-center gap-2 transition-all duration-200 ${
            isLastUsed('discord') ? 'ring-2 ring-[#5865F2] ring-offset-2 hover:ring-offset-4' : ''
          }`}
        >
          {isLoading && provider === 'discord' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <DiscordIcon />
              Continue with Discord
            </>
          )}
        </button>
      </div>

      {type === 'login' && (
        <p className="text-sm text-gray-500 text-center pt-2">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="text-gray-900 font-medium hover:underline"
          >
            Sign up
          </Link>
        </p>
      )}
    </div>
  );
}
