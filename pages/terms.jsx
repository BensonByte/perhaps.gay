import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Terms() {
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
        <title>Terms of Service | {domain || process.env.NEXT_PUBLIC_APP_NAME}</title>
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
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">Terms of Service</h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Agreement to Terms</h2>
            <p className="text-gray-600 mb-4">
              By accessing or using {domain}, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Use License</h2>
            <p className="text-gray-600 mb-4">
              We grant you a personal, non-exclusive, non-transferable, limited license to use {domain} for personal or business purposes in accordance with these Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. User Account</h2>
            <p className="text-gray-600 mb-4">You are responsible for:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Maintaining the confidentiality of your account</li>
              <li>All activities that occur under your account</li>
              <li>Notifying us of any unauthorized use of your account</li>
              <li>Ensuring your account information is accurate</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Domain Partnership and Shared Accounts</h2>
            <p className="text-gray-600 mb-4">
              <strong>Multi-Domain Account Network:</strong> By registering on {domain}, you explicitly agree to the following:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Your account will be shared across {domain} and all our partner domains in our network</li>
              <li>When you log in to any of our partner domains, you will access the same account</li>
              <li>Profile data, links, and account settings will be consistent across all domains</li>
              <li>Analytics and usage data may be collected from any domain in the network</li>
              <li>Terms and policies apply equally across all network domains</li>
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
              This unified account system allows you to maintain a consistent presence across multiple domains while using a single set of credentials. <strong>We reserve the right to add new domains to our network at any time without prior notice, and your account will automatically be extended to these new domains.</strong> By continuing to use our services after such additions, you acknowledge and agree to these Terms applying to your use of all current and future domains in our network.
            </p>
            <p className="text-gray-600 mb-4">
              For comprehensive details on how your data is shared across domains and managed within our network, please review our <Link href="/data-sharing" className="text-emerald-600 hover:text-emerald-700">Data Sharing Policy</Link>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Acceptable Use</h2>
            <p className="text-gray-600 mb-4">You agree not to:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Use the service for any illegal purposes</li>
              <li>Share inappropriate or harmful content</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Interfere with other users' use of the service</li>
              <li>Use the service to spread malware or viruses</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Content Guidelines</h2>
            <p className="text-gray-600 mb-4">
              You are responsible for all content you post. Content must not:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Violate any laws or regulations</li>
              <li>Infringe on intellectual property rights</li>
              <li>Contain harmful or malicious code</li>
              <li>Include inappropriate or adult content</li>
              <li>Promote hate speech or discrimination</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Service Modifications</h2>
            <p className="text-gray-600 mb-4">
              We reserve the right to modify or discontinue the service at any time, with or without notice. We shall not be liable to you or any third party for any modification, suspension, or discontinuance of the service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Termination</h2>
            <p className="text-gray-600 mb-4">
              We may terminate or suspend your account immediately, without prior notice or liability, for any reason, including breach of these Terms. Upon termination, your right to use the service will immediately cease.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">9. Limitation of Liability</h2>
            <p className="text-gray-600 mb-4">
              In no event shall {domain}, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">10. Contact Us</h2>
            <p className="text-gray-600 mb-4">
              If you have any questions about these Terms, please visit our{' '}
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