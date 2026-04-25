import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link2, Mail, Loader2 } from 'lucide-react';
import VersionBadge from '@/components/shared/VersionBadge';

export default function Preferences() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [domain, setDomain] = useState('');
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (status === 'unauthenticated') {
      setLoading(false);
      return;
    }
    if (status !== 'authenticated' || !session?.user?.id) return;

    const fetchAccount = async () => {
      try {
        const { data } = await axios.get('/api/account');
        setMarketingEmails(data.marketingEmails ?? false);
      } catch {
        toast.error('Failed to load preferences');
      } finally {
        setLoading(false);
      }
    };
    fetchAccount();
  }, [status, session?.user?.id]);

  const handleToggleMarketing = async (value) => {
    setSaving(true);
    try {
      await axios.patch('/api/account', { marketingEmails: value });
      setMarketingEmails(value);
      toast.success(value ? 'You’re opted in to marketing emails.' : 'You’re unsubscribed from marketing emails.');
    } catch {
      toast.error('Failed to update preference');
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <>
        <Head>
          <title>Email preferences – {domain}</title>
        </Head>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <>
        <Head>
          <title>Email preferences – {domain}</title>
        </Head>
        <div className="min-h-screen flex flex-col bg-gray-50">
          <header className="border-b border-gray-200 bg-white">
            <div className="max-w-xl mx-auto px-4 py-4 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 text-gray-900 font-semibold">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-white" />
                </div>
                {domain}
              </Link>
            </div>
          </header>
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
              <Mail className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h1 className="text-xl font-semibold text-gray-900">Email preferences</h1>
              <p className="mt-2 text-sm text-gray-500">
                Sign in to manage your email preferences and unsubscribe from marketing emails.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex items-center justify-center h-10 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
              >
                Sign in
              </Link>
              <p className="mt-6 text-center">
                <VersionBadge />
              </p>
            </div>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Email preferences – {domain}</title>
      </Head>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <header className="border-b border-gray-200 bg-white">
          <div className="max-w-xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-gray-900 font-semibold">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              {domain}
            </Link>
            <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-900">
              Dashboard
            </Link>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            <h1 className="text-xl font-semibold text-gray-900">Email preferences</h1>
            <p className="mt-1 text-sm text-gray-500">
              Choose whether you receive marketing and product update emails.
            </p>

            <div className="mt-6 flex items-center justify-between py-4 border-t border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Marketing emails</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Product updates, tips, and occasional promotions. You can unsubscribe anytime.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={marketingEmails}
                disabled={saving}
                onClick={() => handleToggleMarketing(!marketingEmails)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:opacity-50 ${
                  marketingEmails ? 'bg-gray-900' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
                    marketingEmails ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Transactional emails (e.g. login alerts, account changes) are always sent and are not affected by this setting.
            </p>

            <p className="mt-8 text-center">
              <VersionBadge />
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
