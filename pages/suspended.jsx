import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { AlertTriangle, ArrowLeft, Link2 } from 'lucide-react';

export default function SuspendedPage() {
  const router = useRouter();
  const { handle } = router.query;
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} | Account Suspended</title>
      </Head>

      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gray-900 rounded-lg flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-semibold text-sm">{domain}</span>
            </Link>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-sm"
          >
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>

              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Account Suspended
              </h1>

              {handle && (
                <p className="text-sm text-gray-600 mb-4">
                  @{handle}'s account has been suspended.
                </p>
              )}

              <p className="text-sm text-gray-500 mb-6">
                This account is currently suspended for violating our terms of
                service. If you believe this is a mistake, please contact
                support.
              </p>

              <div className="space-y-3">
                <Link
                  href="/appeals"
                  className="block w-full py-2.5 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Submit an Appeal
                </Link>
                <Link
                  href="/"
                  className="block w-full py-2.5 px-4 text-gray-600 text-sm font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  Return to Homepage
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
