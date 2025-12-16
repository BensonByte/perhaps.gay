import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, AlertCircle } from 'lucide-react';

export default function PrivacyV1() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>Privacy Policy (Archived v1.0) | {domain}</title>
      </Head>

      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/privacy"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Current Version</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gray-900 rounded-lg flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">{domain}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Archived Notice */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-8 flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-amber-800 font-semibold">
              Archived Version
            </p>
            <p className="text-sm text-amber-700 mt-1">
              This is an archived version of our Privacy Policy. The current version is available at{' '}
              <Link href="/privacy" className="underline">
                /privacy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap gap-3 text-sm text-gray-500">
            <span>Version 1.0</span>
            <span>•</span>
            <span>Effective: January 1, 2024</span>
            <span>•</span>
            <span className="text-amber-600">Superseded</span>
          </div>
        </div>

        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              1. Information We Collect
            </h2>
            <p>
              We collect information you provide directly to us, such as when you create an account, 
              make a purchase, or contact us for support. This may include your name, email address, 
              and any other information you choose to provide.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              2. How We Use Your Information
            </h2>
            <p>
              We use the information we collect to provide, maintain, and improve our services, 
              process transactions, send you technical notices and support messages, and respond 
              to your comments and questions.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              3. Information Sharing
            </h2>
            <p>
              We do not share your personal information with third parties except as described 
              in this policy. We may share information with vendors, consultants, and other 
              service providers who need access to such information to carry out work on our behalf.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              4. Data Security
            </h2>
            <p>
              We take reasonable measures to help protect information about you from loss, theft, 
              misuse, unauthorized access, disclosure, alteration, and destruction.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              5. Your Rights
            </h2>
            <p>
              You may request access to, correction of, or deletion of your personal information 
              by contacting us. You may also opt out of receiving promotional communications from us.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              6. Contact Us
            </h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <Link
            href="/privacy"
            className="inline-flex items-center gap-2 text-sm text-gray-900 font-medium hover:underline"
          >
            View Current Privacy Policy →
          </Link>
        </div>
      </main>
    </motion.div>
  );
}

