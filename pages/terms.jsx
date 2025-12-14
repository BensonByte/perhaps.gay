import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Copy, Check } from 'lucide-react';

export default function Terms() {
  const [domain, setDomain] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (id) => {
    navigator.clipboard.writeText(`${window.location.origin}/terms#${id}`);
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
        <title>Terms of Service | {domain}</title>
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
            Terms of Service
          </h1>
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="space-y-8 text-sm text-gray-600 leading-relaxed">
          <section>
            <SectionTitle id="agreement">1. Agreement to Terms</SectionTitle>
            <p className="mb-3">
              By accessing or using {domain}, a service provided by PixelPulse
              Creations, LLC, you agree to be bound by these Terms of Service
              and all applicable laws and regulations. You must be at least 13
              years old to use this service.
            </p>
            <p>
              We reserve the right to modify these terms at any time. Your
              continued use of the service following any changes constitutes
              your acceptance of the modified terms.
            </p>
          </section>

          <section>
            <SectionTitle id="governing-law">
              2. Governing Law and Jurisdiction
            </SectionTitle>
            <p>
              These Terms shall be governed by and construed in accordance with
              the laws of the State of Missouri. Any legal action or proceeding
              will be brought exclusively in the courts located in St. Louis
              County, Missouri. You agree that any claims must be brought in
              your individual capacity, not as a class member.
            </p>
          </section>

          <section>
            <SectionTitle id="arbitration">
              3. Arbitration Agreement
            </SectionTitle>
            <p>
              Any dispute arising out of or relating to these Terms shall be
              determined by arbitration in St. Louis County, Missouri before one
              arbitrator, administered by JAMS. Each party shall bear its own
              costs. The proceedings and any award shall be confidential.
            </p>
          </section>

          <section>
            <SectionTitle id="intellectual-property">
              4. Intellectual Property Rights
            </SectionTitle>
            <p className="mb-3">
              All content, features, and functionality of the service are the
              exclusive property of PixelPulse Creations, LLC. Subject to your
              compliance with these Terms, we grant you a limited,
              non-exclusive, non-transferable license to use the service.
            </p>
            <p>
              For DMCA notices, contact our Copyright Agent at{' '}
              <a
                href="mailto:legal@vibez.lol"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                legal@vibez.lol
              </a>
              .
            </p>
          </section>

          <section>
            <SectionTitle id="international-users">
              5. International Users
            </SectionTitle>
            <p>
              The service is controlled from the United States. If you access
              the service from outside the United States, you do so at your own
              risk and are responsible for compliance with local laws. By using
              the service, you consent to the transfer of your information to
              the United States.
            </p>
          </section>

          <section>
            <SectionTitle id="payment-terms">6. Payment Terms</SectionTitle>
            <p className="mb-3">
              All payments are processed through third-party payment processors.
              All purchases are subject to our{' '}
              <Link
                href="/returns"
                className="text-gray-900 underline underline-offset-2 hover:no-underline"
              >
                Return & Refund Policy
              </Link>
              . You are responsible for all applicable taxes.
            </p>
            <p>
              Subscriptions automatically renew unless cancelled. You authorize
              us to charge your payment method for renewal. No refunds will be
              provided for partial subscription periods.
            </p>
          </section>

          <section>
            <SectionTitle id="user-account">7. User Account</SectionTitle>
            <p className="mb-3">You are responsible for:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>
                Maintaining the confidentiality of your account credentials
              </li>
              <li>All activities that occur under your account</li>
              <li>Notifying us immediately of any unauthorized use</li>
              <li>Ensuring your account information is accurate</li>
              <li>Complying with all applicable laws and regulations</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="acceptable-use">8. Acceptable Use</SectionTitle>
            <p className="mb-3">You agree not to:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Use the service for any illegal purposes</li>
              <li>Share inappropriate, harmful, or malicious content</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Interfere with other users' use of the service</li>
              <li>
                Use automated means to access the service without permission
              </li>
              <li>Impersonate any person or entity</li>
              <li>Collect or harvest any information without authorization</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="content-guidelines">
              9. Content Guidelines
            </SectionTitle>
            <p className="mb-3">
              You are solely responsible for all content you post. Content must
              not:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Violate any laws or third-party rights</li>
              <li>Infringe on intellectual property rights</li>
              <li>Contain harmful or malicious code</li>
              <li>Promote hate speech, discrimination, or violence</li>
              <li>Contain false or misleading information</li>
              <li>Include spam or unsolicited promotional content</li>
            </ul>
            <p className="mt-3">
              By posting content, you grant us a worldwide, non-exclusive,
              royalty-free license to use, reproduce, and distribute the content
              in connection with the service.
            </p>
          </section>

          <section>
            <SectionTitle id="termination">10. Termination</SectionTitle>
            <p>
              We reserve the absolute right to suspend, terminate, or delete any
              user account at any time and for any reason, without prior notice
              or explanation. Our decisions regarding account suspension or
              termination are final and not subject to appeal. We shall not be
              liable for any suspension or termination.
            </p>
          </section>

          <section>
            <SectionTitle id="limitation-liability">
              11. Limitation of Liability
            </SectionTitle>
            <p className="mb-3">
              To the maximum extent permitted by law, PixelPulse Creations, LLC
              shall not be liable for any indirect, incidental, special,
              consequential or punitive damages, including loss of profits,
              data, use, or goodwill.
            </p>
            <p>
              The service is provided "as is" and "as available" without any
              warranties. You agree to defend, indemnify, and hold harmless
              PixelPulse Creations, LLC from any claims arising from your use of
              the service.
            </p>
          </section>

          <section>
            <SectionTitle id="contact">12. Contact</SectionTitle>
            <p className="mb-3">If you have questions about these Terms:</p>
            <ul className="space-y-1">
              <li>
                Legal inquiries:{' '}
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
                href="/privacy"
                className="underline underline-offset-2 hover:no-underline"
              >
                Privacy Policy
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
