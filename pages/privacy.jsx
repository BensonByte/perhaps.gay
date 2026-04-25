import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.us';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.us';
const COMPANY_EMAIL_SECURITY = 'security@kitehouse.us';
const EFFECTIVE_DATE = 'February 19, 2026';
const VERSION = '2.2';

const PREVIOUS_VERSIONS = [
  { version: '1.0', date: 'January 1, 2024', url: '/legal/privacy-v1' },
];

const SECTIONS = [
  { id: 'introduction', title: 'Introduction and Scope' },
  { id: 'definitions', title: 'Definitions' },
  { id: 'no-sale', title: 'No Sale of Personal Information' },
  { id: 'multi-domain', title: 'Multi-Domain & Unified Accounts' },
  { id: 'information-collected', title: 'Information We Collect' },
  { id: 'use', title: 'How We Use Your Information' },
  { id: 'sharing', title: 'How We Share Your Information' },
  { id: 'cookies', title: 'Cookies and Tracking' },
  { id: 'session-replay', title: 'Session Replay and Behavioral Analytics' },
  { id: 'retention', title: 'Data Retention' },
  { id: 'security', title: 'Data Security' },
  { id: 'rights', title: 'Your Privacy Rights' },
  { id: 'california', title: 'California Privacy Rights (CCPA)' },
  { id: 'international', title: 'International Data Transfers' },
  { id: 'children', title: "Children's Privacy" },
  { id: 'third-party', title: 'Third-Party Services and Subprocessors' },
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
                  <p className="font-medium text-gray-900">Scope of This Policy</p>
                  <p className="mt-1">
                    This Privacy Policy (&quot;Policy&quot;) describes the practices of {COMPANY_NAME} (&quot;Company,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) regarding the collection, use, and disclosure of information in connection with our websites and services, including without limitation Vibez.lol, Perhaps.gay, and related domains (collectively, the &quot;Service&quot;). This Policy applies to information collected through the Service, email, and other electronic communications. It does not apply to third-party websites or services that may be linked from the Service, which are governed by their own policies.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="introduction" title="1. Introduction and Scope">
                  <p>This Policy is a legally binding disclosure made by {COMPANY_NAME} to users of the Service (&quot;you&quot; or &quot;your&quot;). By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by this Policy. If you do not agree, you must not use the Service. This Policy applies to all users across all domains we operate and describes our practices regarding the collection, use, disclosure, and retention of information, including personal information as defined herein.</p>
                </Section>

                <Section id="definitions" title="2. Definitions">
                  <p>For purposes of this Policy: &quot;Personal Information&quot; means information that identifies, relates to, describes, or is capable of being associated with an identified or identifiable individual. &quot;Service&quot; means the websites, applications, and related services operated by the Company. &quot;Processing&quot; means any operation performed on Personal Information, including collection, storage, use, disclosure, or deletion. Other capitalized terms used herein have the meanings given in this Policy or in our Terms of Service.</p>
                </Section>

                <Section id="no-sale" title="3. No Sale of Personal Information">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded text-[13px]">
                    <p className="font-semibold text-gray-900">We do not sell your Personal Information.</p>
                    <p className="mt-1">The Company does not sell, rent, or otherwise monetize your Personal Information to third parties in exchange for money or other valuable consideration. We may share information with service providers and partners as described in Section 8 (How We Share Your Information) for operational and business purposes only; such sharing is not a &quot;sale&quot; under applicable privacy laws. We do not sell data for advertising or marketing purposes.</p>
                  </div>
                </Section>

                <Section id="multi-domain" title="4. Multi-Domain Operation and Unified Accounts">
                  <p>We operate a single, unified account system across all domains we own or operate. There is no option for separate accounts per domain. By creating an account on any domain, you consent to account and data synchronization across all of our domains. <strong>Domains covered.</strong> This Policy applies to all domains and services operated by the Company, including Vibez.lol, Perhaps.gay, and any other domains we own, operate, or acquire (including subdomains). <strong>Synchronization.</strong> One account is used across all domains; credentials and profile data are synchronized automatically; account deletion affects all domains. We do not maintain separate databases or user segments per domain. Data is stored in unified infrastructure serving all domains.</p>
                </Section>

                <Section id="information-collected" title="5. Information We Collect">
                  <p>We collect information that you provide directly, information collected automatically through the Service, and information obtained from third parties. <strong>Information you provide:</strong> Account and registration information (e.g., name, email address, username, password, profile details), profile content (e.g., biography, profile picture, social links), content you create or upload, payment-related information (processed by third-party payment processors), communications you send to us, and survey or feedback responses. <strong>Information collected automatically:</strong> Device and technical information (e.g., IP address, browser type, operating system, device identifiers), usage data (e.g., pages viewed, features used, session duration), approximate location (e.g., derived from IP address), cookies and similar technologies, server and access logs, and analytics data. <strong>Information from third parties:</strong> We may receive information from OAuth and sign-in providers (e.g., Google, GitHub, Discord), analytics and infrastructure providers, payment processors, and publicly available sources, in each case as permitted by applicable law and the policies of such third parties.</p>
                </Section>

                <Section id="use" title="6. How We Use Your Information">
                  <p>We Process collected information to: (a) provide, maintain, secure, and improve the Service; (b) create and manage your account and authenticate you; (c) send service-related communications, transactional messages, and (where you have consented) marketing communications; (d) analyze usage, conduct product analytics, and personalize your experience; (e) detect, prevent, and address fraud, abuse, and security incidents; (f) comply with applicable laws, regulations, and legal process; (g) enforce our Terms of Service and other policies; and (h) conduct internal business operations, audits, and planning. Processing is based on consent, contract performance, legitimate interests, or legal obligation as applicable.</p>
                </Section>

                <Section id="sharing" title="7. How We Share Your Information">
                  <p>We may share information with: (a) <strong>Service providers and subprocessors</strong> who perform services on our behalf (e.g., hosting, database, email, payment processing, analytics, support, security)—such parties are contractually or legally required to protect information and use it only for the purposes we specify; (b) <strong>Law enforcement, government authorities, and legal process</strong>—we will disclose Personal Information and other data to police, law enforcement agencies, and other government or regulatory bodies when we receive a valid legal request (e.g., subpoena, court order, search warrant, formal request in connection with an investigation) or when we believe disclosure is required or permitted by law to protect rights, safety, or property or to comply with legal obligations; we do not require advance notice to you before making such disclosures; (c) <strong>Successors</strong> in connection with a merger, acquisition, bankruptcy, or other transfer of assets; and (d) <strong>Other parties</strong> with your consent or at your direction. We may share aggregated or de-identified information without restriction. Information you make publicly available on the Service may be viewed, copied, or shared by third parties; we are not responsible for such third-party use. We do not sell your Personal Information as stated in Section 3.</p>
                </Section>

                <Section id="cookies" title="8. Cookies and Tracking Technologies">
                  <p>We and our service providers use cookies, web beacons, local storage, and similar technologies (&quot;Tracking Technologies&quot;) for essential operations (e.g., authentication, security, load balancing), performance and analytics (e.g., understanding how the Service is used), functionality (e.g., preferences and settings), and, where applicable, advertising and measurement. You may control certain Tracking Technologies through your browser settings; disabling some may limit functionality. By continuing to use the Service, you consent to our use of Tracking Technologies as described in this Policy and in our cookie disclosures.</p>
                </Section>

                <Section id="session-replay" title="9. Session Replay and Behavioral Analytics">
                  <p>We use third-party analytics tools that may record how you interact with the Service, including session replay and related behavioral analytics. Specifically, we use <strong>PostHog</strong> (and potentially other providers) to capture session replays—recordings of user sessions that show how users navigate and interact with our pages—along with event data, feature-flag usage, and product analytics. This helps us improve the Service, debug issues, and understand user experience. Session replays may capture information displayed on your screen during your session (e.g., UI elements, clicks, scrolls); we configure our providers to avoid or mask sensitive input fields where feasible. Data collected for session replay and analytics is processed in accordance with this Policy and the privacy policies of our analytics providers. For more information, see PostHog&apos;s privacy policy linked in Section 16 (Third-Party Services and Subprocessors).</p>
                </Section>

                <Section id="retention" title="10. Data Retention">
                  <p>We retain Personal Information for as long as your account is active and as necessary to provide the Service, comply with legal obligations, resolve disputes, enforce our agreements, and for legitimate business purposes (e.g., backups, analytics on de-identified data). We may retain information after account closure or deletion to the extent required by law, for legitimate business purposes, or in backup or de-identified form. We are not obligated to delete all information upon account deletion. Retention periods may vary and may be updated at our discretion. Nothing in this section limits our ability to retain information as required or permitted by law.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide font-medium text-gray-700">Account deletion does not guarantee complete or permanent removal of all data. We may retain information as needed for business, legal, or backup purposes.</p>
                  </div>
                </Section>

                <Section id="security" title="11. Data Security">
                  <p>We implement reasonable technical, administrative, and physical measures designed to protect Personal Information, which may include encryption in transit and at rest, access controls, and security assessments. No method of transmission or storage is completely secure; we cannot guarantee absolute security. You use the Service at your own risk. We are not liable for unauthorized access, loss, or disclosure of your information except to the extent required by applicable law. We may or may not provide notice of a security incident as permitted by law and our business judgment.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide font-medium text-gray-700">We disclaim all warranties regarding security. We are not responsible for the actions of third parties (e.g., unauthorized access). Security measures may be modified or discontinued at any time.</p>
                  </div>
                </Section>

                <Section id="rights" title="12. Your Privacy Rights">
                  <p>Depending on your jurisdiction, you may have rights to access, correct, delete, port, object to, or restrict Processing of your Personal Information, or to withdraw consent. To exercise such rights, contact us at {COMPANY_EMAIL_PRIVACY}. We may verify your identity and may deny or limit requests where permitted by law (e.g., for legal compliance, legal defense, or when requests are excessive or unfounded). Response times and any fees for manifestly unfounded or excessive requests will be as permitted by applicable law. Certain information (e.g., already disclosed to third parties, aggregated or de-identified data, or data retained for legal or business purposes) may not be subject to these rights.</p>
                </Section>

                <Section id="california" title="13. California Privacy Rights (CCPA/CPRA)">
                  <p>If you are a California resident, the California Consumer Privacy Act (as amended by the CPRA) may afford you additional rights, including the right to know, delete, correct, and port Personal Information, and the right to opt out of the &quot;sale&quot; or &quot;sharing&quot; of Personal Information. <strong>We do not sell Personal Information</strong> as defined under the CCPA (see Section 3). We may share information with service providers for business purposes as described in this Policy; such sharing is not a sale. You may submit requests to know, delete, or correct your information, or to limit use of sensitive personal information, by contacting {COMPANY_EMAIL_PRIVACY}. We will not discriminate against you for exercising your privacy rights. CCPA rights are subject to applicable limitations and exceptions.</p>
                </Section>

                <Section id="international" title="14. International Data Transfers">
                  <p>The Service is operated from the United States. If you are located outside the United States, your information may be transferred to, stored in, and Processed in the United States and other countries where we or our service providers operate. By using the Service, you consent to such transfer. We take steps intended to ensure an adequate level of protection for Personal Information transferred internationally, in accordance with applicable law.</p>
                </Section>

                <Section id="children" title="15. Children's Privacy">
                  <p>The Service is not directed to individuals under the age of 13 (or the applicable minimum age in your jurisdiction). We do not knowingly collect Personal Information from children under 13. If you believe we have collected Personal Information from a child under 13, please contact us at {COMPANY_EMAIL_PRIVACY}; we will take steps to delete such information in accordance with applicable law.</p>
                </Section>

                <Section id="third-party" title="16. Third-Party Services and Subprocessors">
                  <p>We engage the following categories of third-party services and subprocessors to operate the Service. Each may collect or Process Personal Information as described in their respective privacy policies. We are not responsible for their practices; we encourage you to review their policies.</p>
                  <ul className="list-disc pl-5 space-y-2 mt-2">
                    <li><strong>Vercel</strong> — Hosting, serverless functions, and optional web analytics. <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>DigitalOcean</strong> — Database hosting (Managed PostgreSQL) for account and application data. <a href="https://www.digitalocean.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Google</strong> — Sign-in (OAuth). We do not control data Google collects. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>GitHub</strong> — Sign-in (OAuth). We do not control data GitHub collects. <a href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Discord</strong> — Optional sign-in and profile/presence features. We do not control data Discord collects. <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Unosend</strong> — Transactional email (e.g., magic links, notifications). <a href="https://www.unosend.co/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Stripe</strong> — Payment processing for Pro purchases. <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Cloudflare R2</strong> — Object storage for user uploads (e.g., profile images). <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>PostHog</strong> — Product analytics, feature flags, and session replay (see Section 9). <a href="https://posthog.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Mapbox</strong> — Map imagery in login notification emails. <a href="https://www.mapbox.com/legal/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                    <li><strong>Formspree</strong> — Support/contact form delivery. <a href="https://formspree.io/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="underline">Privacy</a></li>
                  </ul>
                  <p className="mt-3">We may use additional or alternate subprocessors (e.g., AWS S3 for storage, or other email or analytics providers) in some deployments; equivalent disclosures and obligations apply. The Service may contain links to third-party websites or services; this Policy does not apply to them, and we are not responsible for their privacy practices.</p>
                </Section>

                <Section id="changes" title="17. Changes to This Privacy Policy">
                  <p>We may modify this Policy at any time at our sole discretion. Modifications are effective upon posting to the Service unless otherwise stated. We are not obligated to provide individual notice of changes. Your continued use of the Service after the effective date of any change constitutes your acceptance of the revised Policy. The current version will be available at this URL. Archived prior versions are provided for reference only and do not govern our relationship unless otherwise agreed in writing.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide font-medium text-gray-700">Continued use after any change constitutes acceptance. If you do not agree to the updated Policy, you must discontinue use of the Service.</p>
                  </div>
                </Section>

                <Section id="contact" title="18. Contact Us">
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
