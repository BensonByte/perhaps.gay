import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';

export default function Custom500() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(typeof window !== 'undefined' ? window.location.host : '');
  }, []);

  return (
    <>
      <Head>
        <title>{domain ? `${domain} | Server Error` : 'Server Error'}</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="p-8 text-center">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-sm text-gray-600 mb-6">
                We encountered an error on our end. Please try again in a
                moment.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => typeof window !== 'undefined' && window.location.reload()}
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try again
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Home className="w-4 h-4" />
                  Back to home
                </Link>
              </div>
            </div>
            <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-center text-gray-500">
                Still having trouble?{' '}
                <Link
                  href="/support"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  Contact support
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
