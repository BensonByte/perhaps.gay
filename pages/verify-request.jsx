import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { Mail, Clock, ArrowLeft, Inbox, Link2 } from 'lucide-react';
import Link from 'next/link';

export default function VerifyRequest() {
  const [domain, setDomain] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const router = useRouter();
  const { email } = router.query;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDomain(window.location.host);
      const params = new URLSearchParams(window.location.search);
      const codeFromParams = params.get('code');
      if (codeFromParams) {
        setExpectedCode(codeFromParams);
      }
    }
  }, []);

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      const nextInput = document.querySelector(
        `input[name="code-${index + 1}"]`
      );
      if (nextInput) nextInput.focus();
    }

    if (index === 5 && value) {
      const fullCode = [...newCode.slice(0, 5), value].join('');
      if (fullCode.length === 6) {
        handleVerify(fullCode);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.querySelector(
        `input[name="code-${index - 1}"]`
      );
      if (prevInput) {
        prevInput.focus();
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    const newCode = [...code];
    for (let i = 0; i < pastedData.length; i++) {
      newCode[i] = pastedData[i];
    }
    setCode(newCode);

    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (fullCode = code.join('')) => {
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    const callbackUrl = router.query.callbackUrl || '/admin';
    const email = router.query.email;

    if (fullCode === expectedCode) {
      try {
        const response = await fetch('/api/auth/verify-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: fullCode, email }),
        });

        if (response.ok) {
          await router.push(callbackUrl);
        } else {
          const error = await response.json();
          throw new Error(error.message);
        }
      } catch (error) {
        console.error('Verification error:', error);
        setError(
          error.message || 'Error during verification. Please try again.'
        );
      }
    } else {
      setError(
        'Invalid verification code. Please check your email for the latest code.'
      );
      setCode(['', '', '', '', '', '']);
      const firstInput = document.querySelector('input[name="code-0"]');
      if (firstInput) firstInput.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50"
    >
      <Head>
        <title>{domain} | Check Your Email</title>
      </Head>

      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/login"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to login</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gray-900 rounded-lg flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">{domain}</span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Check your inbox
            </h1>
            <p className="text-sm text-gray-600">
              We've sent you a magic link to sign in
            </p>
            {email && (
              <p className="text-sm text-gray-500 mt-2">
                Sent to:{' '}
                <span className="font-medium text-gray-900">{email}</span>
              </p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              From: support@vibez.lol
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
          >
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Valid for 24 hours
                </p>
                <p className="text-xs text-gray-500">
                  The magic link will expire in 24 hours.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center flex-shrink-0">
                <Inbox className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Check your spam
                </p>
                <p className="text-xs text-gray-500">
                  If you don't see the email, check your spam folder.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
