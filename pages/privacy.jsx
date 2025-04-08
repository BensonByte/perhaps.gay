import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Privacy() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>Privacy Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}</title>
      </Head>

      {/* Navigation */}
      <nav className="relative flex items-center justify-between px-4 py-4 sm:py-6 mx-auto max-w-7xl sm:px-6">
        <Link
          className="flex items-center gap-2 font-bold text-base sm:text-xl"
          href="/"
        >
          <div className="h-[30px] w-[30px] sm:h-[35px] sm:w-[35px] bg-slate-900 rounded-xl shadow-lg" />
          <span>{domain}</span>
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Introduction</h2>
            <p className="text-gray-600 mb-4">
              Welcome to {domain}. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you visit our website and tell you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Data We Collect</h2>
            <p className="text-gray-600 mb-4">We collect and process the following data:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Account information (email, username, password)</li>
              <li>Profile information (display name, bio, avatar)</li>
              <li>Usage data (page views, link clicks)</li>
              <li>Technical data (IP address, browser type, device information)</li>
              <li>Links and content you add to your profile</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Multi-Domain Data Processing</h2>
            <p className="text-gray-600 mb-4">
              {domain} operates as part of a network of partner domains. By using our service, you acknowledge and agree that:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Your account data will be shared across all domains in our network</li>
              <li>Your profile will be accessible from any of our partner domains</li>
              <li>Analytics and usage statistics may be collected from any domain you use</li>
              <li>The same privacy protections apply regardless of which domain you access</li>
            </ul>
            <p className="text-gray-600 mb-4">
              Our network currently includes the following domains:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>vibez.lol</li>
              <li>perhaps.gay</li>
              <li>linkhub.lol</li>
              <li>librelinks.bio</li>
            </ul>
            <p className="text-gray-600 mb-4">
              This multi-domain approach allows us to provide a seamless experience across all our services while maintaining consistent privacy standards and data security practices. <strong>We reserve the right to add new domains to our network at any time without prior notice, and your data will automatically be accessible through these new domains.</strong> Your continued use of our services following the addition of new domains constitutes your acceptance of this data sharing practice.
            </p>
            <p className="text-gray-600 mb-4">
              For more detailed information about how your data is shared across our domain network, please refer to our <Link href="/data-sharing" className="text-emerald-600 hover:text-emerald-700">Data Sharing Policy</Link>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. How We Use Your Data</h2>
            <p className="text-gray-600 mb-4">We use your data to:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Provide and maintain our service</li>
              <li>Notify you about changes to our service</li>
              <li>Provide customer support</li>
              <li>Monitor usage of our service</li>
              <li>Detect, prevent and address technical issues</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Data Sharing and Transfer</h2>
            <p className="text-gray-600 mb-4">
              We do not sell your personal data. We may share your data with:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Service providers who assist in operating our service</li>
              <li>Law enforcement when required by law</li>
              <li>Analytics providers to help us improve our service</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Your Rights</h2>
            <p className="text-gray-600 mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to processing of your data</li>
              <li>Request transfer of your data</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Security</h2>
            <p className="text-gray-600 mb-4">
              We implement appropriate security measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Contact Us</h2>
            <p className="text-gray-600 mb-4">
              If you have any questions about this Privacy Policy, please visit our{' '}
              <Link href="/support" className="text-emerald-600 hover:text-emerald-700">
                support page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
} 