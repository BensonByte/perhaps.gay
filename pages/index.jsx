/* eslint-disable @next/next/no-img-element */
import {
  ArrowRight,
  Check,
  Link2,
  ChevronRight,
  Eye,
  Users,
  Sparkles,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { BadgeMinimal } from '@/components/ui/badge';

const DemoModal = dynamic(() => import('@/components/shared/demo-modal'), {
  ssr: false,
});

const Home = () => {
  const session = useSession();
  const isAuthenticated = session.status === 'authenticated';
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [domain, setDomain] = useState('');

  const { data: combinedData } = useQuery({
    queryKey: ['homeData'],
    queryFn: async () => {
      const response = await axios.get('/api/popular-creators');
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const stats = combinedData?.stats;
  const popularCreators = combinedData?.popularCreators;

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} | The Link in Bio Platform</title>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        <meta property="og:title" content="The free link in bio tool" />
        <meta
          property="og:description"
          content="A free link in bio tool that helps you easily manage your links."
        />
        <meta property="og:image" content="https://vibez.lol/og.png" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <div className="min-h-screen bg-white text-gray-900">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-base">{domain}</span>
              </Link>

              <div className="hidden md:flex items-center gap-8">
                <Link
                  href="#features"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Features
                </Link>
                <Link
                  href="#pricing"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  href="/support"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Support
                </Link>
              </div>

              <div className="flex items-center gap-3">
                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className="text-sm text-gray-500 hover:text-gray-900 transition-colors hidden sm:block"
                  >
                    Sign in
                  </Link>
                )}
                <Link
                  href={isAuthenticated ? '/admin' : '/register'}
                  className="h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center"
                >
                  {isAuthenticated ? 'Dashboard' : 'Get Started'}
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="pt-32 pb-20 md:pt-40 md:pb-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 text-gray-500" />
                <span className="text-xs text-gray-600">
                  Free forever — no credit card required
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6"
              >
                Everything you are.
                <br />
                <span className="text-gray-400">In one link.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-base md:text-lg text-gray-500 max-w-xl mx-auto mb-8"
              >
                Share your content, social profiles, and contact info on a
                single page that looks great on any device.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3"
              >
                <Link
                  href="/register"
                  className="w-full sm:w-auto h-11 px-6 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  Claim your link
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setShowDemoModal(true)}
                  className="w-full sm:w-auto h-11 px-6 text-gray-600 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  See demo
                </button>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="flex items-center justify-center gap-12 mt-16 pt-8 border-t border-gray-100"
              >
                {[
                  {
                    value: stats?.totalViews?.toLocaleString() || '0',
                    label: 'Page Views',
                    icon: Eye,
                  },
                  {
                    value: stats?.totalLinks?.toLocaleString() || '0',
                    label: 'Links Created',
                    icon: Link2,
                  },
                  {
                    value: stats?.totalUsers?.toLocaleString() || '0',
                    label: 'Users',
                    icon: Users,
                  },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stat.value}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Product Screenshot */}
        <section className="pb-20 md:pb-32">
          <div className="max-w-5xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-100 border-b border-gray-200">
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white rounded px-3 py-1 text-xs text-gray-400 border border-gray-200">
                      {domain}/admin
                    </div>
                  </div>
                </div>
                <Image
                  src="/assets/new_shot.png"
                  alt="Dashboard"
                  width={1200}
                  height={700}
                  className="w-full"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 md:py-28 bg-gray-50">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-3">
                Everything you need
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                Powerful features to help you connect with your audience.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Unlimited Links',
                  description:
                    'Add as many links as you need. No limits, ever.',
                },
                {
                  title: 'Beautiful Themes',
                  description:
                    'Choose from dozens of themes or create your own.',
                },
                {
                  title: 'Detailed Analytics',
                  description: 'Track views, clicks, and audience insights.',
                },
                {
                  title: 'Lightning Fast',
                  description: 'Your page loads instantly on any device.',
                },
                {
                  title: 'Privacy Focused',
                  description: 'Your data stays yours. We never sell it.',
                },
                {
                  title: 'Mobile Optimized',
                  description: 'Looks perfect on every screen size.',
                },
              ].map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-colors"
                >
                  <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                    <Check className="w-4 h-4 text-gray-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Creators Section */}
        {popularCreators && popularCreators.length > 0 && (
          <section className="py-20 md:py-28">
            <div className="max-w-6xl mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-10"
              >
                <h2 className="text-2xl font-semibold mb-2">
                  Trusted by creators
                </h2>
                <p className="text-gray-500">Join thousands using {domain}</p>
              </motion.div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {popularCreators?.slice(0, 6).map((creator, index) =>
                  creator ? (
                    <motion.div
                      key={creator.handle}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Link
                        href={`/${creator.handle}`}
                        className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-xl p-3 transition-colors group"
                      >
                        <div className="relative w-10 h-10 flex-shrink-0">
                          <Image
                            src={creator.image || '/default-avatar.png'}
                            alt={creator.name || creator.handle}
                            fill
                            className={`object-cover ${
                              creator.profilePictureShape === 'square'
                                ? 'rounded-lg'
                                : 'rounded-full'
                            }`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium text-gray-900 truncate group-hover:text-gray-600 transition-colors">
                              {creator.name || creator.handle}
                            </span>
                            {creator.isVerified && (
                              <BadgeMinimal type="verified" size="sm" />
                            )}
                            {creator.isStaff && (
                              <BadgeMinimal type="staff" size="sm" />
                            )}
                            {creator.isPartner && (
                              <BadgeMinimal type="partner" size="sm" />
                            )}
                            {creator.isEarlySupporter && (
                              <BadgeMinimal type="earlySupporter" size="sm" />
                            )}
                          </div>
                          <p className="text-xs text-gray-400">
                            @{creator.handle}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-400 transition-colors" />
                      </Link>
                    </motion.div>
                  ) : null
                )}
              </div>
            </div>
          </section>
        )}

        {/* Pricing Section */}
        <section id="pricing" className="py-20 md:py-28 bg-gray-50">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-3">
                Simple pricing
              </h2>
              <p className="text-gray-500">
                Start free. Upgrade when you're ready.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {/* Free */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="bg-white border border-gray-200 rounded-xl p-6"
              >
                <div className="mb-5">
                  <h3 className="font-medium text-gray-900">Free</h3>
                  <p className="text-sm text-gray-400">
                    Everything to get started
                  </p>
                </div>
                <div className="mb-5">
                  <span className="text-4xl font-semibold">$0</span>
                  <span className="text-gray-400 text-sm ml-1">forever</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {[
                    'Up to 5 links',
                    'Basic themes',
                    'Mobile optimized',
                    'Standard support',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-gray-600"
                    >
                      <Check className="w-4 h-4 text-gray-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className="block w-full text-center h-10 leading-10 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Get started free
                </Link>
              </motion.div>

              {/* Pro */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="bg-gray-900 text-white rounded-xl p-6 relative"
              >
                <div className="absolute top-4 right-4 bg-amber-400 text-amber-900 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Best Value
                </div>
                <div className="mb-5">
                  <h3 className="font-medium">Pro</h3>
                  <p className="text-sm text-gray-400">For serious creators</p>
                </div>
                <div className="mb-5">
                  <span className="text-4xl font-semibold">$6.99</span>
                  <span className="text-gray-400 text-sm ml-1">one-time</span>
                </div>
                <p className="text-xs text-gray-500 -mt-3 mb-4">
                  Lifetime access • No subscription
                </p>
                <ul className="space-y-2.5 mb-6">
                  {[
                    'Unlimited links',
                    'Advanced analytics',
                    'Premium themes',
                    'No branding',
                    'Priority support',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-gray-300"
                    >
                      <Check className="w-4 h-4 text-gray-500" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/onboarding/upgrade"
                  className="block w-full text-center h-10 leading-10 text-sm font-medium bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Get Pro — $6.99
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 md:py-28">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl sm:text-4xl font-semibold mb-4">
                Ready to get started?
              </h2>
              <p className="text-gray-500 mb-8">
                Create your free page in seconds. No credit card required.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 h-11 px-6 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
              >
                Create your page
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            {/* Main footer content */}
            <div className="py-12 grid grid-cols-2 md:grid-cols-6 gap-8">
              {/* Brand */}
              <div className="col-span-2">
                <Link href="/" className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center">
                    <Link2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-900">{domain}</span>
                </Link>
                <p className="text-sm text-gray-500 leading-relaxed max-w-xs mb-4">
                  The modern link in bio platform. Share everything you create,
                  curate and sell online — all from one simple link.
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="https://x.com/InactiveBen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="https://github.com/BensonByte"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Links */}
              {[
                {
                  title: 'Product',
                  links: [
                    { name: 'Features', href: '#features' },
                    { name: 'Pricing', href: '#pricing' },
                    { name: 'Changelog', href: '/changelogs' },
                    {
                      name: 'Demo',
                      href: '#',
                      onClick: () => setShowDemoModal(true),
                    },
                  ],
                },
                {
                  title: 'Resources',
                  links: [
                    { name: 'Support', href: '/support' },
                    { name: 'Appeals', href: '/appeals' },
                    { name: 'Data Sharing', href: '/data-sharing' },
                  ],
                },
                {
                  title: 'Company',
                  links: [
                    { name: 'Careers', href: '/careers' },
                    { name: 'Privacy', href: '/privacy' },
                    { name: 'Terms', href: '/terms' },
                    { name: 'Refunds', href: '/returns' },
                  ],
                },
              ].map((group) => (
                <div key={group.title}>
                  <p className="text-sm font-semibold text-gray-900 mb-4">
                    {group.title}
                  </p>
                  <ul className="space-y-3">
                    {group.links.map((link) => (
                      <li key={link.name}>
                        {link.onClick ? (
                          <button
                            onClick={link.onClick}
                            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                          >
                            {link.name}
                          </button>
                        ) : (
                          <Link
                            href={link.href}
                            className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                          >
                            {link.name}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* CTA */}
              <div className="col-span-2 md:col-span-1">
                <p className="text-sm font-semibold text-gray-900 mb-4">
                  Get Started
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Create your free page in seconds.
                </p>
                <Link
                  href="/register"
                  className="inline-flex h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors items-center"
                >
                  Sign up free
                </Link>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="py-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-400">
                © {new Date().getFullYear()} {domain}. All rights reserved.
              </p>
              <div className="flex items-center gap-6">
                <Link
                  href="/privacy"
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Privacy
                </Link>
                <Link
                  href="/terms"
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Terms
                </Link>
                <Link
                  href="/support"
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Support
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <DemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
      />
    </>
  );
};

export default Home;
