import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Copy, Check } from 'lucide-react';

export default function DataSharing() {
  const [domain, setDomain] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const copyToClipboard = (id) => {
    navigator.clipboard.writeText(
      `${window.location.origin}/data-sharing#${id}`
    );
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
        <title>Data Sharing Policy | {domain}</title>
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
            Data Sharing Policy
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
              LLC. This Data Sharing Policy explains how your data is shared
              across our network of domains and services. By using our service,
              you acknowledge and agree to the terms outlined in this policy.
            </p>
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-800">
              <p className="font-medium">Important Notice</p>
              <p className="mt-1">
                By using our services, you explicitly consent to the sharing of
                your data across our entire domain network. This consent is
                irrevocable and binding.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="data-collection">
              2. Data We Collect and Share
            </SectionTitle>
            <p className="mb-3">
              We collect and share the following types of data across our domain
              network:
            </p>
            <div className="space-y-3 ml-4">
              <div>
                <p className="font-medium text-gray-900">Account Information</p>
                <p>
                  Email address, username, password (hashed), account status,
                  and account type.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">Profile Information</p>
                <p>
                  Bio, pronouns, profile picture, custom handle, company name,
                  and customization preferences.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  Content and Activity
                </p>
                <p>
                  Links and metadata, social media connections, contact
                  information, shouts, likes, and announcements.
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-900">Usage and Analytics</p>
                <p>
                  Page views, user agent information, IP addresses, session
                  data, and feature usage patterns.
                </p>
              </div>
            </div>
          </section>

          <section>
            <SectionTitle id="cross-domain-mechanisms">
              3. How Cross-Domain Data Sharing Works
            </SectionTitle>
            <p className="mb-3">
              Our multi-domain architecture functions through:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>
                <strong>Unified Database:</strong> All domains access the same
                centralized database
              </li>
              <li>
                <strong>Single Sign-On:</strong> Login once, authenticated
                across all domains
              </li>
              <li>
                <strong>Synchronized Updates:</strong> Changes are instantly
                reflected across all domains
              </li>
              <li>
                <strong>Consolidated Analytics:</strong> Statistics are
                aggregated from all domains
              </li>
              <li>
                <strong>Global Processing:</strong> Data may be processed in any
                jurisdiction where we operate
              </li>
            </ul>
            <p className="mt-3 text-amber-700">
              You cannot opt out of cross-domain data sharing. If you do not
              wish your data to be shared, you must cease using our services.
            </p>
          </section>

          <section>
            <SectionTitle id="privacy-security">
              4. Data Privacy and Security
            </SectionTitle>
            <p className="mb-3">
              While your data is shared across domains, our commitment to
              privacy and security remains consistent:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>All domains adhere to the same strict security protocols</li>
              <li>
                Privacy settings are maintained uniformly across all domains
              </li>
              <li>Data protection regulations are followed consistently</li>
              <li>
                Access controls remain constant regardless of which domain you
                use
              </li>
            </ul>
          </section>

          <section>
            <SectionTitle id="user-rights">
              5. Your Rights Regarding Cross-Domain Data
            </SectionTitle>
            <p className="mb-3">You retain the following rights:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>
                <strong>Access:</strong> Request a copy of all your data stored
                across our domains
              </li>
              <li>
                <strong>Correction:</strong> Update inaccurate information
                across all domains
              </li>
              <li>
                <strong>Deletion:</strong> Account deletion removes data from
                all domains
              </li>
              <li>
                <strong>Portability:</strong> Request your data in a structured,
                machine-readable format
              </li>
            </ul>
          </section>

          <section>
            <SectionTitle id="contact">
              6. Contact and Legal Information
            </SectionTitle>
            <p className="mb-3">
              If you have questions about this Data Sharing Policy:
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
                href="/privacy"
                className="underline underline-offset-2 hover:no-underline"
              >
                Privacy Policy
              </Link>{' '}
              ·{' '}
              <Link
                href="/terms"
                className="underline underline-offset-2 hover:no-underline"
              >
                Terms of Service
              </Link>
            </p>
          </section>
        </div>
      </main>
    </motion.div>
  );
}
