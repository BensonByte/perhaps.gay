import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Privacy() {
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
          copyToClipboard(`${window.location.origin}/privacy#${id}`)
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
          Privacy Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}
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
          Privacy Policy
        </h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <SectionTitle id="introduction">1. Introduction</SectionTitle>
            <p className="text-gray-600 mb-4">
              Welcome to {domain}, a service provided by PixelPulse Creations,
              LLC. We respect your privacy and are committed to protecting your
              personal data. This privacy policy will inform you about how we
              look after your personal data when you visit our website and tell
              you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="data-collection">
              2. Data We Collect and Store
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We collect and store the following types of data:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                <strong>Account Information:</strong>
                <ul className="list-disc pl-6">
                  <li>Email address and verification status</li>
                  <li>Username and display name</li>
                  <li>Password (hashed and encrypted)</li>
                  <li>Account creation and update timestamps</li>
                  <li>Account status (verified, suspended, etc.)</li>
                  <li>Account type (personal, company, pro, etc.)</li>
                </ul>
              </li>
              <li>
                <strong>Profile Information:</strong>
                <ul className="list-disc pl-6">
                  <li>Bio and personal description</li>
                  <li>Pronouns</li>
                  <li>Profile picture</li>
                  <li>Custom handle</li>
                  <li>Company name (if applicable)</li>
                  <li>Customization preferences (theme, fonts, etc.)</li>
                </ul>
              </li>
              <li>
                <strong>Content and Activity:</strong>
                <ul className="list-disc pl-6">
                  <li>Links and their metadata (title, URL, clicks)</li>
                  <li>Social media connections</li>
                  <li>Contact information</li>
                  <li>Shouts and comments</li>
                  <li>Likes and interactions</li>
                  <li>Announcements and alerts</li>
                </ul>
              </li>
              <li>
                <strong>Usage and Analytics:</strong>
                <ul className="list-disc pl-6">
                  <li>Page views and timestamps</li>
                  <li>User agent information</li>
                  <li>IP addresses</li>
                  <li>Session data</li>
                  <li>Feature usage patterns</li>
                  <li>Error reports</li>
                </ul>
              </li>
              <li>
                <strong>Technical Data:</strong>
                <ul className="list-disc pl-6">
                  <li>Device information</li>
                  <li>Browser type and version</li>
                  <li>Operating system</li>
                  <li>Network information</li>
                  <li>Performance metrics</li>
                </ul>
              </li>
              <li>
                <strong>Payment Information:</strong>
                <ul className="list-disc pl-6">
                  <li>Subscription status and history</li>
                  <li>Billing address (if provided)</li>
                  <li>Payment method type (e.g., credit card, PayPal)</li>
                  <li>Transaction history and receipts</li>
                  <li>Subscription plan details</li>
                </ul>
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              We collect this data to provide and improve our service, ensure
              security, and understand user behavior. All data collection is
              done in accordance with applicable laws and regulations.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="multi-domain">
              3. Multi-Domain Data Processing
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              {domain} operates as part of a network of partner domains. For
              comprehensive details about how your data is shared, processed,
              and utilized across our domain network, please review our{' '}
              <Link
                href="/data-sharing"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Data Sharing Policy
              </Link>
              .
            </p>
            <p className="text-gray-600 mb-4">
              By using our service, you acknowledge and agree that your data may
              be shared across our network of domains and processed in any
              jurisdiction where we operate. We implement appropriate safeguards
              for cross-border data transfers as required by applicable law.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="data-usage">4. How We Use Your Data</SectionTitle>
            <p className="text-gray-600 mb-4">We use your data to:</p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Provide and maintain our service</li>
              <li>Notify you about changes to our service</li>
              <li>Provide customer support</li>
              <li>Monitor usage of our service</li>
              <li>Detect, prevent and address technical issues</li>
              <li>
                Make automated decisions about service access and features
              </li>
              <li>Personalize your experience based on usage patterns</li>
              <li>Improve our service through analytics and testing</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Automated Decision-Making:</strong> We use automated
              systems to help maintain service quality and security. This
              includes automated detection of suspicious activities, feature
              access control, and service optimization. These systems are
              designed to be fair and transparent, and you can request human
              review of any automated decisions that affect you.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="cookies">
              5. Cookies and Local Storage
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We use essential cookies and local storage to:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Maintain your login session</li>
              <li>Remember your preferences</li>
              <li>Store temporary data for service functionality</li>
              <li>Improve service performance</li>
            </ul>
            <p className="text-gray-600 mb-4">
              These are necessary for the basic functioning of our service and
              cannot be disabled. We do not use third-party cookies for tracking
              or advertising purposes.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="childrens-privacy">
              6. Children's Privacy
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              Our services are not intended for users under the age of 13 (or
              the equivalent minimum age in your jurisdiction). We do not
              knowingly collect data from children. If we become aware that we
              have collected personal data from a child without parental
              consent, we will take steps to delete that information.
            </p>
            <p className="text-gray-600 mb-4">
              If you are a parent or guardian and believe your child has
              provided us with personal data, please contact us immediately at{' '}
              <a
                href="mailto:privacy@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
              >
                privacy@vibez.lol
              </a>
              .
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="data-sharing">
              7. Data Sharing and Transfer
            </SectionTitle>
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
            <SectionTitle id="your-rights">8. Your Rights</SectionTitle>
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
            <SectionTitle id="security">9. Security</SectionTitle>
            <p className="text-gray-600 mb-4">
              We implement appropriate security measures to protect your
              personal data against unauthorized access, alteration, disclosure,
              or destruction. Our security measures include:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>End-to-end encryption for all data transmission</li>
              <li>Regular security audits and vulnerability assessments</li>
              <li>Multi-factor authentication for all administrative access</li>
              <li>
                Automated monitoring and alerting for suspicious activities
              </li>
              <li>Regular backups with encryption</li>
              <li>Strict access controls and role-based permissions</li>
              <li>Compliance with industry-standard security frameworks</li>
              <li>Regular security training for all employees</li>
              <li>Incident response and breach notification procedures</li>
              <li>Physical and environmental security controls</li>
            </ul>
            <p className="text-gray-600 mb-4">
              We regularly update our security practices to address emerging
              threats. All employees and contractors are required to complete
              security training and sign confidentiality agreements.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Data Breach Notification:</strong> In the event of a data
              breach that affects your personal information, we will notify you
              and relevant authorities as required by applicable law. We will
              take immediate steps to contain the breach and mitigate any
              potential harm.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="contact">10. Contact and Security</SectionTitle>
            <p className="text-gray-600 mb-4">
              If you have any questions about this Privacy Policy, please
              contact us at{' '}
              <a
                href="mailto:privacy@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email privacy at privacy@vibez.lol "
              >
                privacy@vibez.lol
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
              <strong>Security Concerns:</strong> If you believe you have found
              a security vulnerability, please email us at{' '}
              <a
                href="mailto:security@vibez.lol"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Email security at security@vibez.lol "
              >
                security@vibez.lol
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
                href="/data-sharing"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Data Sharing Policy "
              >
                Data Sharing Policy
              </Link>
              .
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="payment-processing">
              11. Payment Processing
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We use Stripe, Inc. ("Stripe") as our payment processor. When you
              make a payment through our service:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                Your payment information is processed directly by Stripe and is
                not stored on our servers
              </li>
              <li>
                Stripe may collect and process your payment information in
                accordance with their privacy policy
              </li>
              <li>
                We only receive and store non-sensitive payment information such
                as subscription status and transaction history
              </li>
              <li>
                Stripe's use of your personal information is governed by their
                privacy policy, which can be found at{' '}
                <a
                  href="https://stripe.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 hover:text-emerald-700"
                >
                  https://stripe.com/privacy
                </a>
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Payment Security:</strong> We do not have access to or
              store your full payment card details. All payment card processing
              is handled by Stripe, which is PCI-DSS compliant. We implement
              appropriate security measures to protect the payment information
              we do store, such as subscription status and transaction history.
            </p>
            <p className="text-gray-600 mb-4">
              <strong>No Liability for Payment Processing:</strong> We are not
              responsible for any issues that arise during the payment process.
              Any disputes regarding payments should be directed to Stripe or
              your payment provider. We make no representations or warranties
              regarding the security or reliability of the payment processing
              services provided by Stripe.
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
