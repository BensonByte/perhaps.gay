import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, FileText } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.io';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.io';
const EFFECTIVE_DATE = 'December 17, 2025';
const VERSION = '3.0';

const PREVIOUS_VERSIONS = [
  { version: '2.0', date: 'December 16, 2024', url: '/legal/terms-v2' },
  { version: '1.0', date: 'January 1, 2024', url: '/legal/terms-v1' },
];

export default function Terms() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Head>
        <title>Terms of Service | {domain}</title>
      </Head>

      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
              <Link2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">{domain}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Title */}
        <div className="mb-8 pb-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Terms of Service</h1>
          <p className="text-sm text-gray-500">
            <strong>Version {VERSION}</strong> · Effective {EFFECTIVE_DATE}
          </p>
        </div>

        {/* Important Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8">
          <p className="text-sm text-amber-800 font-medium">
            <strong>IMPORTANT – PLEASE READ CAREFULLY</strong>
          </p>
          <p className="text-sm text-amber-700 mt-2">
            These Terms of Service ("Terms") constitute a legally binding agreement between you ("you," "your," or "User") 
            and <strong>{COMPANY_NAME}</strong> ("Company," "we," "us," or "our"). By accessing, creating an account for, 
            or using any of our websites, applications, products, or services, you acknowledge that you have read, understood, 
            and agree to be bound by these Terms. <strong>If you do not agree, you must not use our Services.</strong>
          </p>
        </div>

        {/* Content */}
        <div className="prose prose-sm prose-gray max-w-none">
          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">1. Scope and Services</h2>
            <p className="text-gray-700 mb-3">
              {COMPANY_NAME} operates multiple websites, platforms, and services, including but not limited to 
              <strong> Vibez.lol</strong>, <strong>Perhaps.gay</strong>, and any other domains, applications, or services 
              we own or operate now or in the future (collectively, the "Services").
            </p>
            <p className="text-gray-700">
              These Terms apply to all access to and use of the Services, regardless of the specific domain through 
              which access occurs.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">2. Unified Account System</h2>
            <p className="text-gray-700 mb-3">
              We operate a <strong>single, mandatory unified account system</strong> across all Services.
            </p>
            <p className="text-gray-700 mb-2">
              By creating an account on any of our domains, you expressly acknowledge and agree that:
            </p>
            <ul className="list-disc ml-5 text-gray-700 mb-3">
              <li>One account is used across all Services</li>
              <li>Account credentials function across all domains</li>
              <li>Profile data, settings, and content are synchronized</li>
              <li>Actions taken on one Service may affect all Services</li>
              <li><strong>Account deletion applies globally and permanently across all Services</strong></li>
            </ul>
            <p className="text-gray-700">
              There is <strong>no option to separate accounts by domain</strong>. If you do not agree with unified 
              accounts and data synchronization, you must not use the Services.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">3. Eligibility</h2>
            <p className="text-gray-700 mb-3">
              You must be at least <strong>13 years old</strong> to use the Services. If you are under 18, you represent 
              that you have permission from a parent or legal guardian.
            </p>
            <p className="text-gray-700 mb-2">By using the Services, you represent and warrant that:</p>
            <ul className="list-disc ml-5 text-gray-700">
              <li>You are legally capable of entering into a binding agreement</li>
              <li>All information you provide is accurate and current</li>
              <li>Your use of the Services complies with all applicable laws</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">4. Account Registration and Security</h2>
            <p className="text-gray-700 mb-2">You are responsible for:</p>
            <ul className="list-disc ml-5 text-gray-700 mb-3">
              <li>Maintaining the confidentiality of your account credentials</li>
              <li>All activity that occurs under your account</li>
              <li>Promptly notifying us of any unauthorized access or security breach</li>
            </ul>
            <p className="text-gray-700">
              We are not liable for losses resulting from unauthorized use of your account due to your failure 
              to safeguard credentials.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">5. User Content</h2>
            
            <h3 className="text-sm font-medium text-gray-800 mb-2">5.1 Ownership</h3>
            <p className="text-gray-700 mb-4">
              You retain ownership of content you create, upload, or submit through the Services ("User Content").
            </p>

            <h3 className="text-sm font-medium text-gray-800 mb-2">5.2 License to Us</h3>
            <p className="text-gray-700 mb-4">
              By submitting User Content, you grant {COMPANY_NAME} a <strong>worldwide, non-exclusive, royalty-free, 
              sublicensable, and transferable license</strong> to host, store, reproduce, modify, display, distribute, 
              and use such content solely for the purpose of operating, improving, and promoting the Services.
            </p>

            <h3 className="text-sm font-medium text-gray-800 mb-2">5.3 Responsibility</h3>
            <p className="text-gray-700 mb-2">
              You are solely responsible for your User Content and represent that it:
            </p>
            <ul className="list-disc ml-5 text-gray-700 mb-3">
              <li>Does not violate any law or third-party rights</li>
              <li>Is not unlawful, harmful, abusive, defamatory, obscene, or deceptive</li>
              <li>Does not contain malware or malicious code</li>
            </ul>
            <p className="text-gray-700">
              We reserve the right to remove or restrict content at our sole discretion.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">6. Prohibited Conduct</h2>
            <p className="text-gray-700 mb-2">You agree not to:</p>
            <ul className="list-disc ml-5 text-gray-700 mb-3">
              <li>Violate any applicable law or regulation</li>
              <li>Infringe intellectual property or privacy rights</li>
              <li>Harass, abuse, or harm others</li>
              <li>Upload malicious code or attempt to exploit vulnerabilities</li>
              <li>Scrape, reverse engineer, or interfere with the Services</li>
              <li>Circumvent security, access controls, or usage limits</li>
              <li>Use the Services for fraudulent, deceptive, or illegal purposes</li>
            </ul>
            <p className="text-gray-700">
              We may suspend or terminate access for violations, with or without notice.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">7. Payments and Billing</h2>
            <p className="text-gray-700 mb-2">
              Certain features may require payment. By purchasing paid Services, you agree to:
            </p>
            <ul className="list-disc ml-5 text-gray-700 mb-3">
              <li>Provide accurate billing information</li>
              <li>Authorize us or our payment processors to charge applicable fees</li>
              <li>Pay all fees and applicable taxes</li>
            </ul>
            <p className="text-gray-700 mb-3">
              All payments are <strong>non-refundable</strong>, except where required by law or expressly stated otherwise.
            </p>
            <p className="text-gray-700">
              We may change pricing or offerings at any time with reasonable notice.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">8. Third-Party Services</h2>
            <p className="text-gray-700 mb-3">
              The Services may integrate or link to third-party services. We do not control and are not responsible 
              for third-party content, policies, or practices.
            </p>
            <p className="text-gray-700">
              Your use of third-party services is governed by their own terms and policies.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">9. Suspension and Termination</h2>
            <p className="text-gray-700 mb-3">
              We may suspend or terminate your account or access to the Services at any time, with or without notice, 
              if we reasonably believe you have violated these Terms or pose a risk to the Services or others.
            </p>
            <p className="text-gray-700">
              You may terminate your account at any time through available account settings. Termination results in 
              loss of access across <strong>all Services</strong>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">10. Disclaimer of Warranties</h2>
            <div className="bg-gray-100 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700 text-xs uppercase">
                THE SERVICES ARE PROVIDED <strong>"AS IS" AND "AS AVAILABLE"</strong> WITHOUT WARRANTIES OF ANY KIND, 
                EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, 
                AND NON-INFRINGEMENT.
              </p>
              <p className="text-gray-700 text-xs uppercase mt-2">
                WE DO NOT GUARANTEE THAT THE SERVICES WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE.
              </p>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">11. Limitation of Liability</h2>
            <div className="bg-gray-100 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700 text-xs uppercase">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, {COMPANY_NAME.toUpperCase()} SHALL NOT BE LIABLE FOR ANY INDIRECT, 
                INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR GOODWILL, 
                ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICES.
              </p>
              <p className="text-gray-700 text-xs uppercase mt-2">
                OUR TOTAL LIABILITY FOR ANY CLAIM SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE TWELVE (12) MONTHS 
                PRECEDING THE EVENT GIVING RISE TO THE CLAIM, OR $100 USD, WHICHEVER IS GREATER.
              </p>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">12. Indemnification</h2>
            <p className="text-gray-700 mb-2">
              You agree to indemnify, defend, and hold harmless {COMPANY_NAME} and its officers, directors, employees, 
              and agents from any claims, damages, liabilities, and expenses arising from:
            </p>
            <ul className="list-disc ml-5 text-gray-700">
              <li>Your use of the Services</li>
              <li>Your violation of these Terms</li>
              <li>Your User Content</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">13. Privacy</h2>
            <p className="text-gray-700">
              Your use of the Services is subject to our{' '}
              <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>, which explains 
              how we collect, use, and protect personal information. By using the Services, you consent to our data 
              practices as described in the Privacy Policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">14. Modifications to the Services or Terms</h2>
            <p className="text-gray-700 mb-3">
              We may modify or discontinue the Services or update these Terms at any time. Material changes will be 
              posted with an updated effective date.
            </p>
            <p className="text-gray-700">
              Your continued use of the Services after changes become effective constitutes acceptance of the updated Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">15. Governing Law and Venue</h2>
            <p className="text-gray-700 mb-3">
              These Terms are governed by and construed in accordance with the laws of the <strong>State of Missouri</strong>, 
              without regard to conflict-of-law principles.
            </p>
            <p className="text-gray-700">
              Any legal action arising out of or relating to these Terms or the Services shall be brought exclusively 
              in the state or federal courts located in Missouri.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">16. Severability</h2>
            <p className="text-gray-700">
              If any provision of these Terms is found unenforceable, the remaining provisions shall remain in 
              full force and effect.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">17. Entire Agreement</h2>
            <p className="text-gray-700">
              These Terms constitute the entire agreement between you and {COMPANY_NAME} regarding the Services 
              and supersede all prior agreements or understandings.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-base font-semibold text-gray-900 mb-3">18. Contact Information</h2>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="font-medium text-gray-900">{COMPANY_NAME}</p>
              <p className="text-gray-700 mt-2">
                Legal: <a href={`mailto:${COMPANY_EMAIL_LEGAL}`} className="text-blue-600 hover:underline">{COMPANY_EMAIL_LEGAL}</a>
              </p>
              <p className="text-gray-700">
                Privacy: <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-blue-600 hover:underline">{COMPANY_EMAIL_PRIVACY}</a>
              </p>
            </div>
          </section>
        </div>

        {/* Previous Versions */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Previous Versions
          </h3>
          <div className="space-y-1">
            {PREVIOUS_VERSIONS.map((v) => (
              <Link
                key={v.version}
                href={v.url}
                className="block text-sm text-gray-500 hover:text-gray-900"
              >
                Version {v.version} — Effective {v.date}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-400">
            Related:{' '}
            <Link href="/privacy" className="underline hover:text-gray-600">
              Privacy Policy
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
