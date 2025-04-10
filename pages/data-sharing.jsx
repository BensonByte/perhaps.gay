import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function DataSharing() {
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
          copyToClipboard(`${window.location.origin}/data-sharing#${id}`)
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
          Data Sharing Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}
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
          Data Sharing Policy
        </h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <SectionTitle id="introduction">1. Introduction</SectionTitle>
            <p className="text-gray-600 mb-4">
              Welcome to {domain}, a service provided by PixelPulse Creations,
              LLC. This Data Sharing Policy explains how your data is shared
              across our network of domains and services. By using our service,
              you acknowledge and agree to the terms outlined in this policy,
              our{' '}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Privacy Policy
              </Link>
              , and our{' '}
              <Link
                href="/terms"
                className="text-emerald-600 hover:text-emerald-700"
              >
                Terms of Service
              </Link>
              .
            </p>
            <p className="text-gray-600 mb-4">
              <strong>Important Notice:</strong> By using our services, you
              explicitly consent to the sharing of your data across our entire
              domain network. This consent is irrevocable and binding. If you do
              not agree to this data sharing arrangement, you must immediately
              cease using our services.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="data-collection">
              2. Data We Collect and Share
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              We collect and share the following types of data across our domain
              network:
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
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Comprehensive Data Sharing:</strong> By using our
              services, you acknowledge and agree that any data you provide or
              generate on any domain in our network may be shared with,
              processed by, or stored on any other domain in our network. This
              sharing is automatic, continuous, and irrevocable.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="cross-domain-mechanisms">
              3. How Cross-Domain Data Sharing Works
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              Our multi-domain architecture functions through the following
              mechanisms:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                <strong>Unified Database:</strong> All domains access the same
                centralized database, ensuring consistent data across services
              </li>
              <li>
                <strong>Single Sign-On System:</strong> When you log in to any
                domain in our network, you're authenticated across all domains
              </li>
              <li>
                <strong>Synchronized Updates:</strong> Changes made to your
                profile on one domain are instantly reflected across all domains
              </li>
              <li>
                <strong>Consolidated Analytics:</strong> View and engagement
                statistics are aggregated from all domains in the network
              </li>
              <li>
                <strong>Global Processing:</strong> Data may be processed in any
                jurisdiction where we operate
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>No Opt-Out:</strong> You cannot opt out of cross-domain
              data sharing. If you do not wish your data to be shared across our
              domain network, you must cease using our services entirely.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="privacy-security">
              4. Data Privacy and Security
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              While your data is shared across domains, our commitment to
              privacy and security remains consistent:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                All domains adhere to the same strict security protocols and
                encryption standards
              </li>
              <li>
                Privacy settings and preferences are maintained uniformly across
                all domains
              </li>
              <li>
                Data protection regulations are followed consistently across the
                entire domain network
              </li>
              <li>
                Access controls and authentication requirements remain constant
                regardless of which domain you use
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>No Liability for Security Breaches:</strong> While we
              implement security measures, we cannot guarantee the absolute
              security of your data. You use our services at your own risk, and
              we shall not be liable for any unauthorized access, use, or
              disclosure of your data.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="user-rights">
              5. Your Rights Regarding Cross-Domain Data
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              You retain the following rights regarding your data across our
              domain network:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>
                <strong>Access:</strong> You can request a copy of all your data
                stored across our domains
              </li>
              <li>
                <strong>Correction:</strong> You can update inaccurate
                information, and it will be corrected across all domains
              </li>
              <li>
                <strong>Deletion:</strong> Requesting account deletion will
                remove your data from all domains in our network
              </li>
              <li>
                <strong>Portability:</strong> You can request your data in a
                structured, machine-readable format
              </li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Limitations on Rights:</strong> Your rights are subject to
              our terms of service and applicable laws. We reserve the right to
              deny or limit any request that we believe is unfounded, excessive,
              or would compromise the security or integrity of our services.
            </p>
          </section>

          <section className="mb-8">
            <SectionTitle id="contact">
              6. Contact and Legal Information
            </SectionTitle>
            <p className="text-gray-600 mb-4">
              If you have any questions about this Data Sharing Policy, please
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
                href="/privacy"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Privacy Policy "
              >
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link
                href="/terms"
                className="text-emerald-600 hover:text-emerald-700"
                aria-label=" Read our Terms of Service "
              >
                Terms of Service
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
