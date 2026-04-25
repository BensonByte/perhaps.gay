import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession, signOut } from 'next-auth/react';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Link2, Loader2, ExternalLink, FileText, ShieldCheck, ArrowRight, UserX } from 'lucide-react';

function formatTermsEffectiveDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null;
  try {
    const [y, m, day] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, day);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return null;
  }
}

export default function AcceptTerms({ termsEffectiveDate = null, termsEffectiveDateFormatted = null, isReacceptance = false }) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [refundAccepted, setRefundAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isClosingAccount, setIsClosingAccount] = useState(false);
  const [showCloseAccountDialog, setShowCloseAccountDialog] = useState(false);
  const [domain, setDomain] = useState('');
  const router = useRouter();
  const { data: session, status, update: updateSession } = useSession();
  const effectiveDateLabel = termsEffectiveDateFormatted || formatTermsEffectiveDate(termsEffectiveDate);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  const handleSubmit = async () => {
    if (!termsAccepted || !refundAccepted) {
      toast.error('You must accept all agreements to continue.');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post('/api/accept-terms', {
        termsAccepted: true,
        refundPolicyAccepted: true,
      });
      await updateSession();
      router.push('/onboarding');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseAccount = async () => {
    setIsClosingAccount(true);
    try {
      await axios.delete('/api/edit');
      toast.success('Account closed.');
      await signOut({ callbackUrl: '/' });
      router.push('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to close account. Please try again.');
      setIsClosingAccount(false);
      setShowCloseAccountDialog(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{isReacceptance ? 'Terms Updated' : 'Agreement Required'} – {domain}</title>
      </Head>

      <div className="min-h-screen bg-gray-50/50">
        <header className="bg-white border-b border-gray-200/80">
          <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{domain}</span>
            </div>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
              </div>
              {isReacceptance ? (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium mb-3">
                    Terms updated
                  </div>
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                    Our terms have been updated
                  </h1>
                  <p className="text-sm text-gray-500 mt-1.5 max-w-md mx-auto">
                    We&apos;ve updated our Terms of Service, Privacy Policy, or Refund Policy. You must review and accept the updated agreements to continue using your account.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
                    Agreement to Terms and Policies
                  </h1>
                  <p className="text-sm text-gray-500 mt-1.5 max-w-md mx-auto">
                    Before you can access your account, you must read and accept the following legal agreements. Your acceptance will be recorded and constitutes a binding agreement.
                  </p>
                </>
              )}
              {effectiveDateLabel && (
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Terms effective as of {effectiveDateLabel}
                </p>
              )}
            </div>

            {/* Legal notice */}
            <div className="mb-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
              <p className="text-xs text-amber-800 leading-relaxed">
                {isReacceptance ? (
                  <>
                    <strong>Important:</strong> By checking the boxes below and clicking &quot;I Agree and Continue&quot;, you confirm that you have read, understood, and agree to be legally bound by the <em>updated</em> documents. If you do not agree, you may close your account below; continued use requires acceptance of the current terms.
                  </>
                ) : (
                  <>
                    <strong>Important:</strong> By checking the boxes below and clicking &quot;I Agree and Continue&quot;, you confirm that you have read, understood, and agree to be legally bound by these documents. If you do not agree, you may not use this service. You may withdraw your consent only by closing your account; continued use constitutes ongoing acceptance.
                  </>
                )}
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
              <label className="flex items-start gap-3.5 p-5 cursor-pointer hover:bg-gray-50/50 transition-colors rounded-t-xl">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500/20 focus:ring-offset-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-semibold text-gray-900">Terms of Service & Privacy Policy</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    I have read, understood, and agree to be bound by the{' '}
                    <Link
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2 inline-flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Terms of Service
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </Link>{' '}
                    and the{' '}
                    <Link
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2 inline-flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Privacy Policy
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </Link>
                    , and I consent to the collection, use, and disclosure of my information as described therein.
                  </p>
                </div>
              </label>

              <div className="border-t border-gray-100 mx-5" />

              <label className="flex items-start gap-3.5 p-5 cursor-pointer hover:bg-gray-50/50 transition-colors rounded-b-xl">
                <input
                  type="checkbox"
                  checked={refundAccepted}
                  onChange={(e) => setRefundAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500/20 focus:ring-offset-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-semibold text-gray-900">Return & Refund Policy</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    I have read, understood, and agree to the{' '}
                    <Link
                      href="/returns"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2 inline-flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Return & Refund Policy
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </Link>
                    . I acknowledge that all sales are final and that I will not be entitled to a refund except as expressly stated in that policy.
                  </p>
                </div>
              </label>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isLoading || !termsAccepted || !refundAccepted}
              className="w-full h-11 mt-5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  I Agree and Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center mt-5 leading-relaxed">
              Your acceptance and the date of acceptance are recorded on our systems. You may review these policies at any time from your account settings or from the links above.
            </p>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center mb-2">
                Don&apos;t want to continue?
              </p>
              <button
                type="button"
                onClick={() => setShowCloseAccountDialog(true)}
                disabled={isLoading || isClosingAccount}
                className="w-full text-center text-sm text-gray-500 hover:text-red-600 transition-colors flex items-center justify-center gap-2 py-2"
              >
                <UserX className="w-4 h-4" />
                Close my account
              </button>
            </div>
          </motion.div>
        </main>
      </div>

      {/* Close account confirmation */}
      <AlertDialog.Root open={showCloseAccountDialog} onOpenChange={setShowCloseAccountDialog}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-xl p-6 shadow-xl">
            <AlertDialog.Title className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <UserX className="w-4 h-4 text-red-500" />
              Close account?
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm text-gray-500 leading-relaxed">
              Closing your account will permanently delete it and all associated data. This cannot be undone.
            </AlertDialog.Description>
            <div className="mt-5 flex gap-2.5 justify-end">
              <AlertDialog.Cancel className="h-9 px-4 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={handleCloseAccount}
                className="h-9 px-4 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
              >
                {isClosingAccount ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Close account'
                )}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}

export async function getServerSideProps(context) {
  const { getServerSession } = await import('next-auth');
  const { authOptions } = await import('@/pages/api/auth/[...nextauth]');
  const { db } = await import('@/lib/db');

  const termsEffectiveDate = process.env.TERMS_EFFECTIVE_DATE || null;
  let termsEffectiveDateFormatted = null;
  if (termsEffectiveDate) {
    try {
      const [y, m, day] = termsEffectiveDate.split('-').map(Number);
      const date = new Date(y, m - 1, day);
      termsEffectiveDateFormatted = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      // leave null
    }
  }

  let isReacceptance = false;
  const session = await getServerSession(context.req, context.res, authOptions);
  if (session?.user?.id && termsEffectiveDate) {
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { termsEffectiveDateAccepted: true },
    });
    isReacceptance = !!(user?.termsEffectiveDateAccepted != null && user.termsEffectiveDateAccepted !== termsEffectiveDate);
  }

  return {
    props: {
      termsEffectiveDate,
      termsEffectiveDateFormatted,
      isReacceptance,
    },
  };
}
