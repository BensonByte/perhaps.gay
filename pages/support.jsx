import { useState, useEffect } from 'react';
import { Link2, Send, ArrowLeft } from 'lucide-react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import axios from 'axios';
import confetti from 'canvas-confetti';

const fireConfetti = () => {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
};

export default function SupportPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  useEffect(() => {
    if (router.isReady) {
      const { subject, message } = router.query;
      setFormData((prev) => ({
        ...prev,
        email: session?.user?.email || '',
        subject: subject || '',
        message: message || '',
      }));
    }
  }, [router.isReady, router.query, session?.user?.email]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post('/api/support', formData);
      if (response.data.success) {
        fireConfetti();
        toast.success('Message sent! We will get back to you soon.');
        setFormData({
          email: session?.user?.email || '',
          subject: '',
          message: '',
        });
        if (formData.subject?.toLowerCase().includes('report')) {
          setTimeout(() => router.back(), 2000);
        }
      } else {
        throw new Error('Failed');
      }
    } catch (error) {
      const msg = error.response?.data?.rateLimitReached
        ? 'Too many submissions. Please try again later.'
        : error.response?.data?.error || 'Failed to send. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Support – {domain}</title>
        <meta name="description" content="Get help with your account" />
      </Head>

      <div className="min-h-screen bg-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-900 rounded flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">{domain}</span>
          </Link>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-semibold text-gray-900">
                Contact Support
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Need help? Fill out the form and we will get back to you.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="w-full h-10 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What is this about?"
                  className="w-full h-10 px-3 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Describe your issue or question..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:outline-none focus:border-gray-400"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Sending...'
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>

            <p className="text-xs text-gray-400 text-center mt-6">
              We typically respond within 24-48 hours.
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <Link href="/terms" className="hover:text-gray-600">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-gray-600">
              Privacy
            </Link>
          </div>
        </footer>
      </div>
    </>
  );
}
