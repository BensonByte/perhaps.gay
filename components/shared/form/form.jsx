import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import GoogleIcon from '@/components/utils/google-icon';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';

export default function Form({ type }) {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(type === 'register' ? 'agreement' : 'auth');
  const [provider, setProvider] = useState('');
  const [email, setEmail] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [agreedToDataSharing, setAgreedToDataSharing] = useState(false);
  const searchParams = useSearchParams();
  const next = searchParams?.get('next');

  useEffect(() => {
    const error = searchParams?.get('error');
    if (error) {
      if (error === 'EmailSignin') {
        toast.error('Something went wrong. Try signing in with Google.');
        trackEvent('signin_error', { provider: 'email', error });
      } else {
        toast.error(error);
        trackEvent('signin_error', { error });
      }
    }
  }, [searchParams]);

  const handleSignIn = (providerName, e) => {
    e?.preventDefault();

    if (
      type === 'register' &&
      (!agreedToTerms || !agreedToPrivacy || !agreedToDataSharing)
    ) {
      toast.error('Please agree to all policies');
      return;
    }

    setIsLoading(true);
    setProvider(providerName);
    trackEvent('signin_attempt', { provider: providerName });

    if (providerName === 'email') {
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

  const canProceed = agreedToTerms && agreedToPrivacy && agreedToDataSharing;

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
            </Link>
          </Checkbox>
          <Checkbox
            checked={agreedToDataSharing}
            onChange={setAgreedToDataSharing}
          >
            I agree to the{' '}
            <Link
              href="/data-sharing"
              target="_blank"
              className="text-gray-900 underline underline-offset-2 hover:no-underline"
            >
              Data Sharing Policy
            </Link>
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

        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-11 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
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

      <button
        onClick={() => handleSignIn('google')}
        disabled={isLoading}
        className="w-full h-11 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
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
