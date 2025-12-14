import Link from 'next/link';
import Form from '@/components/shared/form/form';
import { Link2, ArrowUpRight, Check } from 'lucide-react';
import Head from 'next/head';
import { useState, useEffect } from 'react';

const features = [
  'Unlimited links on your page',
  'Custom themes and styling',
  'Analytics and insights',
  'Social media integration',
];

export default function Register() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>Create Account – {domain}</title>
      </Head>

      <div className="min-h-screen flex">
        {/* Left Side - Decorative */}
        <div className="hidden lg:flex lg:flex-1 bg-gray-950 relative overflow-hidden">
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-black" />

          {/* Subtle Grid Pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col justify-between p-12 w-full">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-gray-900" />
              </div>
              <span className="text-base font-semibold text-white">
                {domain}
              </span>
            </Link>

            <div>
              <h2 className="text-3xl font-semibold text-white tracking-tight leading-tight">
                Start for free,
                <br />
                upgrade when ready.
              </h2>
              <p className="mt-4 text-gray-400 text-base max-w-xs mb-8">
                Join thousands of creators who use our platform to share their
                links.
              </p>

              <ul className="space-y-3">
                {features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-gray-300"
                  >
                    <div className="w-5 h-5 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-gray-400" />
                    </div>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm text-white hover:text-gray-300 transition-colors"
              >
                Already have an account?
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Decorative Circles */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-gray-800 rounded-full opacity-20 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gray-700 rounded-full opacity-10 blur-3xl" />
        </div>

        {/* Right Side - Form */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Header */}
          <header className="px-8 py-6 flex items-center justify-between lg:justify-end">
            <Link href="/" className="lg:hidden flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-semibold text-gray-900">
                {domain}
              </span>
            </Link>
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Sign in
            </Link>
          </header>

          {/* Form Container */}
          <main className="flex-1 flex items-center justify-center px-8 pb-12">
            <div className="w-full max-w-sm">
              <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
                  Create your account
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                  Get started for free. No credit card required.
                </p>
              </div>

              <Form type="register" />

              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-xs text-gray-400 text-center">
                  By creating an account, you agree to our{' '}
                  <Link
                    href="/terms"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Terms
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/privacy"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
