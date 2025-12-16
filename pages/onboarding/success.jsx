import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import useCurrentUser from '@/hooks/useCurrentUser';
import { Check, Link2, ArrowRight, Loader2, Sparkles } from 'lucide-react';

export default function Success() {
  const router = useRouter();
  const { data: currentUser, isLoading } = useCurrentUser();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#2563eb', '#3b82f6', '#60a5fa', '#fbbf24'],
    });
  }, []);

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
        <title>Welcome to PRO – {domain}</title>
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
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <h1 className="text-lg font-semibold text-gray-900">Welcome to PRO!</h1>
              <p className="text-sm text-gray-500 mt-1">Thanks for your purchase. You now have access to all PRO features.</p>
            </div>

            {/* What's Unlocked */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 mt-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-3">You've unlocked</h2>
              <div className="space-y-2">
                {[
                  '50+ premium themes',
                  'Custom backgrounds & fonts',
                  'Advanced analytics',
                  'Priority support',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 bg-green-100 rounded flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="text-sm text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action */}
            <button
              onClick={() => router.push('/admin')}
              className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 mt-4 flex items-center justify-center gap-2"
            >
              Go to dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </main>
      </div>
    </>
  );
}
