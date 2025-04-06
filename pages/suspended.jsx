import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function SuspendedPage() {
  const router = useRouter();
  const { handle } = router.query;
  const [domain, setDomain] = useState('');

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} | Account Suspended</title>
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-xl p-8 text-center"
          >
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Account Suspended
            </h1>

            {handle && (
              <p className="text-gray-600 mb-6">
                @{handle}'s account has been suspended.
              </p>
            )}

            <p className="text-gray-500 text-sm">
              This account is currently suspended for violating our terms of service.
              If you believe this is a mistake, please contact support.
            </p>

            <div className="mt-8">
              <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                Return to Homepage
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
} 