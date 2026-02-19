/* eslint-disable @next/next/no-img-element */
import {
  ArrowRight,
  Check,
  Link2,
  ChevronRight,
  Users,
  Sparkles,
  Shield,
  BarChart3,
  Building2,
  Globe,
  ChevronDown,
  Zap,
  Lock,
  HeadphonesIcon,
  Palette,
  TrendingUp,
  Award,
  Mail,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import VersionBadge from '@/components/shared/VersionBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

// Business FAQ data
const faqs = [
  {
    q: 'Can my whole team use this?',
    a: "Currently, each team member needs their own account. We're building team workspaces with shared analytics and centralized billing — coming soon.",
  },
  {
    q: 'Do you offer volume discounts?',
    a: "Yes! For teams of 5+, we offer custom pricing. Reach out to us and we'll put together a package that works for your organization.",
  },
  {
    q: 'Can we use our own branding?',
    a: 'Absolutely. Pro accounts can fully customize colors, fonts, and remove all platform branding. Your page, your brand.',
  },
  {
    q: 'What kind of analytics do we get?',
    a: 'Track page views, link clicks, visitor locations, device types, and trends over time. Export reports anytime for your team or stakeholders.',
  },
  {
    q: 'Is our data secure?',
    a: 'Yes. We use industry-standard encryption, never sell your data, and comply with GDPR. Your business data stays yours.',
  },
  {
    q: 'Do you offer invoicing for businesses?',
    a: "Yes, we can provide invoices for business purchases. Just reach out after purchasing and we'll send one over.",
  },
];

// Business benefits
const benefits = [
  {
    icon: TrendingUp,
    title: 'Drive More Traffic',
    description:
      'Turn every social profile into a conversion opportunity. One link that leads customers exactly where you want them.',
  },
  {
    icon: BarChart3,
    title: 'Measure Everything',
    description:
      'Know which links perform, where visitors come from, and what content converts. Data-driven decisions made easy.',
  },
  {
    icon: Palette,
    title: 'On-Brand Experience',
    description:
      'Match your company colors, add your logo, and create a seamless brand experience across every touchpoint.',
  },
  {
    icon: Zap,
    title: 'Launch in Minutes',
    description:
      'No developers needed. Set up your business page in under 5 minutes and start driving traffic immediately.',
  },
];

// Use cases for businesses
const useCases = [
  {
    title: 'Marketing Teams',
    description:
      'Centralize campaign links, track performance across channels, and prove ROI with detailed analytics.',
    icon: TrendingUp,
  },
  {
    title: 'Sales Teams',
    description:
      'Give every rep a professional link hub with scheduling, resources, and contact info in one place.',
    icon: Users,
  },
  {
    title: 'HR & Recruiting',
    description:
      'Share job postings, company culture content, and application links from a single, branded page.',
    icon: Building2,
  },
  {
    title: 'Customer Support',
    description:
      'One link to FAQs, documentation, contact forms, and support channels. Reduce ticket volume.',
    icon: HeadphonesIcon,
  },
];

// Trusted by logos (placeholder - would be real logos)
const trustedBy = [
  'Startups',
  'Agencies',
  'E-commerce',
  'SaaS',
  'Consultants',
  'Creators',
];

const BusinessPage = () => {
  const [domain, setDomain] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} for Business | Professional Link Management</title>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1"
        />
        <meta
          property="og:title"
          content="Link management for modern businesses"
        />
        <meta
          property="og:description"
          content="Give your team a professional way to share links, track engagement, and drive results. No subscriptions, no per-seat pricing."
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
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                  Business
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-8">
                <Link
                  href="#benefits"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Benefits
                </Link>
                <Link
                  href="#use-cases"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Use Cases
                </Link>
                <Link
                  href="#pricing"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  href="/"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                >
                  For Creators
                </Link>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm text-gray-500 hover:text-gray-900 transition-colors hidden sm:block"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors flex items-center"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="pt-36 pb-24 md:pt-44 md:pb-32 relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-gray-50 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none" />

          <div className="max-w-6xl mx-auto px-6 relative">
            <div className="max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full mb-8"
              >
                <Building2 className="w-3.5 h-3.5 text-gray-600" />
                <span className="text-xs text-gray-600 font-medium">
                  Built for teams and businesses
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.15] mb-8"
              >
                Your company&apos;s links,
                <br />
                <span className="text-gray-400">professionally managed</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-base md:text-lg text-gray-500 max-w-xl mx-auto mb-8"
              >
                Give every team member a branded link page. Track engagement,
                drive conversions, and look professional — without the
                enterprise price tag.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3"
              >
                <Link
                  href="/register"
                  className="w-full sm:w-auto h-12 px-8 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  Start for free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/support"
                  className="w-full sm:w-auto h-12 px-6 text-gray-600 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Contact Sales
                </Link>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="mt-16 pt-10 border-t border-gray-100"
              >
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-6">
                  Trusted by teams at
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
                  {trustedBy.map((name) => (
                    <span
                      key={name}
                      className="text-sm font-medium text-gray-300"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Why businesses choose us
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                Simple tools that help your team look professional and measure
                what matters.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-6">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center mb-6">
                    <benefit.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section id="use-cases" className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Built for every team
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                From marketing to sales to support — see how teams use{' '}
                {domain || 'us'} to work smarter.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {useCases.map((useCase, index) => (
                <motion.div
                  key={useCase.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="bg-gray-50 border border-gray-100 rounded-2xl p-6 hover:bg-white hover:border-gray-200 hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 bg-white border border-gray-200 rounded-xl flex items-center justify-center mb-5">
                    <useCase.icon className="w-5 h-5 text-gray-700" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {useCase.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {useCase.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Enterprise features, startup pricing
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                Everything you need to manage your business links
                professionally.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  icon: Link2,
                  title: 'Unlimited Links',
                  description: 'No caps on links per page',
                },
                {
                  icon: BarChart3,
                  title: 'Advanced Analytics',
                  description: 'Track every click and visitor',
                },
                {
                  icon: Palette,
                  title: 'Custom Branding',
                  description: 'Match your company colors',
                },
                {
                  icon: Globe,
                  title: 'Custom Domains',
                  description: 'Coming soon',
                },
                {
                  icon: Shield,
                  title: 'Privacy Compliant',
                  description: 'GDPR ready, your data is yours',
                },
                {
                  icon: Lock,
                  title: 'Secure & Reliable',
                  description: '99.9% uptime guarantee',
                },
                {
                  icon: Zap,
                  title: 'Lightning Fast',
                  description: 'Sub-second page loads',
                },
                {
                  icon: HeadphonesIcon,
                  title: 'Priority Support',
                  description: 'Fast responses for Pro users',
                },
                {
                  icon: Award,
                  title: 'No Branding',
                  description: 'Remove all platform branding',
                },
              ].map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  className="flex items-start gap-4 bg-white border border-gray-200 rounded-xl p-5"
                >
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Simple, transparent pricing
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                No per-seat fees. No annual contracts. Pay once, use forever.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Free */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="bg-white border border-gray-200 rounded-2xl p-8"
              >
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 text-lg">Free</h3>
                  <p className="text-sm text-gray-400">Try it out</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-semibold">$0</span>
                  <span className="text-gray-400 text-sm ml-2">forever</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    'Up to 5 links',
                    'Basic themes',
                    'Mobile optimized',
                    'Basic analytics',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-gray-600"
                    >
                      <Check className="w-4 h-4 text-gray-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className="block w-full text-center h-11 leading-[44px] text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Get started
                </Link>
              </motion.div>

              {/* Pro */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="bg-gray-900 text-white rounded-2xl p-8 relative shadow-xl"
              >
                <div className="absolute top-4 right-4 bg-white text-gray-900 text-[10px] font-semibold px-2.5 py-1 rounded-full">
                  Most Popular
                </div>
                <div className="mb-6">
                  <h3 className="font-semibold text-lg">Pro</h3>
                  <p className="text-sm text-gray-400">For professionals</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-semibold">$6.99</span>
                  <span className="text-gray-400 text-sm ml-2">one-time</span>
                </div>
                <p className="text-xs text-gray-500 -mt-3 mb-6">
                  Lifetime access • Per user
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    'Unlimited links',
                    'Advanced analytics',
                    'Custom branding',
                    'No platform branding',
                    'Priority support',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-gray-300"
                    >
                      <Check className="w-4 h-4 text-gray-500" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/onboarding/upgrade"
                  className="block w-full text-center h-11 leading-[44px] text-sm font-medium bg-white text-gray-900 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  Get Pro
                </Link>
              </motion.div>

              {/* Team */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-white border border-gray-200 rounded-2xl p-8"
              >
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 text-lg">Team</h3>
                  <p className="text-sm text-gray-400">For organizations</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-semibold">Custom</span>
                </div>
                <p className="text-xs text-gray-500 -mt-3 mb-6">
                  Volume discounts available
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    'Everything in Pro',
                    'Volume discounts',
                    'Invoicing available',
                    'Dedicated support',
                    'Team onboarding',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm text-gray-600"
                    >
                      <Check className="w-4 h-4 text-gray-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/support"
                  className="block w-full text-center h-11 leading-[44px] text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Contact Sales
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-3xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Questions from business buyers
              </h2>
              <p className="text-gray-500">
                Common questions from teams evaluating {domain || 'us'}.
              </p>
            </motion.div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="border border-gray-200 rounded-2xl overflow-hidden bg-white"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className={`w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors ${
                      openFaq === index ? 'bg-gray-50' : ''
                    }`}
                  >
                    <span className="font-medium text-gray-900 pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${
                        openFaq === index ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {openFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-sm text-gray-500 leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 md:py-32">
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-gray-900 rounded-3xl p-10 md:p-16 text-center text-white"
            >
              <Building2 className="w-12 h-12 text-gray-600 mx-auto mb-6" />
              <h2 className="text-2xl sm:text-3xl font-semibold mb-4">
                Ready to professionalize your links?
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Join thousands of businesses using {domain || 'us'} to look
                professional and drive results.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 bg-white text-gray-900 text-sm font-medium rounded-xl hover:bg-gray-100 transition-colors"
                >
                  Start for free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/support"
                  className="w-full sm:w-auto h-12 px-6 text-gray-400 text-sm font-medium border border-gray-700 rounded-xl hover:bg-gray-800 hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Talk to Sales
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            <div className="py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
              {/* Brand */}
              <div className="col-span-2">
                <Link href="/" className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center">
                    <Link2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-900">{domain}</span>
                </Link>
                <p className="text-sm text-gray-500 leading-relaxed max-w-xs mb-4">
                  Professional link management for modern businesses. No
                  subscriptions, no per-seat fees.
                </p>
              </div>

              {/* Links */}
              {[
                {
                  title: 'Product',
                  links: [
                    { name: 'For Creators', href: '/' },
                    { name: 'For Business', href: '/business' },
                    { name: 'Pricing', href: '#pricing' },
                    { name: 'Changelog', href: '/changelogs' },
                  ],
                },
                {
                  title: 'Resources',
                  links: [
                    { name: 'Support', href: '/support' },
                    { name: 'Contact Sales', href: '/support' },
                    { name: 'Privacy', href: '/privacy' },
                    { name: 'Terms', href: '/terms' },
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
                        <Link
                          href={link.href}
                          className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                        >
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* CTA */}
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-4">
                  Get Started
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Free to try, no card required.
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
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-400">
                  © {new Date().getFullYear()} {domain}. All rights reserved.
                </p>
                <VersionBadge />
              </div>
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
    </>
  );
};

export default BusinessPage;
