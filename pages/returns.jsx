import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Copy, Check } from 'lucide-react';

export default function Returns() {
  const [domain, setDomain] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (id) => {
    navigator.clipboard.writeText(`${window.location.origin}/returns#${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const SectionTitle = ({ id, children }) => (
    <h2
      id={id}
      className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2 group"
    >
      <span>{children}</span>
      <button
        onClick={() => copyToClipboard(id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-gray-100"
        aria-label={`Copy link to ${children}`}
      >
        {copiedId === id ? (
          <Check className="w-4 h-4 text-green-500" />
        ) : (
          <Copy className="w-4 h-4 text-gray-400" />
        )}
      </button>
    </h2>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>Return & Refund Policy | {domain}</title>
      </Head>

      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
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
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Return & Refund Policy
          </h1>
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-8 text-sm text-gray-600 leading-relaxed">
          <section>
            <SectionTitle id="no-refund">1. No Refund Policy</SectionTitle>
            <p className="mb-3">
              {domain} offers lifetime access plans for our digital services.
              Due to the nature of these lifetime plans and the immediate access
              to our digital services, we maintain a strict no-refund policy.
              All purchases are final and non-refundable.
            </p>
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-800">
              <p className="font-medium">Important Notice</p>
              <p className="mt-1">
                By making a purchase, you explicitly acknowledge and agree that
                all sales are final. You waive any right to request a refund,
                chargeback, or dispute the transaction.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="digital-nature">
              2. Digital Nature of Services
            </SectionTitle>
            <p className="mb-3">
              {domain} provides digital services in the form of link-in-bio
              pages and related features. As these are digital products with
              immediate access and lifetime value, they cannot be "returned" or
              "refunded" in any circumstance.
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>
                <strong>Immediate Access:</strong> Upon purchase, you gain
                immediate access which constitutes delivery
              </li>
              <li>
                <strong>No Cooling-Off Period:</strong> There is no right of
                withdrawal for digital services
              </li>
            </ul>
          </section>

          <section>
            <SectionTitle id="purchase-confirmation">
              3. Purchase Confirmation
            </SectionTitle>
            <p className="mb-3">Before making a purchase, please:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Review all features included in your plan</li>
              <li>
                Ensure you understand this is a lifetime purchase with no refund
                option
              </li>
              <li>Confirm you have read and agree to our terms of service</li>
              <li>
                Verify your payment details are correct before completing the
                purchase
              </li>
            </ul>
            <p className="mt-3">
              We are not responsible for any errors made during the purchase
              process.
            </p>
          </section>

          <section>
            <SectionTitle id="technical-support">
              4. Technical Support
            </SectionTitle>
            <p>
              While we do not offer refunds, we are committed to providing
              excellent service and technical support to ensure you get the most
              value from your lifetime access. If you experience any technical
              issues, our support team is available to assist you. Note that our
              support is provided on a best-effort basis and inability to
              resolve an issue does not entitle you to a refund.
            </p>
          </section>

          <section>
            <SectionTitle id="policy-changes">
              5. Changes to This Policy
            </SectionTitle>
            <p>
              We reserve the right to modify this policy at any time. Changes
              will be effective immediately upon posting to our website. Changes
              will not affect purchases made prior to the change.
            </p>
          </section>

          <section>
            <SectionTitle id="contact">6. Contact Us</SectionTitle>
            <p className="mb-3">If you have questions about this policy:</p>
            <ul className="space-y-1">
              <li>
                Support:{' '}
                <Link
                  href="/support"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  Visit support page
                </Link>
              </li>
              <li>
                Email:{' '}
                <a
                  href="mailto:support@vibez.lol"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  support@vibez.lol
                </a>
              </li>
              <li>
                Legal matters:{' '}
                <a
                  href="mailto:legal@vibez.lol"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  legal@vibez.lol
                </a>
              </li>
              <li>
                Payment processing:{' '}
                <a
                  href="https://stripe.com/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  Contact Stripe
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-gray-500">
              Related:{' '}
              <Link
                href="/terms"
                className="underline underline-offset-2 hover:no-underline"
              >
                Terms of Service
              </Link>{' '}
              ·{' '}
              <Link
                href="/privacy"
                className="underline underline-offset-2 hover:no-underline"
              >
                Privacy Policy
              </Link>
            </p>
          </section>
        </div>
      </main>
    </motion.div>
  );
}
