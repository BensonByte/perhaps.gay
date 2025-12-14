import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Link2, Palette, BarChart3, ArrowRight } from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import Head from 'next/head';

export default function WelcomePage() {
  const router = useRouter();
  const { data: currentUser, isLoading } = useCurrentUser();
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (!isLoading && !currentUser?.hasPurchasedPro) {
    }
  }, [currentUser, isLoading, router]);

  if (isLoading) return null;

  const steps = [
    {
      icon: Link2,
      title: 'Add your links',
      desc: 'Social profiles, websites, and more',
    },
    { icon: Palette, title: 'Customize', desc: 'Themes, colors, and fonts' },
    {
      icon: BarChart3,
      title: 'Track analytics',
      desc: 'See who visits your page',
    },
  ];

  return (
    <>
      <Head>
        <title>Welcome – {domain}</title>
      </Head>

      <div className="min-h-screen bg-white flex flex-col">
        <header className="border-b border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-black" />
              <span className="text-sm font-medium text-gray-900">
                {domain}
              </span>
            </div>
            <button
              onClick={() => router.push('/admin')}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Skip
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
          >
            <div className="mb-6">
              <h1 className="text-xl font-semibold text-gray-900">
                You're all set
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Your page is ready at {domain}/@{currentUser?.handle}
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 mb-6">
              {steps.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-3"
                >
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center">
                    <step.icon className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <button
              onClick={() => router.push('/admin')}
              className="w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2"
            >
              Go to dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </main>
      </div>
    </>
  );
}
