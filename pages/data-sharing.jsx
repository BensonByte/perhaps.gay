import Head from 'next/head';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function DataSharing() {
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
        <title>Data Sharing Policy | {domain || process.env.NEXT_PUBLIC_APP_NAME}</title>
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
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">Data Sharing Policy</h1>
        <div className="prose prose-slate max-w-none">
          <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Introduction to Our Multi-Domain Network</h2>
            <p className="text-gray-600 mb-4">
              At {domain}, we operate as part of a network of domains that share a unified account system. This Data Sharing Policy provides detailed information about how your data is shared, processed, and utilized across our domain network, and what this means for your privacy and user experience.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Our Partner Domain Network</h2>
            <p className="text-gray-600 mb-4">
              Our current network includes the following domains:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li><strong>vibez.lol</strong> - Our primary link in bio service</li>
              <li><strong>perhaps.gay</strong> - An inclusive community-focused instance</li>
              <li><strong>linkhub.lol</strong> - A creator-oriented instance</li>
              <li><strong>librelinks.bio</strong> - An creator-oriented instance</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Domain Network Expansion:</strong> We may add new domains to our network at any time without prior notice. When new domains are added, your account and data will automatically be accessible through these new domains. Continued use of our services after such additions constitutes your acceptance of this data sharing arrangement.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. What Data Is Shared Across Domains</h2>
            <p className="text-gray-600 mb-4">
              The following categories of data are shared uniformly across all domains in our network:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li><strong>Account Information:</strong> Your email address, username, password (encrypted), and account status</li>
              <li><strong>Profile Data:</strong> Your display name, bio, profile picture, handle, and any other profile customization settings</li>
              <li><strong>Links and Content:</strong> All links, buttons, and content elements you've added to your profile</li>
              <li><strong>Customization Settings:</strong> Theme choices, layout preferences, and visual customizations</li>
              <li><strong>Analytics Data:</strong> View counts, click statistics, and engagement metrics</li>
              <li><strong>Subscription Information:</strong> Membership status, subscription tier, payment history (excluding payment details)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. How Cross-Domain Data Sharing Works</h2>
            <p className="text-gray-600 mb-4">
              Our multi-domain architecture functions through the following mechanisms:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li><strong>Unified Database:</strong> All domains access the same centralized database, ensuring consistent data across services</li>
              <li><strong>Single Sign-On System:</strong> When you log in to any domain in our network, you're authenticated across all domains</li>
              <li><strong>Synchronized Updates:</strong> Changes made to your profile on one domain are instantly reflected across all domains</li>
              <li><strong>Consolidated Analytics:</strong> View and engagement statistics are aggregated from all domains in the network</li>
            </ul>
            <p className="text-gray-600 mb-4">
              This architecture allows you to access your account from any domain in our network while maintaining a consistent experience. The URL you use to access your profile (e.g., vibez.lol/yourusername or perhaps.gay/yourusername) might change, but the underlying profile, data, and functionality remain identical.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Benefits of Our Multi-Domain Approach</h2>
            <p className="text-gray-600 mb-4">
              Our cross-domain data sharing model offers several advantages:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li><strong>Audience Flexibility:</strong> You can share whichever domain best matches your audience or content</li>
              <li><strong>Centralized Management:</strong> Manage your content once, and have it appear across multiple domains</li>
              <li><strong>Continuous Access:</strong> If one domain is temporarily unavailable, you can access your account through another domain</li>
              <li><strong>Consistent Security:</strong> Security updates and enhancements apply instantly across all domains</li>
              <li><strong>Aggregated Analytics:</strong> Get comprehensive statistics about your profile's performance across all domains</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Data Privacy and Security Across Domains</h2>
            <p className="text-gray-600 mb-4">
              While your data is shared across domains, our commitment to privacy and security remains consistent:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>All domains adhere to the same strict security protocols and encryption standards</li>
              <li>Privacy settings and preferences are maintained uniformly across all domains</li>
              <li>Data protection regulations are followed consistently across the entire domain network</li>
              <li>Access controls and authentication requirements remain constant regardless of which domain you use</li>
            </ul>
            <p className="text-gray-600 mb-4">
              For complete details on how we protect your data, please refer to our <Link href="/privacy" className="text-emerald-600 hover:text-emerald-700">Privacy Policy</Link>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Your Rights Regarding Cross-Domain Data</h2>
            <p className="text-gray-600 mb-4">
              You retain the following rights regarding your data across our domain network:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li><strong>Access:</strong> You can request a copy of all your data stored across our domains</li>
              <li><strong>Correction:</strong> You can update inaccurate information, and it will be corrected across all domains</li>
              <li><strong>Deletion:</strong> Requesting account deletion will remove your data from all domains in our network</li>
              <li><strong>Portability:</strong> You can request your data in a structured, machine-readable format</li>
            </ul>
            <p className="text-gray-600 mb-4">
              To exercise any of these rights, please contact us through our <Link href="/support" className="text-emerald-600 hover:text-emerald-700">support page</Link>.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Future Domain Additions</h2>
            <p className="text-gray-600 mb-4">
              As our service evolves, we may add new domains to our network. When this happens:
            </p>
            <ul className="list-disc pl-6 text-gray-600 mb-4">
              <li>Your account will automatically be accessible from the new domain</li>
              <li>The same credentials will work across all domains, including the new addition</li>
              <li>All your existing data, links, and profile information will be available on the new domain</li>
              <li>The same privacy and security standards will apply to the new domain</li>
            </ul>
            <p className="text-gray-600 mb-4">
              <strong>Important:</strong> We reserve the right to add new domains to our network at any time without prior notification. By using our services, you consent to your data being shared with and accessible through any future domains we may add to our network.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">9. Contact Us</h2>
            <p className="text-gray-600 mb-4">
              If you have any questions about our Data Sharing Policy or how your information is handled across our domain network, please visit our{' '}
              <Link href="/support" className="text-emerald-600 hover:text-emerald-700">
                support page
              </Link>.
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
} 