import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Returns() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const SectionTitle = ({ id, children }) => (
    <h2
      id={id}
      className="text-xl font-semibold text-gray-900 mb-4 group relative"
    >
      <span className="inline-block">{children}</span>
      <button
        onClick={() =>
          copyToClipboard(`${window.location.origin}/returns#${id}`)
        }
        className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity text-sm text-emerald-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 rounded px-2 py-1"
        aria-label={`Copy link to ${children}`}
      >
        <span aria-hidden="true">Copy link</span>
        <span className="sr-only">Copy link to section: {children}</span>
      </button>
    </h2>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>
          Return & Refund Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}
        </title>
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
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">
          Return & Refund Policy
        </h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <SectionTitle id="no-refund">1. No Refund Policy</SectionTitle>
            <p className="text-gray-600 mb-4">
              {domain} offers lifetime access plans for our digital services.
              Due to the nature of these lifetime plans and the immediate access
              to our digital services, we maintain a strict no-refund policy.
              All purchases are final and non-refundable.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Important Notice:</strong> By making a purchase, you
              explicitly acknowledge and agree that all sales are final. You
              waive any right to request a refund, chargeback, or dispute the
              transaction. This policy is absolute and applies regardless of the
              reason for the refund request.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="digital-nature">
              2. Digital Nature of Services
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              {domain} provides digital services in the form of link-in-bio
              pages and related features. As these are digital products with
              immediate access and lifetime value, they cannot be "returned" or
              "refunded" in any circumstance.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Immediate Access:</strong> Upon purchase, you gain
              immediate access to our digital services. This immediate access
              constitutes delivery of the product, and no refunds will be issued
              after access is granted.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Cooling-Off Period:</strong> There is no cooling-off
              period or right of withdrawal for digital services. By completing
              your purchase, you acknowledge that you have received the service
              and waive any right to cancel or withdraw from the agreement.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="purchase-confirmation">
              3. Purchase Confirmation
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              Before making a purchase, please:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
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
            <p className="text-gray-600 mb-4">
              <strong>No Responsibility for User Error:</strong> We are not
              responsible for any errors made during the purchase process,
              including but not limited to incorrect plan selection, accidental
              purchases, or payment method errors. All purchases are final
              regardless of the circumstances.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="technical-support">
              4. Technical Support
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              While we do not offer refunds, we are committed to providing
              excellent service and technical support to ensure you get the most
              value from your lifetime access. If you experience any technical
              issues, our support team is available to assist you.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Support Limitations:</strong> Our technical support is
              provided on a best-effort basis. We do not guarantee that all
              technical issues can be resolved, and the inability to resolve a
              technical issue does not entitle you to a refund.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="policy-changes">
              5. Changes to This Policy
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We reserve the right to modify this policy at any time. Changes
              will be effective immediately upon posting to our website. Your
              continued use of our services after any modifications indicates
              your acceptance of the updated policy.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Retroactive Changes:</strong> Changes to this policy
              will not affect purchases made prior to the change. The policy in
              effect at the time of your purchase will govern your purchase.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="contact">6. Contact Us</SectionTitle>
            <p className="text-gray-600 mb-4">
              If you have any questions about our Return & Refund Policy, please
              visit our{' '}
              <Link
                href="/support"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Visit our support page "
              >
                support page
              </Link>{' '}
              or email us at{' '}
              <a
                href="mailto:support@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email support at support@vibez.lol "
              >
                support@vibez.lol
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Guarantee of Response:</strong> While we strive to
              respond to all inquiries, we make no guarantee that we will
              respond to any particular inquiry or within any specific
              timeframe.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Legal Inquiries:</strong> For legal matters regarding this
              policy, please contact PixelPulse Creations, LLC at{' '}
              <a
                href="mailto:legal@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email legal at legal@vibez.lol "
              >
                legal@vibez.lol
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Payment Processing:</strong> For questions about payment
              processing or billing, please contact our payment processor,
              Stripe, directly at{' '}
              <a
                href="https://stripe.com/contact"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Visit Stripe's contact page "
              >
                https://stripe.com/contact
              </a>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Related Policies:</strong> This policy should be read in
              conjunction with our{' '}
              <Link
                href="/terms"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Terms of Service "
              >
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Privacy Policy "
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
