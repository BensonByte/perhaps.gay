import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, FileText, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.io';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.io';
const EFFECTIVE_DATE = 'December 17, 2025';
const VERSION = '3.0';

const PREVIOUS_VERSIONS = [
  { version: '2.0', date: 'December 16, 2024', url: '/legal/terms-v2' },
  { version: '1.0', date: 'January 1, 2024', url: '/legal/terms-v1' },
];

const SECTIONS = [
  { id: 'scope', title: 'Scope and Services' },
  { id: 'accounts', title: 'Unified Account System' },
  { id: 'eligibility', title: 'Eligibility' },
  { id: 'registration', title: 'Account Registration and Security' },
  { id: 'content', title: 'User Content' },
  { id: 'conduct', title: 'Prohibited Conduct' },
  { id: 'payments', title: 'Payments and Billing' },
  { id: 'third-party', title: 'Third-Party Services' },
  { id: 'termination', title: 'Suspension and Termination' },
  { id: 'warranties', title: 'Disclaimer of Warranties' },
  { id: 'liability', title: 'Limitation of Liability' },
  { id: 'indemnification', title: 'Indemnification' },
  { id: 'privacy', title: 'Privacy' },
  { id: 'modifications', title: 'Modifications' },
  { id: 'governing-law', title: 'Governing Law and Venue' },
  { id: 'severability', title: 'Severability' },
  { id: 'entire-agreement', title: 'Entire Agreement' },
  { id: 'contact', title: 'Contact Information' },
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 py-6 border-b border-gray-100 last:border-0">
      <h2 className="text-sm font-semibold text-gray-900 tracking-tight uppercase mb-3">{title}</h2>
      <div className="text-gray-600 text-[15px] leading-relaxed space-y-3">{children}</div>
    </section>
  );
}

