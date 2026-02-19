import Head from 'next/head';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, Link2, Menu } from 'lucide-react';

const COMPANY_NAME = 'KiteHouse Labs, LLC';
const COMPANY_EMAIL_LEGAL = 'legal@kitehouse.io';
const EFFECTIVE_DATE = 'December 17, 2025';

const SECTIONS = [
  { id: 'no-refund', title: 'No Refund Policy' },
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
                <p className="mt-1 text-sm text-gray-500">Effective {EFFECTIVE_DATE}</p>
                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded text-sm text-gray-700">
                  <p className="font-medium text-gray-900">Important</p>
                  <p className="mt-1">
                    We offer lifetime access plans for digital services. All purchases are final and non-refundable. By making a purchase you acknowledge that you have read this policy and agree to its terms.
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <Section id="no-refund" title="1. No Refund Policy">
                  <p>{domain} offers lifetime access plans for our digital services. Due to the nature of these plans and immediate access upon purchase, we maintain a strict no-refund policy. All purchases are final and non-refundable.</p>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded text-[13px]">
                    <p className="uppercase tracking-wide">By making a purchase you acknowledge and agree that all sales are final. You waive any right to request a refund, chargeback, or dispute the transaction.</p>
                  </div>
                </Section>

                <Section id="digital-nature" title="2. Digital Nature of Services">
                  <p>We provide digital services (e.g. link-in-bio pages and related features). These are digital products with immediate access and lifetime value; they cannot be &quot;returned&quot; or &quot;refunded.&quot; Upon purchase you gain immediate access, which constitutes delivery. There is no right of withdrawal or cooling-off period for these digital services.</p>
                </Section>

                <Section id="purchase-confirmation" title="3. Purchase Confirmation">
                  <p>Before purchasing, please review the features included in your plan, confirm you understand this is a lifetime purchase with no refund option, confirm you have read our Terms of Service, and verify your payment details. We are not responsible for errors made during the purchase process.</p>
                </Section>

                <Section id="technical-support" title="4. Technical Support">
                  <p>We do not offer refunds but are committed to providing technical support so you can get the most from your purchase. If you experience technical issues, our support team is available to assist. Support is provided on a best-effort basis; inability to resolve an issue does not entitle you to a refund.</p>
                </Section>

                <Section id="policy-changes" title="5. Changes to This Policy">
                  <p>We may modify this policy at any time. Changes are effective upon posting. Changes do not affect purchases made before the change.</p>
                </Section>

                <Section id="contact" title="6. Contact Us">
                  <p>For questions about this policy:</p>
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
