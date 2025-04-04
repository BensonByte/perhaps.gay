import Link from 'next/link';
import { GridOverlay } from './grid-overlay';
import Image from 'next/image';
import Balancer from 'react-wrap-balancer';
import { RESTRICTED_HANDLES, TRADEMARKED_HANDLES, PREMIUM_HANDLES } from '@/utils/constants';

const NotFound = ({ handle }) => {
  // Check if handle is reserved
  const lowerHandle = handle?.toLowerCase();
  const isRestricted = RESTRICTED_HANDLES.includes(lowerHandle);
  const isTradeMarked = TRADEMARKED_HANDLES.includes(lowerHandle);
  const isPremium = PREMIUM_HANDLES.includes(lowerHandle);

  const getReservedMessage = () => {
    if (isRestricted) {
      return {
        title: "Notice",
        message: "This handle is currently unavailable. Please contact support for assistance.",
        footer: "This handle is reserved for our early supporters."
      };
    }
    if (isTradeMarked) {
      return {
        title: "Notice",
        message: "This handle is currently unavailable. Please contact support for assistance.",
        footer: "This handle is a registered trademark."
      };
    }
    if (isPremium) {
      return {
        title: "Notice",
        message: "This handle is currently unavailable. Please contact support for assistance.",
        footer: "This handle is reserved to avoid impersonation."
      };
    }
    return null;
  };

  const reservedStatus = getReservedMessage();

  return (
    <>
      <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] flex items-center justify-center">
        <div className="z-10 w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 shadow-xl">
          <div className="flex flex-col items-center justify-center space-y-3 border-b border-gray-200 bg-white px-4 py-6 pt-8 text-center sm:px-16">
            {reservedStatus ? (
              <>
                <h3 className="text-xl font-semibold text-gray-900">
                  <Balancer>{reservedStatus.title}</Balancer>
                </h3>
                <p className="text-sm text-gray-500">
                  <Balancer>{reservedStatus.message}</Balancer>
                </p>
                <Link
                  href="/"
                  className="group relative w-full rounded-lg bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-3 text-center text-sm font-medium text-white shadow-lg transition-all hover:from-slate-800 hover:to-slate-700 hover:shadow-xl"
                >
                  <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.15] to-transparent opacity-0 transition-opacity group-hover:opacity-100"></span>
                  Create Your Profile ✨
                </Link>
                <p className="text-xs text-gray-500">
                  <Balancer>{reservedStatus.footer}</Balancer>
                </p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-semibold">
                  <Balancer>This handle is available! ✨</Balancer>
                </h3>
                <Image 
                  src="/assets/not-found.png"
                  alt="Not found illustration"
                  width={200}
                  height={200}
                />
                <p className="text-sm text-gray-500">
                  <Balancer>
                    Be the first to claim this unique handle and create your personalized profile!
                  </Balancer>
                </p>
                <Link
                  href="/register"
                  className="group relative w-full rounded-lg bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-3 text-center text-sm font-medium text-white shadow-lg transition-all hover:from-slate-800 hover:to-slate-700 hover:shadow-xl"
                >
                  <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.15] to-transparent opacity-0 transition-opacity group-hover:opacity-100"></span>
                  Create Your Profile ✨
                </Link>
              </>
            )}
          </div>
            <div className="flex flex-col space-y-4 bg-gray-50 px-4 py-6 sm:px-16">
              <p className="text-center text-xs leading-relaxed text-gray-600">
                By creating an account, you acknowledge and agree to our{' '}
                <Link href="/terms" className="font-medium text-slate-900 hover:text-slate-700 underline-offset-2 hover:underline">
                  Terms of Service
                </Link>
                {' '}and{' '}
                <Link href="/privacy" className="font-medium text-slate-900 hover:text-slate-700 underline-offset-2 hover:underline">
                  Privacy Policy
                </Link>
              </p>
            </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;