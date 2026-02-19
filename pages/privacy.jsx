import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.io';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.io';
const COMPANY_EMAIL_SECURITY = 'security@kitehouse.io';
const EFFECTIVE_DATE = 'December 17, 2025';
const VERSION = '2.1';

const PREVIOUS_VERSIONS = [
  { version: '1.0', date: 'January 1, 2024', url: '/legal/privacy-v1' },
];

const SECTIONS = [
  { id: 'introduction', title: 'Introduction and Scope' },
  { id: 'multi-domain', title: 'Multi-Domain & Unified Accounts' },
  { id: 'information-collected', title: 'Information We Collect' },
  { id: 'use', title: 'How We Use Your Information' },
  { id: 'sharing', title: 'How We Share Your Information' },
  { id: 'cookies', title: 'Cookies and Tracking' },
  { id: 'retention', title: 'Data Retention' },
  { id: 'security', title: 'Data Security' },
  { id: 'rights', title: 'Your Privacy Rights' },
  { id: 'california', title: 'California Privacy Rights (CCPA)' },
  { id: 'international', title: 'International Data Transfers' },
  { id: 'children', title: "Children's Privacy" },
  { id: 'third-party', title: 'Third-Party Services' },
  { id: 'changes', title: 'Changes to This Policy' },
  { id: 'contact', title: 'Contact Us' },
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 py-6 border-b border-gray-100 last:border-0">
      <h2 className="text-sm font-semibold text-gray-900 tracking-tight uppercase mb-3">{title}</h2>
      <div className="text-gray-600 text-[15px] leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function Privacy() {
  const [domain, setDomain] = useState('');
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Privacy Policy | {domain}</title>
      </Head>

      <header className="sticky top-0 z-20 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
              <Link2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">{domain}</span>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row lg:gap-12">
          <aside className="lg:w-52 shrink-0">
            <div className="lg:sticky lg:top-20">
              <button
                type="button"
                onClick={() => setTocOpen((o) => !o)}
                className="lg:hidden w-full flex items-center justify-between gap-2 py-3 text-left text-sm font-medium text-gray-700 border-b border-gray-200"
              >
                <span>On this page</span>
                <Menu className={`w-4 h-4 transition-transform ${tocOpen ? 'rotate-90' : ''}`} />
              </button>
              <nav className={`${tocOpen ? 'block' : 'hidden'} lg:block py-4 lg:py-0`} aria-label="Table of contents">
                <ul className="space-y-1 text-sm">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="text-gray-500 hover:text-gray-900 py-1 block border-l-2 border-transparent hover:border-gray-300 pl-3 -ml-px">
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Previous versions</p>
                  <ul className="space-y-1">
                    {PREVIOUS_VERSIONS.map((v) => (
                      <li key={v.version}>
                        <Link href={v.url} className="text-sm text-gray-500 hover:text-gray-900">v{v.version} — {v.date}</Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-gray-400">
                    <Link href="/terms" className="hover:text-gray-600 underline">Terms of Service</Link>
                  </p>
                </div>
              </nav>
            </div>
          </aside>

          <main className="flex-1 min-w-0 pt-4 lg:pt-0">
            <article className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 sm:px-8 py-8 border-b border-gray-100">
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Privacy Policy</h1>
                <p className="mt-1 text-sm text-gray-500">Version {VERSION} · Effective {EFFECTIVE_DATE}</p>
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700">
                  <p className="font-medium text-gray-900">Scope</p>
                  <p className="mt-1">
                    This policy describes how {COMPANY_NAME} collects, uses, and discloses information across our websites and services (including Vibez.lol, Perhaps.gay, and related domains). It applies to information collected through our Service, email, and other electronic communications. It does not apply to third-party sites or services linked from our Service.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="introduction" title="1. Introduction and Scope">
                  <p>{COMPANY_NAME} operates multiple websites and domains, including <strong>Vibez.lol</strong>, <strong>Perhaps.gay</strong>, and related services (the &quot;Service&quot;). This Privacy Policy applies to all users of all domains we operate and describes our practices regarding collection, use, and disclosure of information.</p>
                </Section>

                <Section id="multi-domain" title="2. Multi-Domain Operation & Unified Accounts">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="font-medium text-gray-900">Unified account system</p>
                    <p className="mt-1">We operate a single, mandatory unified account system across all domains we own or operate. There is no option for separate accounts. By creating an account on any domain, you consent to account and data synchronization across all our domains. If you do not agree, do not use our services.</p>
                  </div>
                  <p><strong>Domains covered.</strong> This applies to all domains and services operated by {COMPANY_NAME}, including Vibez.lol, Perhaps.gay, and any other domains we own, operate, or acquire (including subdomains and rebranded domains).</p>
                  <p><strong>Synchronization.</strong> One account is used across all domains; credentials and profile data sync automatically; account deletion affects all domains. We do not maintain separate databases or user segments. Data is stored in unified infrastructure serving all domains.</p>
                </Section>

                <Section id="information-collected" title="3. Information We Collect">
                  <p><strong>Information you provide:</strong> Account information (name, email, username, password, profile details), profile data (bio, picture, social links), content you create or upload, payment information (processed by third parties), communications, and survey responses.</p>
                  <p><strong>Information collected automatically:</strong> Device information (IP, browser, OS, device identifiers), usage data (pages viewed, features used), location (e.g. from IP), cookies and similar technologies, server logs, and analytics.</p>
                  <p><strong>From third parties:</strong> OAuth providers (e.g. Google, GitHub), analytics partners, payment processors, and publicly available information.</p>
                </Section>

                <Section id="use" title="4. How We Use Your Information">
                  <p>We use collected information to: provide, maintain, and improve the Service; create and manage accounts; send service-related notices and support messages; send marketing (where consent applies); analyze usage and personalize experience; detect and prevent fraud and security threats; comply with laws and legal process; conduct audits and business planning; and enforce our Terms and policies.</p>
                </Section>

                <Section id="sharing" title="5. How We Share Your Information">
                  <p>We share information with service providers and business partners (hosting, payment, email, analytics, support, security, marketing, etc.). We share for marketing and advertising (e.g. social platforms, email marketing, ad networks). We may disclose when required or permitted by law (e.g. subpoenas, court orders, enforcement, protection of rights, fraud investigation). We may transfer information in connection with mergers, acquisitions, bankruptcy, or business transfers. We share aggregated or de-identified information without restriction. Information you make public may be viewed and shared by third parties. We are not responsible for third-party privacy practices.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">By using our Service you consent to the sharing practices described above. We share information for business purposes as described.</p>
                  </div>
                </Section>

                <Section id="cookies" title="6. Cookies and Tracking Technologies">
                  <p>We use essential cookies (functionality, auth, security), performance cookies (how you use the Service), functional cookies (preferences), advertising cookies (relevant ads, measurement), and analytics cookies. You can control cookies via browser settings; disabling some may affect functionality. Continued use constitutes consent to our use of cookies as described.</p>
                </Section>

                <Section id="retention" title="7. Data Retention">
                  <p>We retain information while your account is active; for business, legal, and operational needs; as required by law or legal proceedings; for dispute resolution and enforcement; for accounting and backups; and for analytics and research. We may retain information after account deletion for business purposes, backups, or de-identified datasets. We are not obligated to delete all information upon account deletion. Retention periods may be changed at any time.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">Account deletion does not guarantee complete data removal. We may retain information as needed for business, legal, or backup purposes.</p>
                  </div>
                </Section>

                <Section id="security" title="8. Data Security">
                  <p>We use reasonable measures that may include encryption in transit and at rest, access controls, security assessments, and employee training. No transmission or storage is 100% secure. We do not guarantee the security of your information; you use the Service at your own risk. We are not liable for unauthorized access, data loss, or security incidents. We may or may not notify you of a breach depending on legal and business considerations.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">We disclaim all warranties regarding security. We are not responsible for third-party actions (e.g. hackers). Security measures may be changed or discontinued at any time.</p>
                  </div>
                </Section>

                <Section id="rights" title="9. Your Privacy Rights">
                  <p>Where required by law, you may have limited rights to access, correct, delete, port, object to, or restrict processing, or withdraw consent. We may deny or limit requests when necessary for law, business operations, legal defense, or when requests are excessive or unfounded. To submit a request, contact {COMPANY_EMAIL_PRIVACY}. Requests may be subject to verification, fees for excessive requests, and extended response times. Privacy rights do not apply to information shared with third parties, aggregated data, or information retained for business purposes.</p>
                </Section>

                <Section id="california" title="10. California Privacy Rights (CCPA)">
                  <p>California residents may have rights under the CCPA (e.g. right to know, delete, opt out of &quot;sale&quot;), subject to exceptions. We may deny requests when necessary for business, legal compliance, or fraud prevention. Certain data sharing may be considered a &quot;sale&quot;; you may submit a Do Not Sell request, but opt-out may not apply to all sharing and may affect service. We may provide different service levels based on privacy choices.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">CCPA rights are subject to limitations and exceptions. We may limit or deny requests that conflict with business operations or applicable law.</p>
                  </div>
                </Section>

                <Section id="international" title="11. International Data Transfers">
                  <p>Our Service is operated in the United States. If you are outside the U.S., your information may be transferred to, stored, and processed in the U.S. and other countries where we or our providers operate. By using the Service you consent to such transfer. We take appropriate safeguards to seek an adequate level of protection.</p>
                </Section>

                <Section id="children" title="12. Children's Privacy">
                  <p>The Service is not intended for children under 13 (or the minimum age in your jurisdiction). We do not knowingly collect personal information from children under 13. If you believe we have collected such information, contact us at {COMPANY_EMAIL_PRIVACY}; we will take steps to delete it.</p>
                </Section>

                <Section id="third-party" title="13. Third-Party Services">
                  <p>Our Service may link to third-party websites or services. This policy does not apply to them; we are not responsible for their privacy practices. Review their policies before providing information. OAuth and other integrations are subject to their respective policies.</p>
                </Section>

                <Section id="changes" title="14. Changes to This Privacy Policy">
                  <p>We may update this policy at any time at our sole discretion. Changes may take effect upon posting. We are not required to notify you individually. Continued use after changes constitutes acceptance. The current version is always available at this URL. Previous versions may be archived and are not binding.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">Your continued use after any change constitutes acceptance of the updated policy. If you do not agree, stop using the Service.</p>
                  </div>
                </Section>

                <Section id="contact" title="15. Contact Us">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                    <p className="font-medium text-gray-900">{COMPANY_NAME}</p>
                    <p className="mt-2 text-sm">Privacy: <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-gray-900 underline">{COMPANY_EMAIL_PRIVACY}</a></p>
                    <p className="text-sm">Legal: <a href={`mailto:${COMPANY_EMAIL_LEGAL}`} className="text-gray-900 underline">{COMPANY_EMAIL_LEGAL}</a></p>
                    <p className="text-sm">Security: <a href={`mailto:${COMPANY_EMAIL_SECURITY}`} className="text-gray-900 underline">{COMPANY_EMAIL_SECURITY}</a></p>
                  </div>
                </Section>
              </div>
            </article>
          </main>
        </div>
      </div>
    </div>
  );
}
