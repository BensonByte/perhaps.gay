import Link from 'next/link';
import Image from 'next/image';
import {
  RESTRICTED_HANDLES,
  TRADEMARKED_HANDLES,
  PREMIUM_HANDLES,
} from '@/utils/constants';
import { Link2, ArrowRight } from 'lucide-react';

const NotFound = ({ handle }) => {
  const lowerHandle = handle?.toLowerCase();
  const isRestricted = RESTRICTED_HANDLES.includes(lowerHandle);
  const isTradeMarked = TRADEMARKED_HANDLES.includes(lowerHandle);
  const isPremium = PREMIUM_HANDLES.includes(lowerHandle);

  const getReservedMessage = () => {
    if (isRestricted) {
      return {
        title: 'Handle Unavailable',
        message: 'This handle is reserved and cannot be claimed.',
        footer: 'Reserved for early supporters.',
      };
    }
    if (isTradeMarked) {
      return {
        title: 'Handle Unavailable',
        message: 'This handle is protected and cannot be claimed.',
        footer: 'Registered trademark.',
      };
    }
    if (isPremium) {
      return {
        title: 'Handle Unavailable',
        message: 'This handle is reserved to prevent impersonation.',
        footer: 'Contact support for assistance.',
      };
    }
    return null;
  };

  const reservedStatus = getReservedMessage();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-8 text-center">
            {reservedStatus ? (
              <>
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Link2 className="w-5 h-5 text-gray-400" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  {reservedStatus.title}
                </h1>
                <p className="text-sm text-gray-600 mb-6">
                  {reservedStatus.message}
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Create Your Profile
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-xs text-gray-400 mt-4">
                  {reservedStatus.footer}
                </p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl">✨</span>
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  This handle is available!
                </h1>
                <p className="text-sm text-gray-600 mb-6">
                  Be the first to claim this unique handle and create your
                  personalized profile.
                </p>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Claim this handle
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
          <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
            <p className="text-xs text-center text-gray-500">
              By creating an account, you agree to our{' '}
              <Link
                href="/terms"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                Terms
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
