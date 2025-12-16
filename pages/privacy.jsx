import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Copy, Check, FileText, Shield, Users, Database, Globe } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.io';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.io';
const COMPANY_EMAIL_SECURITY = 'security@kitehouse.io';
const EFFECTIVE_DATE = 'December 17, 2025';
const VERSION = '2.1';

const PREVIOUS_VERSIONS = [
  { version: '1.0', date: 'January 1, 2024', url: '/legal/privacy-v1' },
];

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
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {domain}</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
              <Link2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">{domain}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Privacy Policy
          </h1>
          <div className="text-sm text-gray-600 mb-6">
            <p className="mb-1"><strong>Version:</strong> {VERSION}</p>
            <p><strong>Effective Date:</strong> {EFFECTIVE_DATE}</p>
          </div>
        </div>

        <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
          <section>
            <SectionTitle id="introduction">1. Introduction and Scope</SectionTitle>
            <p className="mb-3">
              {COMPANY_NAME} ("Company," "we," "us," or "our") operates multiple websites and domains, 
              including but not limited to <strong>Vibez.lol</strong>, <strong>Perhaps.gay</strong>, and 
              related services (collectively, the "Service"). This Privacy Policy applies to all users of 
              all domains operated by {COMPANY_NAME} and describes our practices regarding the collection, 
              use, and disclosure of information.
            </p>
            <p>
              This policy applies to information collected through our Service, email, text, and other 
              electronic communications. It does NOT apply to information collected by third parties, 
              including through any application or content that may link to or be accessible from our Service.
            </p>
          </section>

          {/* Multi-Domain Notice */}
          <section>
            <SectionTitle id="multi-domain">2. Multi-Domain Operation & Unified Accounts</SectionTitle>
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
              <p className="text-sm text-red-800 font-semibold mb-2">
                MANDATORY UNIFIED ACCOUNT SYSTEM - NO EXCEPTIONS
              </p>
              <p className="text-sm text-red-700">
                {COMPANY_NAME} operates a single, mandatory unified account system across ALL domains we own or operate.
                THERE IS NO OPTION FOR SEPARATE ACCOUNTS. By creating an account on ANY domain, you irrevocably
                consent to complete account and data synchronization across ALL our domains. This system cannot be
                disabled, modified, or opted out of. If you do not agree, do not use our services.
              </p>
            </div>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.1 Domains Covered</h3>
            <p className="mb-2">
              This mandatory unified system applies to <strong>ALL</strong> domains and services operated by {COMPANY_NAME},
              including but not limited to:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Vibez.lol</strong></li>
              <li><strong>Perhaps.gay</strong></li>
              <li>Any other domains we own, operate, or acquire now or in the future</li>
              <li>All subdomains and related services</li>
              <li>Any rebranded or renamed domains</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.2 Mandatory Account Synchronization</h3>
            <p className="mb-2 font-medium">
              Account creation on ANY domain automatically and irrevocably creates a unified account across ALL domains:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>No Choice:</strong> You cannot create separate accounts or opt out of synchronization</li>
              <li><strong>Complete Access:</strong> Your credentials work on ALL domains without limitation</li>
              <li><strong>Full Synchronization:</strong> ALL profile data, settings, content, and preferences sync automatically</li>
              <li><strong>Cross-Domain Access:</strong> ALL your content is accessible from ANY domain</li>
              <li><strong>Unified Deletion:</strong> Account deletion affects ALL domains simultaneously</li>
              <li><strong>No Segmentation:</strong> We do not maintain separate databases or user segments</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.3 Data Sharing and Storage</h3>
            <p className="mb-2 font-medium">
              ALL your data is stored in a single, centralized infrastructure. You expressly consent to:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Storage in unified databases serving all domains</li>
              <li>Automatic data replication across all domains</li>
              <li>Uniform processing regardless of access point</li>
              <li>No data isolation between domains</li>
              <li>Shared infrastructure and security measures</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>FINAL WARNING:</strong> Our unified account system is mandatory and non-negotiable.
                If you require separate accounts or data isolation, you must not use ANY of our services.
                By using any service, you acknowledge this unified system and consent to complete data
                synchronization across all domains we operate.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="information-collected">3. Information We Collect</SectionTitle>
            
            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.1 Information You Provide Directly</h3>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Account Information:</strong> Name, email address, username, password, and profile details when you register</li>
              <li><strong>Profile Data:</strong> Bio, profile picture, social links, and custom branding preferences</li>
              <li><strong>Content:</strong> Links, descriptions, titles, and any other content you create or upload</li>
              <li><strong>Payment Information:</strong> Billing address and payment method details (processed by third-party providers)</li>
              <li><strong>Communications:</strong> Messages, feedback, support requests, and correspondence with us</li>
              <li><strong>Survey Responses:</strong> Information provided in surveys, contests, or promotions</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.2 Information Collected Automatically</h3>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Device Information:</strong> IP address, browser type, operating system, device identifiers, hardware model</li>
              <li><strong>Usage Data:</strong> Pages viewed, links clicked, time spent, features used, navigation patterns</li>
              <li><strong>Location Data:</strong> General geographic location based on IP address</li>
              <li><strong>Cookies and Tracking:</strong> Cookies, web beacons, pixels, and similar technologies</li>
              <li><strong>Log Data:</strong> Server logs, error reports, access times, referring URLs</li>
              <li><strong>Analytics:</strong> Aggregated and anonymized usage statistics</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">2.3 Information from Third Parties</h3>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>OAuth Providers:</strong> When you sign in with Google, GitHub, or other providers, we receive your profile information</li>
              <li><strong>Analytics Partners:</strong> Usage data from services like Google Analytics</li>
              <li><strong>Payment Processors:</strong> Transaction confirmations and billing information</li>
              <li><strong>Advertising Partners:</strong> Information to measure ad effectiveness</li>
              <li><strong>Public Sources:</strong> Publicly available information</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="use">4. How We Use Your Information</SectionTitle>
            <p className="mb-3">We use collected information for the following purposes:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Service Delivery:</strong> Provide, maintain, and improve the Service</li>
              <li><strong>Account Management:</strong> Create and manage your account, authenticate users</li>
              <li><strong>Communication:</strong> Send service-related notices, updates, security alerts, and support messages</li>
              <li><strong>Marketing:</strong> Send promotional communications (with your consent where required)</li>
              <li><strong>Analytics:</strong> Analyze usage patterns to improve user experience and develop new features</li>
              <li><strong>Personalization:</strong> Customize content and recommendations based on your preferences</li>
              <li><strong>Security:</strong> Detect, prevent, and address fraud, abuse, and security threats</li>
              <li><strong>Legal Compliance:</strong> Comply with applicable laws, regulations, and legal processes</li>
              <li><strong>Business Operations:</strong> Conduct audits, research, and business planning</li>
              <li><strong>Enforcement:</strong> Enforce our Terms of Service and other policies</li>
            </ul>
          </section>

          <section>
            <SectionTitle id="sharing">5. How We Share Your Information</SectionTitle>
            <p className="mb-3 font-medium text-red-700">
              WE SHARE YOUR INFORMATION FOR BUSINESS PURPOSES. This is not optional. By using our Service,
              you expressly consent to all sharing practices described below.
            </p>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.1 Service Providers and Business Partners</h3>
            <p className="mb-2">
              We share your information with third-party vendors, partners, and service providers, including:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Cloud hosting, storage, and infrastructure providers</li>
              <li>Payment processors, billing services, and financial institutions</li>
              <li>Email, SMS, push notification, and communication service providers</li>
              <li>Analytics, monitoring, and performance tracking services</li>
              <li>Customer support, ticketing, and helpdesk platforms</li>
              <li>Security, fraud prevention, and risk assessment services</li>
              <li>Marketing, advertising, and promotional service providers</li>
              <li>Data processing, aggregation, and analysis services</li>
              <li>Business intelligence and reporting services</li>
              <li>Any other vendors we choose to engage for business purposes</li>
            </ul>
            <p className="mt-2 text-sm font-medium">
              We are not responsible for the privacy practices of these third parties.
            </p>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.2 Marketing and Advertising</h3>
            <p className="mb-2">
              We share information for marketing and advertising purposes, including:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Social media platforms and advertising networks</li>
              <li>Email marketing and CRM platforms</li>
              <li>Advertising exchanges and demand-side platforms</li>
              <li>Attribution and conversion tracking services</li>
              <li>Marketing automation and personalization platforms</li>
              <li>Lead generation and prospecting services</li>
            </ul>
            <p className="mt-2 text-sm">
              We may share your email, usage data, and profile information for targeted advertising and marketing.
            </p>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.3 Legal Requirements and Business Protection</h3>
            <p className="mb-2">
              We may disclose your information without limitation when required or permitted by law, including:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Compliance with any applicable law, regulation, or legal process</li>
              <li>Response to subpoenas, court orders, warrants, or governmental requests</li>
              <li>Enforcement of our Terms of Service, agreements, or policies</li>
              <li>Protection of our rights, property, safety, or that of our users or the public</li>
              <li>Investigation of fraud, security breaches, or other illegal activities</li>
              <li>Response to emergency situations or threats to public safety</li>
              <li>Cooperation with law enforcement or regulatory authorities</li>
              <li>Defense against legal claims or proceedings</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.4 Business Transfers and Operations</h3>
            <p className="mb-2">
              We may transfer or share your information in connection with business operations:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Merger, acquisition, sale of assets, or similar business transaction</li>
              <li>Bankruptcy, reorganization, or insolvency proceeding</li>
              <li>Due diligence in connection with business transactions</li>
              <li>Transfer to affiliates, subsidiaries, or successors</li>
              <li>Business restructuring or corporate changes</li>
              <li>Joint ventures or strategic partnerships</li>
            </ul>
            <p className="mt-2 text-sm">
              Notice may or may not be provided for such transfers.
            </p>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.5 Aggregated and Analytics Data</h3>
            <p className="mb-2">
              We share aggregated, anonymized, and de-identified information without restriction, including:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Usage statistics and analytics data</li>
              <li>Demographic and behavioral patterns</li>
              <li>Performance metrics and service usage data</li>
              <li>Market research and industry benchmarking data</li>
              <li>Business intelligence and strategic insights</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">5.6 Public and User-Generated Content</h3>
            <p className="mb-2">
              Information you make public or share with others may be viewed and shared by third parties:
            </p>
            <ul className="list-disc ml-5 space-y-1 mt-2">
              <li>Profile information and public content</li>
              <li>Links and pages you create or share</li>
              <li>Information shared through social features</li>
              <li>Public communications and interactions</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>IMPORTANT:</strong> WE SHARE YOUR INFORMATION WITH THIRD PARTIES FOR OUR BUSINESS BENEFIT.
                THIS IS A STANDARD BUSINESS PRACTICE AND YOU HAVE NO RIGHT TO OPT OUT OF NECESSARY BUSINESS SHARING.
                BY USING OUR SERVICE, YOU CONSENT TO ALL FORMS OF DATA SHARING DESCRIBED ABOVE.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="cookies">6. Cookies and Tracking Technologies</SectionTitle>
            <p className="mb-3">We use various tracking technologies:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Essential Cookies:</strong> Required for basic functionality, authentication, and security</li>
              <li><strong>Performance Cookies:</strong> Help us understand how you interact with the Service</li>
              <li><strong>Functional Cookies:</strong> Remember your preferences and settings</li>
              <li><strong>Advertising Cookies:</strong> Deliver relevant ads and measure campaign effectiveness</li>
              <li><strong>Analytics Cookies:</strong> Collect aggregate usage data for improvement</li>
            </ul>
            <p className="mt-3">
              You can control cookies through your browser settings. Note that disabling certain cookies may 
              affect the functionality of the Service. By continuing to use the Service, you consent to our 
              use of cookies as described in this policy.
            </p>
          </section>

          <section>
            <SectionTitle id="retention">7. Data Retention</SectionTitle>
            <p className="mb-3 font-medium text-red-700">
              WE RETAIN YOUR INFORMATION FOR OUR BUSINESS PURPOSES. We determine retention periods based on
              business needs, not user requests.
            </p>

            <p className="mb-3">
              We retain your information for the following purposes and timeframes:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Active Accounts:</strong> Indefinitely while your account remains active</li>
              <li><strong>Business Operations:</strong> As long as needed for business, marketing, and operational purposes</li>
              <li><strong>Legal Compliance:</strong> As required by applicable laws, regulations, or legal proceedings</li>
              <li><strong>Dispute Resolution:</strong> As necessary to resolve disputes, enforce agreements, or defend claims</li>
              <li><strong>Business Records:</strong> As needed for accounting, auditing, and business records</li>
              <li><strong>Backups:</strong> In backups and archives for disaster recovery and business continuity</li>
              <li><strong>Analytics:</strong> For historical analysis, research, and business intelligence</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>ACCOUNT DELETION NOTICE:</strong> When you request account deletion, we may delete,
                anonymize, or retain your information at our sole discretion. We are not obligated to delete
                any information and may retain it indefinitely for business purposes, even after account
                deletion. Some information may persist in backups, archives, or de-identified datasets.
                ACCOUNT DELETION DOES NOT GUARANTEE COMPLETE DATA REMOVAL.
              </p>
            </div>

            <p className="mt-3 text-sm">
              We regularly review retention practices but reserve the right to extend or shorten retention
              periods at any time without notice.
            </p>
          </section>

          <section>
            <SectionTitle id="security">8. Data Security</SectionTitle>
            <p className="mb-3">
              We implement reasonable security measures to protect your information, which may include:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Encryption of data in transit using industry-standard protocols</li>
              <li>Encryption of sensitive data at rest where practicable</li>
              <li>Access controls and authentication requirements</li>
              <li>Regular security assessments and monitoring</li>
              <li>Employee training on data protection</li>
              <li>Network security measures and firewalls</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 uppercase font-bold">
                <strong>ABSOLUTE SECURITY DISCLAIMER:</strong> NO METHOD OF TRANSMISSION OVER THE INTERNET
                OR ELECTRONIC STORAGE IS 100% SECURE. WE DO NOT GUARANTEE, WARRANT, OR ASSURE THE SECURITY
                OF YOUR INFORMATION. WE EXPRESSLY DISCLAIM ALL WARRANTIES OF ANY KIND REGARDING SECURITY.
                YOU TRANSMIT AND STORE INFORMATION AT YOUR OWN RISK. WE ARE NOT LIABLE FOR ANY SECURITY
                BREACHES, DATA LOSS, UNAUTHORIZED ACCESS, HACKING, OR ANY OTHER SECURITY INCIDENTS.
                WE ARE NOT RESPONSIBLE FOR THE ACTIONS OF THIRD PARTIES, INCLUDING HACKERS, CYBERCRIMINALS,
                OR MALICIOUS ACTORS. SECURITY MEASURES MAY BE CHANGED OR DISCONTINUED AT ANY TIME WITHOUT
                NOTICE OR LIABILITY.
              </p>
            </div>

            <p className="mt-3 text-sm font-medium">
              If a security breach occurs, we may or may not notify you, depending on legal requirements
              and business considerations.
            </p>
          </section>

          <section>
            <SectionTitle id="rights">9. Your Privacy Rights</SectionTitle>
            <p className="mb-3 font-medium text-red-700">
              YOUR PRIVACY RIGHTS ARE LIMITED. We honor legal requirements but reserve broad discretion
              in responding to requests.
            </p>

            <p className="mb-3">
              To the extent required by applicable law, you may have limited rights regarding your information:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Limited Access:</strong> Request access to basic account information only</li>
              <li><strong>Correction:</strong> Request correction of clearly inaccurate information</li>
              <li><strong>Deletion:</strong> Request deletion subject to extensive exceptions (see below)</li>
              <li><strong>Portability:</strong> Request data in a basic format if legally required</li>
              <li><strong>Objection:</strong> Object to certain processing (may not be honored)</li>
              <li><strong>Restriction:</strong> Request processing restrictions in limited circumstances</li>
              <li><strong>Withdrawal:</strong> Withdraw consent where applicable (may affect service)</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">9.1 Extensive Exceptions to Privacy Rights</h3>
            <p className="mb-2">We may deny, limit, or not respond to privacy requests when:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Compliance would violate applicable law or legal process</li>
              <li>Information is necessary for business operations or legal defense</li>
              <li>Deletion would impair business records or legal compliance</li>
              <li>Request is excessive, repetitive, or clearly unfounded</li>
              <li>Information is aggregated, anonymized, or de-identified</li>
              <li>Request relates to information we no longer maintain</li>
              <li>Processing is necessary for legitimate business interests</li>
              <li>Request conflicts with our Terms of Service</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">9.2 Request Process and Limitations</h3>
            <p className="mb-2">
              To submit a privacy rights request, contact us at{' '}
              <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-gray-900 underline underline-offset-2 hover:no-underline">
                {COMPANY_EMAIL_PRIVACY}
              </a>
              . All requests are subject to:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Identity verification requirements</li>
              <li>Processing fees for excessive or complex requests</li>
              <li>Extended response timeframes at our discretion</li>
              <li>Denial without explanation or appeal process</li>
              <li>Potential impact on your account or service access</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>IMPORTANT LIMITATION:</strong> PRIVACY RIGHTS DO NOT APPLY TO INFORMATION SHARED
                WITH THIRD PARTIES, AGGREGATED DATA, OR INFORMATION RETAINED FOR BUSINESS PURPOSES.
                WE ARE NOT OBLIGATED TO HONOR REQUESTS THAT INTERFERE WITH OUR BUSINESS OPERATIONS.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="california">10. California Privacy Rights (CCPA)</SectionTitle>
            <p className="mb-3 font-medium text-red-700">
              CALIFORNIA RESIDENTS: Your CCPA rights are subject to significant limitations and exceptions.
            </p>

            <p className="mb-3">
              California residents may have certain rights under the CCPA, subject to our business needs and legal exceptions:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li><strong>Limited Right to Know:</strong> Request categories of information collected (specific details may be limited)</li>
              <li><strong>Conditional Right to Delete:</strong> Request deletion subject to extensive business and legal exceptions</li>
              <li><strong>Opt-Out Rights:</strong> Limited ability to opt out of certain sharing (does not apply to necessary business sharing)</li>
              <li><strong>Non-Discrimination:</strong> We may provide different service levels based on privacy choices</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">10.1 CCPA Exceptions and Limitations</h3>
            <p className="mb-2">We may deny CCPA requests when:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Information is necessary for business operations or legal compliance</li>
              <li>Deletion would impair fraud prevention or security measures</li>
              <li>Information is part of aggregated or de-identified datasets</li>
              <li>Request conflicts with state or federal law</li>
              <li>Information has been shared with third parties for business purposes</li>
              <li>Retention is required for business records or legal defense</li>
            </ul>

            <h3 className="font-semibold text-gray-800 mt-4 mb-2">10.2 "Sale" of Personal Information</h3>
            <p className="mb-2">
              Under California law, certain data sharing may be considered a "sale." We may share information
              with advertising partners and business affiliates. You may submit a "Do Not Sell" request, but:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Opt-out does not apply to necessary business sharing</li>
              <li>We may continue sharing for operational and marketing purposes</li>
              <li>Opt-out may affect service functionality</li>
              <li>Global Privacy Control signals may not be honored</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>CCPA NOTICE:</strong> WE DO NOT RECOGNIZE ALL CCPA RIGHTS AND MAY LIMIT OR DENY REQUESTS
                WHEN THEY CONFLICT WITH BUSINESS OPERATIONS. CALIFORNIA LAW DOES NOT PREVENT US FROM SHARING
                INFORMATION FOR LEGITIMATE BUSINESS PURPOSES.
              </p>
            </div>
          </section>

          <section>
            <SectionTitle id="international">11. International Data Transfers</SectionTitle>
            <p className="mb-3">
              Our Service is operated in the United States. If you are located outside the United States, 
              please be aware that your information will be transferred to, stored, and processed in the 
              United States and other countries where we or our service providers operate.
            </p>
            <p>
              By using the Service, you consent to the transfer of your information to countries outside 
              your country of residence, which may have different data protection laws. We take appropriate 
              safeguards to ensure your information receives an adequate level of protection.
            </p>
          </section>

          <section>
            <SectionTitle id="children">12. Children's Privacy</SectionTitle>
            <p className="mb-3">
              The Service is not intended for children under 13 years of age (or the minimum age required 
              in your jurisdiction). We do not knowingly collect personal information from children under 13.
            </p>
            <p>
              If you believe we have collected information from a child under 13, please contact us immediately 
              at{' '}
              <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-gray-900 underline underline-offset-2 hover:no-underline">
                {COMPANY_EMAIL_PRIVACY}
              </a>
              . We will take steps to delete such information promptly.
            </p>
          </section>

          <section>
            <SectionTitle id="third-party">13. Third-Party Services</SectionTitle>
            <p className="mb-3">
              Our Service may contain links to third-party websites, services, or applications. This 
              Privacy Policy does not apply to those third parties, and we are not responsible for their 
              privacy practices.
            </p>
            <p>
              We encourage you to review the privacy policies of any third-party services before providing 
              information to them. Third-party integrations (such as OAuth sign-in) are subject to their 
              respective privacy policies.
            </p>
          </section>

          <section>
            <SectionTitle id="changes">14. Changes to This Privacy Policy</SectionTitle>
            <p className="mb-3 font-medium text-red-700">
              WE CAN MODIFY THIS POLICY AT ANY TIME WITHOUT NOTICE OR CONSENT.
            </p>

            <p className="mb-3">
              This Privacy Policy may be updated, modified, amended, or replaced at our sole discretion:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>At any time without prior notice to you</li>
              <li>For any reason, including business needs or legal requirements</li>
              <li>With immediate effect upon posting</li>
              <li>Without individual notification to users</li>
            </ul>

            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-800 font-bold">
                <strong>CRITICAL:</strong> YOUR CONTINUED USE OF THE SERVICE AFTER ANY CHANGES CONSTITUTES
                IRREVOCABLE ACCEPTANCE OF THE UPDATED POLICY. WE ARE NOT REQUIRED TO NOTIFY YOU OF CHANGES,
                AND YOU ARE RESPONSIBLE FOR REVIEWING THIS POLICY PERIODICALLY. IF YOU DO NOT AGREE TO
                CHANGES, YOUR ONLY REMEDY IS TO STOP USING THE SERVICE IMMEDIATELY.
              </p>
            </div>

            <p className="mt-3 text-sm">
              The most current version will always be available at this URL. Previous versions may be
              archived but are not binding.
            </p>
          </section>

          <section>
            <SectionTitle id="contact">15. Contact Us</SectionTitle>
            <p className="mb-3">
              If you have questions, concerns, or complaints about this Privacy Policy or our data practices, 
              please contact us:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="font-semibold text-gray-900">{COMPANY_NAME}</p>
              <div className="mt-2 space-y-1 text-sm">
                <p>
                  Privacy Inquiries:{' '}
                  <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-gray-900 underline underline-offset-2 hover:no-underline">
                    {COMPANY_EMAIL_PRIVACY}
                  </a>
                </p>
                <p>
                  Legal Inquiries:{' '}
                  <a href={`mailto:${COMPANY_EMAIL_LEGAL}`} className="text-gray-900 underline underline-offset-2 hover:no-underline">
                    {COMPANY_EMAIL_LEGAL}
                  </a>
                </p>
                <p>
                  Security Issues:{' '}
                  <a href={`mailto:${COMPANY_EMAIL_SECURITY}`} className="text-gray-900 underline underline-offset-2 hover:no-underline">
                    {COMPANY_EMAIL_SECURITY}
                  </a>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Previous Versions */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Previous Versions
          </h3>
          <div className="space-y-2">
            {PREVIOUS_VERSIONS.map((v) => (
              <Link
                key={v.version}
                href={v.url}
                className="block text-sm text-gray-500 hover:text-gray-900 transition-colors"
              >
                Version {v.version} — Effective {v.date}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Related:{' '}
            <Link href="/terms" className="underline underline-offset-2 hover:no-underline">
              Terms of Service
            </Link>
          </p>
        </div>
      </main>
    </motion.div>
  );
}
