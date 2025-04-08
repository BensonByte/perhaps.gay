import { useState, useEffect } from 'react';
import { signIn } from 'next-auth/react';
import LoadingDots from '@/components/utils/loading-dots';
import Link from 'next/link';
import GoogleIcon from '@/components/utils/google-icon';
import GitHubIcon from '@/components/utils/github-icon';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft } from 'lucide-react';
import { trackEvent } from '@/lib/posthog';
import { motion, AnimatePresence } from 'framer-motion';

export default function Form({ type }) {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState('agreement');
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
    
    if (type === 'register' && (!agreedToTerms || !agreedToPrivacy || !agreedToDataSharing)) {
      toast.error('You must agree to all policies to continue.');
      trackEvent('signup_validation_error', { error: 'policies_not_accepted' });
      return;
    }
    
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

  const handleCheckAll = (checked) => {
    setAgreedToTerms(checked);
    setAgreedToPrivacy(checked);
    setAgreedToDataSharing(checked);
  };

  const canProceed = agreedToTerms && agreedToPrivacy && agreedToDataSharing;

  const proceedToRegistration = () => {
    if (canProceed) {
      setStep('registration');
    } else {
      toast.error('You must agree to all policies to continue.');
    }
  };

  return (
    <div className="flex flex-col space-y-4 bg-gray-50 px-4 py-8 sm:px-16">
      <AnimatePresence mode="wait">
        {type === 'register' && step === 'agreement' ? (
          <motion.div 
            className="space-y-4"
            key="agreement"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-xl font-bold text-center mb-2">Before you continue</h2>
            <p className="text-sm text-gray-600 text-center mb-4">
              Please review and accept our policies
            </p>
            
            <div className="space-y-4 border rounded-lg p-5 bg-white">
              <div className="flex items-center justify-between border-b pb-3">
                <span className="text-sm font-medium text-gray-900">Agreement to Policies</span>
                <button
                  type="button"
                  onClick={() => handleCheckAll(!agreedToTerms || !agreedToPrivacy || !agreedToDataSharing)}
                  className="text-xs text-gray-700 hover:text-black font-medium"
                >
                  {(!agreedToTerms || !agreedToPrivacy || !agreedToDataSharing) ? 'Check all' : 'Uncheck all'}
                </button>
              </div>
              
              <div className="space-y-5 pt-2">
                <div className="flex items-start">
                  <div 
                    className={`h-5 w-5 flex items-center justify-center rounded border ${
                      agreedToTerms 
                        ? 'bg-black border-black' 
                        : 'border-gray-300 bg-white'
                    } cursor-pointer transition-all duration-200`}
                    onClick={() => setAgreedToTerms(!agreedToTerms)}
                  >
                    {agreedToTerms && (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                        <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="sr-only"
                  />
                  <div className="ml-3">
                    <label htmlFor="terms" className="text-sm text-gray-600">
                      I agree to the{' '}
                      <Link href="/terms" className="text-gray-800 hover:text-black font-medium" target="_blank">
                        Terms of Service
                      </Link>
                    </label>
                  </div>
                </div>

                <div className="flex items-start">
                  <div 
                    className={`h-5 w-5 flex items-center justify-center rounded border ${
                      agreedToPrivacy 
                        ? 'bg-black border-black' 
                        : 'border-gray-300 bg-white'
                    } cursor-pointer transition-all duration-200`}
                    onClick={() => setAgreedToPrivacy(!agreedToPrivacy)}
                  >
                    {agreedToPrivacy && (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                        <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <input
                    id="privacy"
                    name="privacy"
                    type="checkbox"
                    checked={agreedToPrivacy}
                    onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                    className="sr-only"
                  />
                  <div className="ml-3">
                    <label htmlFor="privacy" className="text-sm text-gray-600">
                      I agree to the{' '}
                      <Link href="/privacy" className="text-gray-800 hover:text-black font-medium" target="_blank">
                        Privacy Policy
                      </Link>
                    </label>
                  </div>
                </div>

                <div className="flex items-start">
                  <div 
                    className={`h-5 w-5 flex items-center justify-center rounded border ${
                      agreedToDataSharing 
                        ? 'bg-black border-black' 
                        : 'border-gray-300 bg-white'
                    } cursor-pointer transition-all duration-200`}
                    onClick={() => setAgreedToDataSharing(!agreedToDataSharing)}
                  >
                    {agreedToDataSharing && (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                        <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <input
                    id="data-sharing"
                    name="data-sharing"
                    type="checkbox"
                    checked={agreedToDataSharing}
                    onChange={(e) => setAgreedToDataSharing(e.target.checked)}
                    className="sr-only"
                  />
                  <div className="ml-3">
                    <label htmlFor="data-sharing" className="text-sm text-gray-600">
                      I agree to the{' '}
                      <Link href="/data-sharing" className="text-gray-800 hover:text-black font-medium" target="_blank">
                        Data Sharing Policy
                      </Link>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            
            <button
              onClick={proceedToRegistration}
              disabled={!canProceed}
              className={`${
                !canProceed
                  ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                  : 'border-black bg-black text-white hover:bg-white hover:text-black'
              } flex h-10 w-full items-center justify-center rounded-md border text-sm transition-all focus:outline-none mt-4`}
            >
              Continue to Registration
            </button>

            <p className="text-center text-sm text-gray-600 mt-4">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-gray-800">
                Sign in
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="registration"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6" 
          >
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

            <div className="relative my-4">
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
            
            {type === 'login' ? (
              <p className="text-center text-sm text-gray-600 mt-6">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="font-semibold text-gray-800">
                  Sign up
                </Link>
              </p>
            ) : (
              <>
                <p className="text-center text-sm text-gray-600 mt-6">
                  Already have an account?{' '}
                  <Link href="/login" className="font-semibold text-gray-800">
                    Sign in
                  </Link>
                </p>
                <p className="text-center text-sm text-gray-600 mt-2">
                  <button 
                    type="button" 
                    onClick={() => setStep('agreement')}
                    className="font-semibold text-gray-800 hover:text-black flex items-center justify-center mx-auto"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to policies
                  </button>
                </p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
