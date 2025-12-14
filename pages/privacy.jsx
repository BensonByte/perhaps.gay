import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Copy, Check } from 'lucide-react';

export default function Privacy() {
  const [domain, setDomain] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (id) => {
    navigator.clipboard.writeText(`${window.location.origin}/privacy#${id}`);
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
        <title>Privacy Policy | {domain}</title>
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
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-8 text-sm text-gray-600 leading-relaxed">
          <section>
            <SectionTitle id="introduction">1. Introduction</SectionTitle>
            <p className="mb-3">
              Welcome to {domain}, a service provided by PixelPulse Creations,
              LLC. We respect your privacy and are committed to protecting your
              personal data. This privacy policy will inform you about how we
              look after your personal data when you visit our website and tell
              you about your privacy rights and how the law protects you.
            </p>
          </section>

          <section>
            <SectionTitle id="data-collection">
              2. Data We Collect and Store
            </SectionTitle>
            <p className="mb-3">
              We collect and store the following types of data:
            </p>
            <div className="space-y-3 ml-4">
              <div>
                <p className="font-medium text-gray-900">Account Information</p>
                <p>
                  Email address and verification status, username and display
                  name, password (hashed and encrypted), account creation and
                  update timestamps, account status, and account type.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">Profile Information</p>
                <p>
                  Bio and personal description, pronouns, profile picture,
                  custom handle, company name (if applicable), and customization
                  preferences.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  Content and Activity
                </p>
                <p>
                  Links and their metadata, social media connections, contact
                  information, shouts and comments, likes and interactions, and
                  announcements.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">Usage and Analytics</p>
                <p>
                  Page views and timestamps, user agent information, IP
                  addresses, session data, feature usage patterns, and error
                  reports.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">Payment Information</p>
                <p>
                  Subscription status and history, billing address (if
                  provided), payment method type, transaction history, and
                  subscription plan details.
                </p>
              </div>
            </div>
          </section>

          <section>
            <SectionTitle id="multi-domain">
              3. Multi-Domain Data Processing
            </SectionTitle>
            <p className="mb-3">
              {domain} operates as part of a network of partner domains. For
              comprehensive details about how your data is shared, processed,
              and utilized across our domain network, please review our{' '}
              <Link
                href="/data-sharing"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                Data Sharing Policy
              </Link>
              .
            </p>
            <p>
              By using our service, you acknowledge and agree that your data may
              be shared across our network of domains and processed in any
              jurisdiction where we operate.
            </p>
          </section>

          <section>
            <SectionTitle id="data-usage">4. How We Use Your Data</SectionTitle>
            <p className="mb-3">We use your data to:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Provide and maintain our service</li>
              <li>Notify you about changes to our service</li>
              <li>Provide customer support</li>
              <li>Monitor usage of our service</li>
              <li>Detect, prevent and address technical issues</li>
              <li>Personalize your experience based on usage patterns</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="cookies">
              5. Cookies and Local Storage
            </SectionTitle>
            <p className="mb-3">
              We use essential cookies and local storage to:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Maintain your login session</li>
              <li>Remember your preferences</li>
              <li>Store temporary data for service functionality</li>
              <li>Improve service performance</li>
            </ul>
            <p className="mt-3">
              These are necessary for the basic functioning of our service and
              cannot be disabled.
            </p>
          </section>

          <section>
            <SectionTitle id="childrens-privacy">
              6. Children's Privacy
            </SectionTitle>
            <p>
              Our services are not intended for users under the age of 13. We do
              not knowingly collect data from children. If we become aware that
              we have collected personal data from a child without parental
              consent, we will take steps to delete that information. Contact us
              at{' '}
              <a
                href="mailto:privacy@vibez.lol"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                privacy@vibez.lol
              </a>
              .
            </p>
          </section>

          <section>
            <SectionTitle id="data-sharing">
              7. Data Sharing and Transfer
            </SectionTitle>
            <p className="mb-3">
              We do not sell your personal data. We may share your data with:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Service providers who assist in operating our service</li>
              <li>Law enforcement when required by law</li>
              <li>Analytics providers to help us improve our service</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="your-rights">8. Your Rights</SectionTitle>
            <p className="mb-3">You have the right to:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to processing of your data</li>
              <li>Request transfer of your data</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="security">9. Security</SectionTitle>
            <p>
              We implement appropriate security measures to protect your
              personal data against unauthorized access, alteration, disclosure,
              or destruction. Our security measures include end-to-end
              encryption, regular security audits, multi-factor authentication,
              automated monitoring, and regular backups with encryption.
            </p>
          </section>

          <section>
            <SectionTitle id="payment-processing">
              10. Payment Processing
            </SectionTitle>
            <p>
              We use Stripe as our payment processor. Your payment information
              is processed directly by Stripe and is not stored on our servers.
              Stripe's privacy policy can be found at{' '}
              <a
                href="https://stripe.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                stripe.com/privacy
              </a>
              .
            </p>
          </section>

          <section>
            <SectionTitle id="contact">11. Contact</SectionTitle>
            <p className="mb-3">
              If you have questions about this Privacy Policy:
            </p>
            <ul className="space-y-1">
              <li>
                Privacy inquiries:{' '}
                <a
                  href="mailto:privacy@vibez.lol"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  privacy@vibez.lol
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
                Security concerns:{' '}
                <a
                  href="mailto:security@vibez.lol"
                  className="text-gray-900 underline underline-offset-2 hover:no-underline"
                >
                  security@vibez.lol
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
                href="/data-sharing"
                className="underline underline-offset-2 hover:no-underline"
              >
                Data Sharing Policy
              </Link>
            </p>
          </section>
        </div>
      </main>
    </motion.div>
  );
}
