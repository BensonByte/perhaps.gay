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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Welcome to PRO – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50/50">
        <header className="bg-white border-b border-gray-200/80">
          <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center">
              <div className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Sparkles className="w-7 h-7 text-blue-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Welcome to PRO!</h1>
              <p className="text-sm text-gray-500 mt-1.5 max-w-sm mx-auto">
                Thanks for your purchase. You now have access to all premium features.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mt-4">
              <h2 className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-3.5">You&apos;ve unlocked</h2>
              <div className="space-y-3">
                {[
                  '50+ premium themes',
                  'Custom backgrounds & fonts',
                  'Advanced analytics',
                  'Priority support',
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.07 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-5 h-5 bg-emerald-50 rounded-md flex items-center justify-center flex-shrink-0 border border-emerald-100">
                      <Check className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="text-sm text-gray-700">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <button
              onClick={() => router.push('/admin')}
              className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 mt-5 flex items-center justify-center gap-2 transition-colors shadow-sm"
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
