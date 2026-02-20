import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.us';
const EFFECTIVE_DATE = 'February 19, 2026';
const VERSION = '1.3';

const SECTIONS = [
  { id: 'scope', title: 'Scope' },
  { id: 'definitions', title: 'Definitions' },
  { id: 'lifetime-meaning', title: 'Lifetime Access — Meaning and Service Discontinuation' },
  { id: 'no-refund', title: 'No Refund Policy' },
  { id: 'refunds-required-by-law', title: 'Refunds Where Required by Law' },
  { id: 'digital-nature', title: 'Digital Nature of Services' },
  { id: 'purchase-confirmation', title: 'Purchase Confirmation' },
  { id: 'technical-support', title: 'Technical Support' },
  { id: 'policy-changes', title: 'Changes to This Policy' },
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

export default function Returns() {
  const [domain, setDomain] = useState('');
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Return & Refund Policy | {domain}</title>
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
                  <p className="text-xs text-gray-400">
                    <Link href="/terms" className="hover:text-gray-600 underline">Terms of Service</Link>
                    {' · '}
                    <Link href="/privacy" className="hover:text-gray-600 underline">Privacy Policy</Link>
                  </p>
                </div>
              </nav>
            </div>
          </aside>

          <main className="flex-1 min-w-0 pt-4 lg:pt-0">
            <article className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 sm:px-8 py-8 border-b border-gray-100">
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Return & Refund Policy</h1>
                <p className="mt-1 text-sm text-gray-500">Version {VERSION} · Effective {EFFECTIVE_DATE}</p>
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700">
                  <p className="font-medium text-gray-900">Binding Policy</p>
                  <p className="mt-1">
                    This Return & Refund Policy (&quot;Policy&quot;) is a binding disclosure of {COMPANY_NAME} (&quot;Company,&quot; &quot;we,&quot; or &quot;us&quot;) to users and purchasers of our digital services. By making any purchase, you (&quot;you&quot; or &quot;Purchaser&quot;) acknowledge that you have read, understood, and agree to be bound by this Policy. We offer lifetime access plans for digital services; all purchases are final and non-refundable except where otherwise required by applicable law.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="scope" title="1. Scope">
                  <p>This Policy applies to all purchases of digital services, products, and offerings made through the Services (including without limitation Vibez.lol, Perhaps.gay, and related domains operated by the Company). It is incorporated by reference into our Terms of Service and applies in addition to any purchase-specific terms. In the event of conflict between this Policy and the Terms of Service with respect to refunds, this Policy controls.</p>
                </Section>

                <Section id="definitions" title="2. Definitions">
                  <p>For purposes of this Policy: &quot;Services&quot; means the websites, applications, and digital offerings operated by the Company. &quot;Purchase&quot; or &quot;purchasing&quot; means any transaction whereby you pay for access to or use of the Services or any paid feature. <strong>&quot;Lifetime access&quot; means access for the duration of the Service&apos;s operation by the Company—i.e., the lifetime of the Service (the platform), not your lifetime.</strong> The Service may be discontinued, shut down, or materially changed at any time at our sole discretion. Other capitalized terms have the meanings given in the Terms of Service or Privacy Policy.</p>
                </Section>

                <Section id="lifetime-meaning" title="3. Lifetime Access — Meaning and Service Discontinuation">
                  <p><strong>&quot;Lifetime&quot; refers to the lifetime of the Service (the platform), not your lifetime.</strong> You understand and agree that when we offer &quot;lifetime access,&quot; we mean access for as long as we continue to operate and make the Service available. We do not guarantee that the Service will remain available for any particular period. We may discontinue, suspend, shut down, or materially change the Service at any time, with or without notice, at our sole discretion (including for business, technical, legal, or other reasons).</p>
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded text-[13px] mt-3">
                    <p className="font-medium text-gray-900">No guarantee of continued availability</p>
                    <p className="mt-1">If you purchase today and we discontinue or shut down the Service tomorrow (or at any later time), your &quot;lifetime&quot; access ends at that time. You are not entitled to a refund, prorated or otherwise, or to any continued access, data export, or substitute service. You purchase with the understanding that the Service may cease to exist at any time. We have no obligation to keep the Service available for any minimum period.</p>
                  </div>
                </Section>

                <Section id="no-refund" title="4. No Refund Policy">
                  <p>The Company offers lifetime access plans for its digital services. Due to the digital nature of these offerings and the immediate access granted upon purchase, we maintain a strict no-refund policy for change of mind, partial use, or dissatisfaction. <strong>All purchases are final and non-refundable</strong> except where a refund is required by applicable law (see Section 5). We do not voluntarily provide refunds for change of mind, partial use, or dissatisfaction with the Services.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] mt-3">
                    <p className="uppercase tracking-wide font-medium text-gray-700">By completing a purchase, you acknowledge and agree that all sales are final except as required by law. You waive any right to request a refund, initiate a chargeback, or dispute the transaction with your payment provider, except where such right cannot be waived under applicable law. Unauthorized chargebacks or disputes may result in suspension or termination of your account and may be pursued to the fullest extent permitted by law.</p>
                  </div>
                </Section>

                <Section id="refunds-required-by-law" title="5. Refunds Where Required by Law">
                  <p>Nothing in this Policy limits or excludes your mandatory legal rights. Where applicable law in your jurisdiction requires us to provide a refund (for example, statutory cooling-off or withdrawal rights that have not been validly waived, non-delivery of the purchased service, or where the service is defective and we cannot remedy it), we will provide a refund in accordance with that law. Eligibility and process may vary by jurisdiction. To request a refund that you believe is required by law, contact us at {COMPANY_EMAIL_LEGAL} with your order details and the legal basis for your request. We will consider such requests in good faith and in accordance with applicable law.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px] mt-3">
                    <p className="font-medium text-gray-900">This Policy does not affect your statutory rights.</p>
                    <p className="mt-1">If you are a consumer in a jurisdiction that grants non-waivable refund or cancellation rights (e.g., for non-conforming or undelivered goods or services), those rights remain available to you. We will not treat any term in this Policy as overriding such rights where the law does not permit it.</p>
                  </div>
                </Section>

                <Section id="digital-nature" title="6. Digital Nature of Services">
                  <p>We provide digital services (e.g., link-in-bio pages, profiles, and related features). These are digital products or services that are delivered electronically with immediate access upon purchase. They cannot be physically &quot;returned&quot; and are not eligible for refund. Upon completion of your purchase, delivery is deemed to have occurred when access is granted. To the maximum extent permitted by applicable law, you have no right of withdrawal, cooling-off period, or cancellation once access has been provided. Any statutory rights that cannot be waived remain reserved.</p>
                </Section>

                <Section id="purchase-confirmation" title="7. Purchase Confirmation">
                  <p>Before completing any purchase, you are responsible for: (a) reviewing the features and terms included in your plan; (b) confirming that you understand this is a lifetime purchase with no refund option except where required by law; (c) having read and agreed to our Terms of Service and this Policy; and (d) verifying that your payment details and billing information are correct. We are not responsible for errors made by you during the purchase process, including incorrect payment information or mistaken purchases. All sales are final upon confirmation of payment.</p>
                </Section>

                <Section id="technical-support" title="8. Technical Support">
                  <p>We do not offer refunds but are committed to providing technical support on a best-effort basis so that you can access and use your purchase. If you experience technical issues, our support team may be available to assist in accordance with our support practices. Support is provided &quot;as is&quot; and does not create any obligation to provide a refund. Inability to resolve a technical issue does not entitle you to a refund, unless otherwise required by applicable law. We may modify or discontinue support offerings at any time without liability.</p>
                </Section>

                <Section id="policy-changes" title="9. Changes to This Policy">
                  <p>We may modify this Policy at any time at our sole discretion. Changes are effective upon posting to the Services with an updated effective date. We are not obligated to provide individual notice. Changes do not affect the refund eligibility of purchases made before the change; the Policy in effect at the time of your purchase governs that purchase. Your continued use of the Services or any subsequent purchase after a change constitutes acceptance of the revised Policy.</p>
                </Section>

                <Section id="contact" title="10. Contact Us">
                  <p>For questions regarding this Policy or purchases:</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                    <p className="font-medium text-gray-900">{COMPANY_NAME}</p>
                    <p className="mt-2 text-sm">Support: <Link href="/support" className="text-gray-900 underline">Visit support page</Link></p>
                    <p className="text-sm">Legal: <a href={`mailto:${COMPANY_EMAIL_LEGAL}`} className="text-gray-900 underline">{COMPANY_EMAIL_LEGAL}</a></p>
                    <p className="text-sm">Payment processing: <a href="https://stripe.com/contact" target="_blank" rel="noopener noreferrer" className="text-gray-900 underline">Stripe</a></p>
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
