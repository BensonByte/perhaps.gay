import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, FileText, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.us';
const COMPANY_EMAIL_PRIVACY = 'privacy@kitehouse.us';
const EFFECTIVE_DATE = 'February 19, 2026';
const VERSION = '3.1';

const PREVIOUS_VERSIONS = [
  { version: '2.0', date: 'December 16, 2024', url: '/legal/terms-v2' },
  { version: '1.0', date: 'January 1, 2024', url: '/legal/terms-v1' },
];

const SECTIONS = [
  { id: 'scope', title: 'Scope and Services' },
  { id: 'definitions', title: 'Definitions' },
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
  { id: 'privacy', title: 'Privacy and Data' },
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
                  <p className="font-medium text-gray-900">Binding Agreement</p>
                  <p className="mt-1">
                    These Terms of Service (&quot;Terms&quot;) constitute a legally binding agreement between you (&quot;you&quot; or &quot;User&quot;) and {COMPANY_NAME} (&quot;Company,&quot; &quot;we,&quot; or &quot;us&quot;). By accessing or using the Services (as defined below), you acknowledge that you have read, understood, and agree to be bound by these Terms. If you do not agree, you must not access or use the Services.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="scope" title="1. Scope and Services">
                  <p>The Company operates multiple websites and related services, including without limitation <strong>Vibez.lol</strong>, <strong>Perhaps.gay</strong>, and any other domains we own, operate, or acquire (collectively, the &quot;Services&quot;). These Terms apply to all access to and use of the Services, regardless of the domain through which you access them. Use of the Services is subject to these Terms and to our Privacy Policy, which is incorporated herein by reference.</p>
                </Section>

                <Section id="definitions" title="2. Definitions">
                  <p>Unless the context otherwise requires: &quot;User Content&quot; means any content, data, or materials you submit, post, or transmit through the Services. &quot;Account&quot; means the single unified account that may be used across all Services. &quot;Prohibited Conduct&quot; means conduct described in Section 7. Other capitalized terms have the meanings given in these Terms or in the Privacy Policy.</p>
                </Section>

                <Section id="accounts" title="3. Unified Account System">
                  <p>We operate a single, mandatory unified account system across all Services. There is no option for separate accounts by domain. By creating an Account, you agree that: (a) one Account is used across all Services; (b) credentials and profile data are synchronized across all Services; and (c) <strong>deletion of your Account applies globally and permanently</strong> across all Services. We do not maintain separate user databases or segments by domain. If you do not agree to a unified account, you must not use the Services.</p>
                </Section>

                <Section id="eligibility" title="4. Eligibility">
                  <p>You must be at least <strong>13 years of age</strong> (or the minimum age required in your jurisdiction) to use the Services. If you are under 18, you represent that you have the consent of a parent or legal guardian. You represent and warrant that you have the legal capacity to enter into a binding agreement, that all information you provide is accurate and complete, and that your use of the Services will comply with all applicable laws, rules, and regulations. The Services are not intended for users in jurisdictions where use would be prohibited.</p>
                </Section>

                <Section id="registration" title="5. Account Registration and Security">
                  <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your Account. You agree to notify us promptly of any unauthorized access or use. We are not liable for any loss or damage arising from your failure to safeguard your credentials or from unauthorized use of your Account. We may suspend or terminate access where we reasonably suspect unauthorized or fraudulent use.</p>
                </Section>

                <Section id="content" title="6. User Content">
                  <p><strong>Ownership.</strong> You retain ownership of User Content you create or submit, subject to the license granted below.</p>
                  <p><strong>License to Company.</strong> By submitting or posting User Content, you grant the Company a worldwide, non-exclusive, royalty-free, sublicensable, transferable, perpetual license to host, store, reproduce, modify, adapt, display, distribute, and use User Content in connection with operating, providing, improving, and promoting the Services, in any media. This license survives termination of your Account to the extent necessary for the Company to fulfill legal obligations or exercise rights in de-identified or aggregated form.</p>
                  <p><strong>Responsibility.</strong> You are solely responsible for User Content. You represent and warrant that User Content does not violate any law or third-party right (including intellectual property, privacy, or publicity rights) and is not unlawful, harmful, threatening, abusive, harassing, defamatory, obscene, or otherwise objectionable, and does not contain malware or other harmful code. We may remove or restrict User Content at any time, with or without notice, at our sole discretion, and we have no obligation to host or retain any User Content.</p>
                </Section>

                <Section id="conduct" title="7. Prohibited Conduct">
                  <p>You agree not to, and not to permit others to: (a) violate any applicable law, regulation, or these Terms; (b) infringe or misappropriate any intellectual property, privacy, or other rights of the Company or any third party; (c) harass, abuse, harm, or defame any person; (d) upload, transmit, or distribute malware, viruses, or other harmful code; (e) attempt to gain unauthorized access to the Services, other accounts, or any systems or networks; (f) scrape, crawl, reverse engineer, or attempt to derive source code from the Services except as permitted by law; (g) circumvent or disable any security or access controls; (h) use the Services for any fraudulent or illegal purpose; or (i) interfere with or disrupt the integrity or performance of the Services. We may suspend or terminate your access immediately, with or without notice, for any actual or suspected Prohibited Conduct, without liability to you.</p>
                </Section>

                <Section id="payments" title="8. Payments and Billing">
                  <p>Certain features or offerings may require payment. By making a purchase, you agree to provide accurate and complete billing information, to authorize us (or our payment processors) to charge the applicable fees and taxes, and to pay all amounts when due. Unless otherwise stated or required by law, <strong>all payments are non-refundable</strong>. We may change fees or pricing upon reasonable notice to the extent permitted by applicable law. You are responsible for any taxes imposed on your use of the Services. Chargebacks or payment disputes may result in suspension or termination of your Account.</p>
                </Section>

                <Section id="third-party" title="9. Third-Party Services">
                  <p>The Services may contain links to or integrate with third-party websites, applications, or services (including OAuth providers, payment processors, and analytics providers). We do not control and are not responsible for the content, privacy practices, or terms of any third party. Your use of third-party services is at your own risk and is subject to such third parties&apos; terms and policies. We do not endorse and assume no liability for any third-party services.</p>
                </Section>

                <Section id="termination" title="10. Suspension and Termination">
                  <p>We may suspend or terminate your Account or access to the Services, in whole or in part, at any time, with or without cause or notice, at our sole discretion, including for actual or suspected violation of these Terms, Prohibited Conduct, or for any other reason we deem necessary. You may terminate your Account at any time through account settings or by contacting us. Upon termination, your right to use the Services ceases immediately, and termination applies across all Services. We are not obligated to retain or provide copies of your User Content after termination. Sections that by their nature should survive (including Sections 6 (License), 10–13, 15–19) will survive termination.</p>
                </Section>

                <Section id="warranties" title="11. Disclaimer of Warranties">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] text-gray-600">
                    <p className="uppercase tracking-wide font-medium text-gray-700">To the maximum extent permitted by applicable law, the Services are provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, whether express, implied, statutory, or otherwise, including but not limited to implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. We do not warrant that the Services will be uninterrupted, secure, error-free, or free of harmful components. No advice or information, whether oral or written, obtained from us or through the Services will create any warranty not expressly made herein.</p>
                  </div>
                </Section>

                <Section id="liability" title="12. Limitation of Liability">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] text-gray-600">
                    <p className="uppercase tracking-wide font-medium text-gray-700">To the maximum extent permitted by applicable law, in no event shall the Company or its officers, directors, employees, or agents be liable for any indirect, incidental, special, consequential, punitive, or exemplary damages (including loss of profits, data, or goodwill) arising out of or in connection with these Terms or the Services, whether based in contract, tort, strict liability, or otherwise. Our total aggregate liability for any claims arising out of or relating to these Terms or the Services shall not exceed the greater of (a) the amount you paid us in the twelve (12) months preceding the event giving rise to the claim, or (b) one hundred United States dollars ($100 USD). These limitations apply even if we have been advised of the possibility of such damages. Some jurisdictions do not allow the exclusion or limitation of certain damages; in such jurisdictions, our liability will be limited to the maximum extent permitted by law.</p>
                  </div>
                </Section>

                <Section id="indemnification" title="13. Indemnification">
                  <p>You agree to indemnify, defend, and hold harmless the Company and its officers, directors, employees, agents, and affiliates from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys&apos; fees) arising out of or related to: (a) your access to or use of the Services; (b) your User Content; (c) your violation of these Terms or any law or third-party right; or (d) any dispute between you and any third party. We reserve the right to assume the exclusive defense and control of any matter subject to indemnification by you, at your expense.</p>
                </Section>

                <Section id="privacy" title="14. Privacy and Data">
                  <p>Your use of the Services is subject to our <Link href="/privacy" className="text-gray-900 underline hover:no-underline">Privacy Policy</Link>, which describes how we collect, use, and disclose information, including in response to law enforcement and legal process. By using the Services, you consent to the collection, use, and disclosure of your information as described in the Privacy Policy. We may disclose information to law enforcement or government authorities when required or permitted by law, as further described in the Privacy Policy.</p>
                </Section>

                <Section id="modifications" title="15. Modifications">
                  <p>We may modify, update, or discontinue the Services or these Terms at any time at our sole discretion. Material changes to these Terms will be posted on the Services with an updated effective date. We are not obligated to provide individual notice. Your continued use of the Services after the effective date of any change constitutes your acceptance of the revised Terms. If you do not agree to the revised Terms, you must discontinue use of the Services. We may impose limits on certain features or restrict access to parts of the Services without liability.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] mt-3">
                    <p className="uppercase tracking-wide font-medium text-gray-700">Continued use after any change constitutes acceptance. Discontinuing use is your sole remedy with respect to any change to these Terms or the Services.</p>
                  </div>
                </Section>

                <Section id="governing-law" title="16. Governing Law and Venue">
                  <p>These Terms and any dispute arising out of or relating to them or the Services shall be governed by and construed in accordance with the laws of the <strong>State of Missouri</strong>, United States, without regard to its conflict of law principles. You agree that any legal action or proceeding shall be brought exclusively in the state or federal courts located in Missouri, and you consent to the personal jurisdiction and venue of such courts. The United Nations Convention on Contracts for the International Sale of Goods does not apply.</p>
                </Section>

                <Section id="severability" title="17. Severability">
                  <p>If any provision of these Terms is held to be invalid, illegal, or unenforceable by a court of competent jurisdiction, such invalidity, illegality, or unenforceability shall not affect any other provision, and these Terms shall be construed as if such provision had never been included. The remaining provisions shall remain in full force and effect.</p>
                </Section>

                <Section id="entire-agreement" title="18. Entire Agreement">
                  <p>These Terms, together with the Privacy Policy and any other policies or guidelines we post on the Services, constitute the entire agreement between you and the Company regarding the Services and supersede all prior and contemporaneous agreements, proposals, and understandings, whether written or oral. No waiver of any provision shall be deemed a further or continuing waiver of such provision or any other provision. Our failure to assert any right or provision under these Terms shall not constitute a waiver of such right or provision.</p>
                </Section>

                <Section id="contact" title="19. Contact Information">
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
