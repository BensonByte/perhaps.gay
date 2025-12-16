import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Loader2, Check, X, Users, ArrowRight } from 'lucide-react';
import Head from 'next/head';
import Link from 'next/link';

export default function AcceptInvite() {
  const router = useRouter();
  const { token } = router.query;
  const { data: session, status } = useSession();
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Fetch invite details
  useEffect(() => {
    if (!token) return;

    const fetchInvite = async () => {
      try {
        const res = await axios.get(`/api/collaborators/invite-details?token=${token}`);
        setInvite(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Invalid or expired invitation');
      } finally {
        setLoading(false);
      }
    };

    fetchInvite();
  }, [token]);

  const handleAccept = async () => {
    if (!session) {
      // Redirect to login with callback
      router.push(`/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`);
      return;
    }

    setAccepting(true);
    try {
      await axios.post('/api/collaborators/accept', { token });
      setSuccess(true);
      setTimeout(() => {
        router.push('/admin');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept invitation');
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Collaboration Invite – Vibez</title>
      </Head>

      <div className="min-h-screen bg-white flex flex-col">
        <header className="border-b border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-black" />
              <span className="text-sm font-medium text-gray-900">Vibez</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
          >
            {error && !success ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                  <X className="w-6 h-6 text-red-600" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Invitation Error
                </h1>
                <p className="text-sm text-gray-500 mb-6">{error}</p>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : success ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-green-600" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  You're in!
                </h1>
                <p className="text-sm text-gray-500 mb-6">
                  You can now edit {invite?.sender?.name || invite?.sender?.handle}'s page
                </p>
                <p className="text-xs text-gray-400">Redirecting to dashboard...</p>
              </div>
            ) : invite ? (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-gray-600" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Collaboration Invite
                </h1>
                <p className="text-sm text-gray-500 mb-6">
                  <strong>{invite.sender?.name || invite.sender?.handle}</strong> has invited you to collaborate on their Vibez page.
                </p>

                <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-500">Page</span>
                    <a 
                      href={`https://vibez.lol/${invite.sender?.handle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-gray-900 hover:underline"
                    >
                      vibez.lol/{invite.sender?.handle}
                    </a>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">Your role</span>
                    <span className="text-sm font-medium text-gray-900 capitalize">{invite.role}</span>
                  </div>
                </div>

                {status === 'loading' ? (
                  <button
                    disabled
                    className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-lg flex items-center justify-center"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </button>
                ) : session ? (
                  <button
                    onClick={handleAccept}
                    disabled={accepting}
                    className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {accepting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Accept Invitation
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleAccept}
                    className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2"
                  >
                    Sign in to Accept
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <p className="mt-4 text-xs text-gray-400">
                  Expires {new Date(invite.expiresAt).toLocaleDateString()}
                </p>
              </div>
            ) : null}
          </motion.div>
        </main>
      </div>
    </>
  );
}