export default function Terms() {
  const [domain, setDomain] = useState('');
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Terms of Service | {domain}</title>
      </Head>

      <header className="sticky top-0 z-20 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
          >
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
          {/* Table of contents */}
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
              <nav
                className={`${tocOpen ? 'block' : 'hidden'} lg:block py-4 lg:py-0`}
                aria-label="Table of contents"
              >
                <ul className="space-y-1 text-sm">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className="text-gray-500 hover:text-gray-900 py-1 block border-l-2 border-transparent hover:border-gray-300 pl-3 -ml-px"
                      >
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
                        <Link href={v.url} className="text-sm text-gray-500 hover:text-gray-900">
                          v{v.version} — {v.date}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-gray-400">
                    <Link href="/privacy" className="hover:text-gray-600 underline">Privacy Policy</Link>
                  </p>
                </div>
              </nav>
            </div>
          </aside>

          {/* Main document */}
          <main className="flex-1 min-w-0 pt-4 lg:pt-0">
            <article className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 sm:px-8 py-8 border-b border-gray-100">
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Terms of Service</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Version {VERSION} · Effective {EFFECTIVE_DATE}
                </p>
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700">
                  <p className="font-medium text-gray-900">Important</p>
                  <p className="mt-1">
                    These Terms constitute a binding agreement between you and <strong>{COMPANY_NAME}</strong>. By accessing or using our services, you agree to these Terms. If you do not agree, do not use our services.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="scope" title="1. Scope and Services">
                  <p>{COMPANY_NAME} operates multiple websites and services, including <strong>Vibez.lol</strong>, <strong>Perhaps.gay</strong>, and other domains we own or operate (the &quot;Services&quot;). These Terms apply to all access and use of the Services, regardless of domain.</p>
                </Section>

                <Section id="accounts" title="2. Unified Account System">
                  <p>We use a single, mandatory unified account system across all Services.</p>
                  <p>By creating an account you agree that: one account is used across all Services; credentials and profile data are synchronized; and <strong>account deletion applies globally and permanently</strong>. There is no option to separate accounts by domain.</p>
                </Section>

                <Section id="eligibility" title="3. Eligibility">
                  <p>You must be at least <strong>13 years old</strong> to use the Services. If under 18, you represent that you have parental or guardian permission. You represent that you are legally capable of entering into a binding agreement, that your information is accurate, and that your use complies with applicable laws.</p>
                </Section>

                <Section id="registration" title="4. Account Registration and Security">
                  <p>You are responsible for maintaining the confidentiality of your credentials, for all activity under your account, and for notifying us of unauthorized access. We are not liable for losses from unauthorized use due to your failure to safeguard credentials.</p>
                </Section>

                <Section id="content" title="5. User Content">
                  <p><strong>Ownership.</strong> You retain ownership of content you create or submit (&quot;User Content&quot;).</p>
                  <p><strong>License.</strong> By submitting User Content, you grant {COMPANY_NAME} a worldwide, non-exclusive, royalty-free, sublicensable, transferable license to host, store, reproduce, modify, display, distribute, and use it to operate, improve, and promote the Services.</p>
                  <p><strong>Responsibility.</strong> You are solely responsible for User Content. It must not violate law or third-party rights, and must not be unlawful, harmful, abusive, defamatory, obscene, or contain malware. We may remove or restrict content at our discretion.</p>
                </Section>

                <Section id="conduct" title="6. Prohibited Conduct">
                  <p>You agree not to: violate law or regulation; infringe intellectual property or privacy rights; harass, abuse, or harm others; upload malicious code or exploit vulnerabilities; scrape, reverse engineer, or interfere with the Services; circumvent security or usage limits; or use the Services for fraudulent or illegal purposes. We may suspend or terminate access for violations.</p>
                </Section>

                <Section id="payments" title="7. Payments and Billing">
                  <p>Certain features may require payment. By purchasing, you agree to provide accurate billing information, authorize charges, and pay applicable fees and taxes. Payments are <strong>non-refundable</strong> except where required by law or stated otherwise. We may change pricing with reasonable notice.</p>
                </Section>

                <Section id="third-party" title="8. Third-Party Services">
                  <p>The Services may integrate or link to third-party services. We do not control and are not responsible for third-party content or practices. Your use of third-party services is governed by their terms and policies.</p>
                </Section>

                <Section id="termination" title="9. Suspension and Termination">
                  <p>We may suspend or terminate your account or access at any time, with or without notice, if we reasonably believe you have violated these Terms or pose a risk. You may terminate your account at any time via account settings. Termination results in loss of access across all Services.</p>
                </Section>

                <Section id="warranties" title="10. Disclaimer of Warranties">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] text-gray-600">
                    <p className="uppercase tracking-wide">The Services are provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, and non-infringement. We do not guarantee that the Services will be uninterrupted, secure, or error-free.</p>
                  </div>
                </Section>

                <Section id="liability" title="11. Limitation of Liability">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] text-gray-600">
                    <p className="uppercase tracking-wide">To the maximum extent permitted by law, {COMPANY_NAME} shall not be liable for any indirect, incidental, consequential, special, or punitive damages. Our total liability for any claim shall not exceed the amount you paid us in the twelve (12) months before the event giving rise to the claim, or $100 USD, whichever is greater.</p>
                  </div>
                </Section>

                <Section id="indemnification" title="12. Indemnification">
                  <p>You agree to indemnify, defend, and hold harmless {COMPANY_NAME} and its officers, directors, employees, and agents from any claims, damages, liabilities, and expenses arising from your use of the Services, your violation of these Terms, or your User Content.</p>
                </Section>

                <Section id="privacy" title="13. Privacy">
                  <p>Your use is subject to our <Link href="/privacy" className="text-gray-900 underline hover:no-underline">Privacy Policy</Link>. By using the Services, you consent to our data practices as described there.</p>
                </Section>

                <Section id="modifications" title="14. Modifications">
                  <p>We may modify or discontinue the Services or update these Terms at any time. Material changes will be posted with an updated effective date. Continued use after changes constitutes acceptance.</p>
                </Section>

                <Section id="governing-law" title="15. Governing Law and Venue">
                  <p>These Terms are governed by the laws of the <strong>State of Missouri</strong>, without regard to conflict-of-law principles. Any legal action shall be brought exclusively in state or federal courts in Missouri.</p>
                </Section>

                <Section id="severability" title="16. Severability">
                  <p>If any provision is found unenforceable, the remaining provisions remain in full force and effect.</p>
                </Section>

                <Section id="entire-agreement" title="17. Entire Agreement">
                  <p>These Terms constitute the entire agreement between you and {COMPANY_NAME} regarding the Services and supersede all prior agreements or understandings.</p>
                </Section>

                <Section id="contact" title="18. Contact Information">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                    <p className="font-medium text-gray-900">{COMPANY_NAME}</p>
                    <p className="mt-2 text-sm">Legal: <a href={`mailto:${COMPANY_EMAIL_LEGAL}`} className="text-gray-900 underline">{COMPANY_EMAIL_LEGAL}</a></p>
                    <p className="text-sm">Privacy: <a href={`mailto:${COMPANY_EMAIL_PRIVACY}`} className="text-gray-900 underline">{COMPANY_EMAIL_PRIVACY}</a></p>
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
