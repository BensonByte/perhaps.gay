import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Returns() {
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
        <title>Return & Refund Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}</title>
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
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">Return & Refund Policy</h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. No Refund Policy</h2>
            <p className="text-gray-600 mb-4">
              {domain} offers lifetime access plans for our digital services. Due to the nature of these lifetime plans and the immediate access to our digital services, we maintain a strict no-refund policy. All purchases are final and non-refundable.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Digital Nature of Services</h2>
            <p className="text-gray-600 mb-4">
              {domain} provides digital services in the form of link-in-bio pages and related features. As these are digital products with immediate access and lifetime value, they cannot be "returned" or "refunded" in any circumstance.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Purchase Confirmation</h2>
            <p className="text-gray-600 mb-4">
              Before making a purchase, please:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Review all features included in your plan</li>
              <li>Ensure you understand this is a lifetime purchase with no refund option</li>
              <li>Confirm you have read and agree to our terms of service</li>
              <li>Verify your payment details are correct before completing the purchase</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Technical Support</h2>
            <p className="text-gray-600 mb-4">
              While we do not offer refunds, we are committed to providing excellent service and technical support to ensure you get the most value from your lifetime access. If you experience any technical issues, our support team is available to assist you.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Changes to This Policy</h2>
            <p className="text-gray-600 mb-4">
              We reserve the right to modify this policy at any time. Changes will be effective immediately upon posting to our website. Your continued use of our services after any modifications indicates your acceptance of the updated policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Contact Us</h2>
            <p className="text-gray-600 mb-4">
              If you have any questions about our Return & Refund Policy, please visit our{' '}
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