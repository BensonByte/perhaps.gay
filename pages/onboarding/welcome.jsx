import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import useCurrentUser from '@/hooks/useCurrentUser';
import { Check, ExternalLink, Link2, ArrowRight, Loader2 } from 'lucide-react';

export default function Welcome() {
  const router = useRouter();
  const { data: currentUser, isLoading } = useCurrentUser();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#2563eb', '#3b82f6', '#60a5fa'],
    });
  }, []);

  const handleContinue = () => {
    if (currentUser?.hasPurchasedPro) {
      router.push('/admin');
    } else {
      router.push('/onboarding/upgrade');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>You're all set! – {domain}</title>
      </Head>

      <div className="min-h-screen bg-[#f5f5f7]">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-2xl mx-auto px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Success Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <h1 className="text-lg font-semibold text-gray-900">You're all set!</h1>
              <p className="text-sm text-gray-500 mt-1">Your page is live and ready to share.</p>
              
              {currentUser?.handle && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Your page</p>
                  <Link
                    href={`/${currentUser.handle}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium text-sm mt-0.5"
                  >
                    {domain}/{currentUser.handle}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Next Steps */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mt-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">Next steps</h2>
              <div className="space-y-2">
                {[
                  'Add more links to your page',
                  'Share your page on social media',
                  'Track your analytics',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-5 h-5 bg-blue-50 rounded flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-blue-600 font-medium">{i + 1}</span>
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Action */}
            <button
              onClick={handleContinue}
              className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 mt-4 flex items-center justify-center gap-2"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </main>
      </div>
    </>
  );
}
