import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import useCurrentUser from '@/hooks/useCurrentUser';
import { Check, ExternalLink, Link2, ArrowRight, Loader2, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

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

  const copyLink = () => {
    navigator.clipboard.writeText(`${domain}/${currentUser?.handle}`);
    toast.success('Link copied!');
  };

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
        <title>You're all set! – {domain}</title>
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
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-5">
                <Check className="w-7 h-7 text-emerald-600" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 tracking-tight">You&apos;re all set!</h1>
              <p className="text-sm text-gray-500 mt-1.5">Your page is live and ready to share.</p>

              {currentUser?.handle && (
                <div className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1.5">Your page</p>
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      href={`/${currentUser.handle}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      {domain}/{currentUser.handle}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={copyLink}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 rounded-md transition-colors"
                      title="Copy link"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mt-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-3.5">Recommended next steps</h2>
              <div className="space-y-3">
                {[
                  'Add more links to your page',
                  'Share your page on social media',
                  'Track your analytics',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center flex-shrink-0 border border-blue-100">
                      <span className="text-xs text-blue-600 font-semibold">{i + 1}</span>
                    </div>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleContinue}
              className="w-full h-11 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 mt-5 flex items-center justify-center gap-2 transition-colors shadow-sm"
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
