import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { ArrowLeft, Inbox, Link2, Mail } from 'lucide-react';
import Link from 'next/link';
import Head from 'next/head';

const CareersPage = () => {
  const [domain, setDomain] = useState('');
  const router = useRouter();

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50"
    >
      <Head>
        <title>{domain} | Careers</title>
      </Head>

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
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Careers at {domain}
            </h1>
            <p className="text-sm text-gray-600">
              Building the future of link sharing
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl border border-gray-200 p-8 text-center"
          >
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-5 h-5 text-gray-400" />
            </div>
            <h2 className="text-lg font-medium text-gray-900 mb-2">
              No Open Positions
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              We don't have any open positions at the moment, but we're always
              looking for talented individuals to join our team.
            </p>

            <a
              href="mailto:careers@trackly.works?subject=Future Opportunities"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors mb-3"
            >
              <Mail className="w-4 h-4" />
              Join Our Talent Pool
            </a>
            <p className="text-xs text-gray-400">
              We'll keep your application for future opportunities
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default CareersPage;
