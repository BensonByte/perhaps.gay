import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import LoadingDots from '@/components/utils/loading-dots';
import Link from 'next/link';
import GoogleIcon from '@/components/utils/google-icon';
import GitHubIcon from '@/components/utils/github-icon';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';

export default function Form({ type }) {
  const [isLoading, setIsLoading] = useState(false);
  const [provider, setProvider] = useState('');
  const [email, setEmail] = useState('');
  const searchParams = useSearchParams();
  const next = searchParams?.get('next');

  useEffect(() => {
    const error = searchParams?.get('error');
    if (error) {
      if (error === 'EmailSignin') {
        toast.error('Uh oh, something went wrong.', { duration: 5000 });
        toast(
          (t) => (
            <span>
              You can also try signing in with Google or{' '}
              <Link
                href="/support"
                className="underline font-medium"
                onClick={() => toast.dismiss(t.id)}
              >
                contact support
              </Link>
            </span>
          ),
          {
            duration: 5000,
            icon: '💡',
            style: {
              background: 'white',
              color: '#1E40AF',
              border: '1px solid #BFDBFE',
            },
          }
        );
        trackEvent('signin_error', { provider: 'email', error });
      } else {
        toast.error(error);
        trackEvent('signin_error', { error });
      }
    }
  }, [searchParams]);

  const handleSignIn = (providerName, e) => {
    e?.preventDefault();
    setIsLoading(true);
    setProvider(providerName);

    trackEvent('signin_attempt', { provider: providerName });

    if (providerName === 'email') {
      if (!email) {
        toast.error('Please enter your email address');
        setIsLoading(false);
        trackEvent('signin_validation_error', { error: 'missing_email' });
        return;
      }
      signIn('email', {
        email,
        ...(next && next.length > 0 ? { callbackUrl: next } : {}),
      });
    } else {
      signIn(providerName, {
        ...(next && next.length > 0 ? { callbackUrl: next } : {}),
      });
    }
  };

  return (
    <div className="flex flex-col space-y-4 bg-gray-50 px-4 py-8 sm:px-16">
      <form onSubmit={(e) => handleSignIn('email', e)} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="mt-1 block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-black focus:outline-none focus:ring-black sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className={`${
            isLoading && provider === 'email'
              ? 'cursor-not-allowed border-gray-200 bg-gray-100'
              : 'border-black bg-black text-white hover:bg-white hover:text-black'
          } flex h-10 w-full items-center justify-center rounded-md border text-sm transition-all focus:outline-none`}
        >
          {isLoading && provider === 'email' ? (
            <LoadingDots color="#808080" />
          ) : (
            <p className="flex gap-2 items-center font-semibold">
              <Mail className="w-5 h-5" /> Continue with Email
            </p>
          )}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-gray-50 px-2 text-gray-500">
            Or continue with
          </span>
        </div>
      </div>

      <button
        disabled={isLoading}
        onClick={() => handleSignIn('google')}
        className={`${
          isLoading && provider === 'google'
            ? 'cursor-not-allowed border-gray-200 bg-gray-100'
            : 'border-black bg-black text-white hover:bg-white hover:text-black'
        } flex h-10 w-full items-center justify-center rounded-md border text-sm transition-all focus:outline-none`}
      >
        {isLoading && provider === 'google' ? (
          <LoadingDots color="#808080" />
        ) : (
          <p className="flex gap-2 items-center font-semibold">
            <GoogleIcon /> Continue with Google
          </p>
        )}
      </button>

      <button
        disabled={true}
        className="flex h-10 w-full items-center justify-center rounded-md border text-sm transition-all focus:outline-none cursor-not-allowed border-gray-200 bg-gray-100 opacity-50 blur-[0.5px]"
      >
        <p className="flex gap-2 items-center font-semibold">
          <GitHubIcon /> Continue with GitHub
        </p>
      </button>

      {type === 'login' ? (
        <p className="text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-gray-800">
            Sign up
          </Link>
        </p>
      ) : (
        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-gray-800">
            Sign in
          </Link>
        </p>
      )}
    </div>
  );
}
