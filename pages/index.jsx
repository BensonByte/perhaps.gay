/* eslint-disable @next/next/no-img-element */
import {
  ArrowRight,
  Check,
  Link2,
  ChevronRight,
  ChevronDown,
  Eye,
  Users,
  Sparkles,
  Zap,
  Shield,
  Briefcase,
  Music,
  ShoppingBag,
  Camera,
  UserPlus,
  Building2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { BadgeMinimal } from '@/components/ui/badge';
import VersionBadge from '@/components/shared/VersionBadge';

const DemoModal = dynamic(() => import('@/components/shared/demo-modal'), {
  ssr: false,
});

const faqs = [
  {
    q: "Is it really free? What's the catch?",
    a: 'No catch! The free plan includes 5 links, basic themes, and works on all devices. We make money from Pro users who want extra features — not from ads or selling your data.',
  },
  {
    q: 'Why is Pro a one-time payment?',
    a: 'We hate subscriptions as much as you do. Pay $6.99 once and get unlimited links, advanced analytics, premium themes, and priority support forever. No renewals, no surprises.',
  },
  {
    q: 'Can I use my own domain?',
    a: "Not yet, but it's coming! Custom domain support is high on our roadmap. For now, you'll use our clean, short domain.",
  },
  {
    q: 'What kind of analytics do I get?',
    a: 'Free users see page views and basic stats. Pro users get the full picture: click tracking, visitor locations, device types, and trends over time.',
  },
  {
    q: 'Can I change my username later?',
    a: "Yes! You can change your handle anytime from your settings. Just keep in mind that your old URL won't redirect — so update it everywhere once you switch.",
  },
];

const useCases = [
  { icon: Camera, title: 'Creators', description: 'One link for your content, socials, and merch. No more "link in bio" chaos.' },
  { icon: Briefcase, title: 'Professionals', description: 'Your digital business card. Portfolio, resume, and contact — all in one tap.' },
  { icon: Music, title: 'Musicians', description: 'Connect fans to your music, tour dates, and merch without the friction.' },
  { icon: ShoppingBag, title: 'Small Businesses', description: 'Help customers find your store, menu, or bookings in seconds.' },
];

const teamFeatures = [
  { title: 'Invite your team', description: 'Add managers, assistants, or agency partners to help manage your page.' },
  { title: 'Role-based access', description: 'Editors can update content. Admins can manage the whole team.' },
  { title: 'Secure by design', description: "Only owners can access billing. Team members can't change sensitive settings." },
  { title: 'Seamless switching', description: 'Manage multiple pages from one account. Switch between them in seconds.' },
];

function AnimatedFeatureCard({ title, description, children, delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <div
      ref={ref}
      className={`group relative bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-200 hover:shadow-lg transition-all duration-300 ${isInView ? 'opacity-100' : 'opacity-0'}`}
      style={{ transition: `opacity 0.4s ease ${delay}s, box-shadow 0.3s, border-color 0.3s` }}
    >
      <div className="h-40 mb-5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden relative">
        {children}
      </div>
      <h3 className="font-semibold text-gray-900 mb-1.5">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}

// SVG animation: floating links
function LinksAnimation() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ top: `${20 + i * 30}%` }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 + i * 0.15, duration: 0.4 }}
        >
          <div className="flex items-center gap-2.5 bg-white rounded-lg border border-gray-200 px-3 py-2 shadow-sm">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${i === 0 ? 'bg-blue-100' : i === 1 ? 'bg-purple-100' : 'bg-emerald-100'}`}>
              <Link2 className={`w-3 h-3 ${i === 0 ? 'text-blue-600' : i === 1 ? 'text-purple-600' : 'text-emerald-600'}`} />
            </div>
            <div className={`h-2 rounded-full ${i === 0 ? 'w-20 bg-gray-200' : i === 1 ? 'w-16 bg-gray-200' : 'w-24 bg-gray-200'}`} />
            <div className={`h-2 w-8 rounded-full ${i === 0 ? 'bg-blue-200' : i === 1 ? 'bg-purple-200' : 'bg-emerald-200'}`} />
          </div>
        </motion.div>
      ))}
      <motion.div
        className="absolute top-3 right-3"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2, delay: 1 }}
      >
        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-[9px] font-bold text-white">+</span>
        </div>
      </motion.div>
    </div>
  );
}

// SVG animation: theme palette swatches
function ThemesAnimation() {
  const colors = [
    ['#1F2937', '#F2F2F2', '#6170F8'],
    ['#0F172A', '#E2E8F0', '#38BDF8'],
    ['#FEF3C7', '#F59E0B', '#92400E'],
    ['#ECFDF5', '#10B981', '#065F46'],
    ['#FDF2F8', '#EC4899', '#831843'],
    ['#EFF6FF', '#3B82F6', '#1E40AF'],
  ];

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="grid grid-cols-3 gap-2">
        {colors.map((palette, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.08, duration: 0.3 }}
            className="w-12 h-16 rounded-lg overflow-hidden border border-gray-200 shadow-sm"
            style={{ backgroundColor: palette[0] }}
          >
            <div className="w-4 h-4 rounded-full mx-auto mt-2" style={{ backgroundColor: palette[1] }} />
            <div className="mx-1.5 mt-2 space-y-1">
              <div className="h-1.5 rounded-full" style={{ backgroundColor: palette[2] }} />
              <div className="h-1.5 rounded-full opacity-60" style={{ backgroundColor: palette[2] }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// SVG animation: analytics chart
function AnalyticsAnimation() {
  const bars = [35, 55, 40, 70, 85, 60, 90];
  return (
    <div className="relative w-full h-full flex items-end justify-center pb-4 px-6 gap-1.5">
      {bars.map((height, i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-t-md bg-blue-500"
          initial={{ height: 0 }}
          animate={{ height: `${height}%` }}
          transition={{ delay: 0.3 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="absolute top-3 right-4 bg-white rounded-md border border-gray-200 px-2 py-1 shadow-sm"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.3 }}
      >
        <span className="text-[10px] font-semibold text-blue-600">+42%</span>
      </motion.div>
    </div>
  );
}

// SVG animation: speed/performance
function SpeedAnimation() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        className="relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="6" />
          <motion.circle
            cx="50" cy="50" r="40" fill="none" stroke="#3B82F6" strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="251"
            strokeDashoffset="251"
            animate={{ strokeDashoffset: 30 }}
            transition={{ delay: 0.5, duration: 1.2, ease: 'easeOut' }}
            transform="rotate(-90 50 50)"
          />
          <motion.text
            x="50" y="48" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            99
          </motion.text>
          <text x="50" y="62" textAnchor="middle" fontSize="9" fill="#9CA3AF">score</text>
        </svg>
      </motion.div>
      <motion.div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white rounded-md border border-gray-200 px-2.5 py-1 shadow-sm"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3 }}
      >
        <span className="text-[10px] font-medium text-gray-500">Load: <span className="text-emerald-600 font-semibold">0.3s</span></span>
      </motion.div>
    </div>
  );
}

// SVG animation: privacy shield
function PrivacyAnimation() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <div className="relative">
          <Shield className="w-16 h-16 text-emerald-500" strokeWidth={1.2} />
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
          >
            <Check className="w-7 h-7 text-emerald-600" strokeWidth={3} />
          </motion.div>
        </div>
      </motion.div>
      <motion.div
        className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5"
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="text-[9px] font-medium text-emerald-700">Encrypted</span>
      </motion.div>
    </div>
  );
}

function MobileAnimation() {
  return (
    <div className="relative w-full h-full flex items-center justify-center gap-4">
      <motion.div
        className="relative w-[44px] h-[78px] rounded-xl border-2 border-gray-300 bg-white overflow-hidden flex-shrink-0"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="w-3 h-0.5 bg-gray-300 rounded-full mx-auto mt-1" />
        <div className="mt-1.5 px-1 space-y-1">
          <div className="w-4 h-4 rounded-full bg-blue-200 mx-auto" />
          <div className="h-1 w-5 bg-gray-200 rounded-full mx-auto" />
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-2 rounded bg-gray-100 border border-gray-200"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 0.6 + i * 0.12 }}
            />
          ))}
        </div>
      </motion.div>
      <motion.div
        className="flex-shrink-0"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <div className="w-[72px] h-[50px] rounded-lg border-2 border-gray-300 bg-white overflow-hidden">
          <div className="mt-1.5 px-2 space-y-0.5">
            <div className="w-3 h-3 rounded-full bg-blue-200 mx-auto" />
            {[0, 1].map((i) => (
              <div key={i} className="h-1.5 rounded bg-gray-100 border border-gray-200" />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const Home = () => {
  const session = useSession();
  const isAuthenticated = session.status === 'authenticated';
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [domain, setDomain] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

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
        <title>{domain} | One Link for Everything You Do</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta property="og:title" content="One link for everything you do" />
        <meta property="og:description" content="Connect your audience to your content, socials, and store — all from one beautiful page. Free forever, no subscriptions." />
        <meta property="og:image" content="https://vibez.lol/og.png" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/80">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-base">{domain}</span>
              </Link>

              <div className="hidden md:flex items-center gap-8">
                {[
                  { name: 'Features', href: '#features' },
                  { name: 'Pricing', href: '#pricing' },
                  { name: 'FAQ', href: '#faq' },
                  { name: 'Support', href: '/support' },
                ].map((link) => (
                  <Link key={link.name} href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {!isAuthenticated && (
                  <Link href="/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors hidden sm:block">
                    Sign in
                  </Link>
                )}
                <Link
                  href={isAuthenticated ? '/admin' : '/register'}
                  className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  {isAuthenticated ? 'Dashboard' : 'Get Started'}
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="pt-32 pb-20 md:pt-40 md:pb-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-gray-50/60 pointer-events-none" />

          <div className="max-w-6xl mx-auto px-6 relative">
            <div className="max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-white border border-blue-100 shadow-sm px-4 py-2 rounded-full mb-8"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs text-blue-600 font-medium">
                  Free forever · No credit card required
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-[3.5rem] lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6"
              >
                One link for{' '}
                <span className="relative">
                  <span className="text-blue-600">
                    everything
                  </span>
                  <motion.svg
                    className="absolute -bottom-1 left-0 w-full"
                    viewBox="0 0 200 8"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                  >
                    <motion.path
                      d="M2 5.5C40 2 80 2 100 3.5C120 5 160 5 198 2.5"
                      stroke="#2563EB"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.8, duration: 0.6 }}
                    />
                  </motion.svg>
                </span>
                <br />
                you do
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-base md:text-lg text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed"
              >
                Connect your audience to your content, socials, store, and more
                — all from a single, beautiful page.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-3"
              >
                <Link
                  href="/register"
                  className="w-full sm:w-auto h-12 px-8 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                  Create your page — free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setShowDemoModal(true)}
                  className="w-full sm:w-auto h-12 px-6 text-gray-600 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-all hover:border-gray-300"
                >
                  See it in action
                </button>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="flex items-center justify-center gap-10 sm:gap-16 mt-16 sm:mt-20"
              >
                {[
                  { value: stats?.totalViews?.toLocaleString() || '—', label: 'Page Views', icon: Eye },
                  { value: stats?.totalLinks?.toLocaleString() || '—', label: 'Links Created', icon: Link2 },
                  { value: stats?.totalUsers?.toLocaleString() || '—', label: 'Users', icon: Users },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs sm:text-sm text-gray-400 mt-1">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Product Screenshot */}
        <section className="pb-20 md:pb-32">
          <div className="max-w-5xl mx-auto px-6">
            <div className="relative">
              <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden shadow-2xl shadow-gray-200/50">
                <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-100/80 border-b border-gray-200">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white rounded-lg px-4 py-1 text-xs text-gray-400 border border-gray-200">
                      {domain}/admin
                    </div>
                  </div>
                </div>
                <Image src="/assets/dash.png" alt="Dashboard" width={1200} height={700} className="w-full" priority />
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Strip */}
        {popularCreators && popularCreators.length > 0 && (
          <section className="py-14 md:py-16 border-y border-gray-100 bg-gray-50/50">
            <div className="max-w-6xl mx-auto px-6">
              <p className="text-sm text-gray-400 uppercase tracking-widest font-medium text-center mb-8">
                Trusted by creators everywhere
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {popularCreators?.slice(0, 6).map((creator, index) =>
                  creator ? (
                    <div key={creator.handle}>
                      <Link
                        href={`/${creator.handle}`}
                        className="flex items-center gap-3 bg-white hover:bg-gray-50 border border-gray-200 hover:border-blue-200 rounded-xl p-3.5 transition-all group"
                      >
                        <div className="relative w-9 h-9 flex-shrink-0">
                          <Image
                            src={creator.image || '/default-avatar.png'}
                            alt={creator.name || creator.handle}
                            fill
                            className={`object-cover ${creator.profilePictureShape === 'square' ? 'rounded-lg' : 'rounded-full'}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                              {creator.name || creator.handle}
                            </span>
                            {creator.isVerified && <BadgeMinimal type="verified" size="sm" />}
                            {creator.isStaff && <BadgeMinimal type="staff" size="sm" />}
                            {creator.isPartner && <BadgeMinimal type="partner" size="sm" />}
                          </div>
                          <p className="text-xs text-gray-400">@{creator.handle}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                      </Link>
                    </div>
                  ) : null
                )}
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section id="features" className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                Everything you need, nothing you don&apos;t
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto">
                Powerful tools to share your work and grow your audience — all built in.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatedFeatureCard title="Unlimited Links" description="Add all your links in one place. Drag to reorder, schedule visibility, and track clicks." delay={0}>
                <LinksAnimation />
              </AnimatedFeatureCard>

              <AnimatedFeatureCard title="50+ Custom Themes" description="Make it yours with beautiful themes, custom fonts, and your brand colors." delay={0.05}>
                <ThemesAnimation />
              </AnimatedFeatureCard>

              <AnimatedFeatureCard title="Real-time Analytics" description="See who visits, what they click, and where they're from — in real time." delay={0.1}>
                <AnalyticsAnimation />
              </AnimatedFeatureCard>

              <AnimatedFeatureCard title="Blazing Fast" description="Sub-second load times. Optimized for every device and connection speed." delay={0.15}>
                <SpeedAnimation />
              </AnimatedFeatureCard>

              <AnimatedFeatureCard title="Privacy First" description="Your data belongs to you. We never sell it, track it, or share it with third parties." delay={0.2}>
                <PrivacyAnimation />
              </AnimatedFeatureCard>

              <AnimatedFeatureCard title="Mobile Perfect" description="Responsive design that looks stunning on phones, tablets, and desktops." delay={0.25}>
                <MobileAnimation />
              </AnimatedFeatureCard>
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">Made for people like you</h2>
              <p className="text-gray-500 max-w-lg mx-auto">Whether you&apos;re sharing your art or running a business, we make it simple.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {useCases.map((useCase) => (
                <div key={useCase.title}
                  className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-blue-200 hover:shadow-lg transition-all text-center group"
                >
                  <div className="w-14 h-14 bg-gray-100 group-hover:bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-colors">
                    <useCase.icon className="w-6 h-6 text-gray-600 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-2">{useCase.title}</h3>
                  <p className="text-sm text-gray-500">{useCase.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Teams & Brands */}
        <section className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full mb-6">
                <Building2 className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs text-blue-600 font-medium">New: Team Collaboration</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">Built for brands & teams</h2>
              <p className="text-gray-500 max-w-lg mx-auto">Let your team manage your page without sharing passwords. Perfect for agencies, brands, and creators with managers.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-5">
                {teamFeatures.map((feature) => (
                  <div key={feature.title} className="flex gap-4">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Check className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1">{feature.title}</h3>
                      <p className="text-sm text-gray-500">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gray-900 rounded-2xl p-8 text-white">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">Team Access</p>
                    <p className="text-sm text-gray-400">Collaborate securely</p>
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  {[
                    { name: 'Sarah (Owner)', role: 'Full access', isOwner: true },
                    { name: 'Mike', role: 'Admin', isOwner: false },
                    { name: 'Agency Team', role: 'Editor', isOwner: false },
                  ].map((member) => (
                    <div key={member.name} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">{member.name[0]}</span>
                        </div>
                        <span className="text-sm">{member.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${member.isOwner ? 'bg-blue-500/20 text-blue-300' : 'bg-white/10 text-gray-400'}`}>
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
                <button className="w-full h-10 bg-white text-gray-900 text-sm font-medium rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors">
                  <UserPlus className="w-4 h-4" />
                  Invite team member
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">More value, less cost</h2>
              <p className="text-gray-500 max-w-lg mx-auto">We built the tool we wished existed — without the subscription trap.</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-200">
                <div className="p-5 text-sm font-medium text-gray-500">Feature</div>
                <div className="p-5 text-sm font-medium text-gray-900 text-center border-x border-gray-200 bg-blue-50">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
                      <Link2 className="w-3 h-3 text-white" />
                    </div>
                    {domain || 'Us'}
                  </div>
                </div>
                <div className="p-5 text-sm font-medium text-gray-400 text-center">Others</div>
              </div>
              {[
                { feature: 'Free plan', us: '5 links', others: '3-5 links' },
                { feature: 'Pro pricing', us: '$6.99 one-time', others: '$5-9/month', highlight: true },
                { feature: 'Analytics', us: 'Included', others: 'Pro only' },
                { feature: 'Custom themes', us: '✓', others: '✓' },
                { feature: 'Team collaboration', us: '✓', others: 'Enterprise only', highlight: true },
                { feature: 'No branding', us: 'Pro', others: 'Pro' },
                { feature: 'Lifetime access', us: '✓', others: '✗', highlight: true },
              ].map((row, index) => (
                <div key={row.feature} className={`grid grid-cols-3 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} ${row.highlight ? 'bg-blue-50/50' : ''}`}>
                  <div className="p-5 text-sm text-gray-600">{row.feature}</div>
                  <div className={`p-5 text-sm text-center border-x border-gray-100 font-medium ${row.highlight ? 'text-blue-600' : 'text-gray-900'}`}>{row.us}</div>
                  <div className="p-5 text-sm text-gray-400 text-center">{row.others}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">No subscriptions. Ever.</h2>
              <p className="text-gray-500">Start free, then pay once for Pro. That&apos;s it.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Free */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8">
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 text-lg">Free</h3>
                  <p className="text-sm text-gray-400">Perfect for getting started</p>
                </div>
                <div className="mb-6">
                  <span className="text-5xl font-bold">$0</span>
                  <span className="text-gray-400 text-sm ml-2">forever</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {['Up to 5 links', 'Basic themes', 'Mobile optimized', 'Standard support'].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-gray-600">
                      <Check className="w-4 h-4 text-gray-400" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="block w-full text-center h-11 leading-[44px] text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  Get started free
                </Link>
              </div>

              {/* Pro */}
              <div className="bg-blue-600 text-white rounded-2xl p-8 relative shadow-xl shadow-blue-600/20">
                <div className="absolute top-4 right-4 bg-white text-blue-600 text-[10px] font-semibold px-2.5 py-1 rounded-full">Most Popular</div>
                <div className="mb-6">
                  <h3 className="font-semibold text-lg">Pro</h3>
                  <p className="text-sm text-blue-200">Unlock everything, forever</p>
                </div>
                <div className="mb-6">
                  <span className="text-5xl font-bold">$6.99</span>
                  <span className="text-blue-200 text-sm ml-2">one-time</span>
                </div>
                <p className="text-xs text-blue-200 -mt-3 mb-6">Lifetime access · No subscription</p>
                <ul className="space-y-3 mb-8">
                  {['Unlimited links', 'Team collaboration', 'Advanced analytics', 'Premium themes', 'No branding', 'Priority support'].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-blue-100">
                      <Check className="w-4 h-4 text-blue-300" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/onboarding/upgrade" className="block w-full text-center h-11 leading-[44px] text-sm font-medium bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-colors">
                  Get Pro — $6.99
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">Got questions?</h2>
              <p className="text-gray-500">Here are the answers to the most common ones.</p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className={`w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors ${openFaq === index ? 'bg-gray-50' : ''}`}
                  >
                    <span className="font-medium text-gray-900 pr-4">{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-blue-500 flex-shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openFaq === index && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                        <div className="px-5 pb-5 text-sm text-gray-500 leading-relaxed">{faq.a}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 md:py-32 bg-blue-50/50"  >

          <div className="max-w-3xl mx-auto px-6 text-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white border border-blue-100 px-3 py-1.5 rounded-full mb-8 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs text-blue-600 font-medium">Takes less than 2 minutes</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">Your link is waiting</h2>
              <p className="text-gray-500 mb-10 max-w-md mx-auto text-lg">
                Join thousands of creators who&apos;ve already simplified how they share online.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-all"
                >
                  Claim yours free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button onClick={() => setShowDemoModal(true)}
                  className="w-full sm:w-auto h-12 px-6 text-gray-600 text-sm font-medium border border-gray-200 bg-white rounded-xl hover:bg-gray-50 transition-all"
                >
                  See a demo first
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            <div className="py-12 grid grid-cols-2 md:grid-cols-6 gap-8">
              <div className="col-span-2">
                <Link href="/" className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                    <Link2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-900">{domain}</span>
                </Link>
                <p className="text-sm text-gray-500 leading-relaxed max-w-xs mb-4">
                  The link-in-bio tool that doesn&apos;t nickel and dime you. One link for everything you share.
                </p>
                <div className="flex items-center gap-3">
                  <a href="https://x.com/InactiveBen" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                  </a>
                  <a href="https://github.com/BensonByte" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                  </a>
                </div>
              </div>
              {[
                { title: 'Product', links: [{ name: 'Features', href: '#features' }, { name: 'Pricing', href: '#pricing' }, { name: 'For Business', href: '/business' }, { name: 'Changelog', href: '/changelogs' }] },
                { title: 'Resources', links: [{ name: 'Support', href: '/support' }, { name: 'Appeals', href: '/appeals' }, { name: 'Changelogs', href: '/changelogs' }] },
                { title: 'Company', links: [{ name: 'Careers', href: '/careers' }, { name: 'Privacy', href: '/privacy' }, { name: 'Terms', href: '/terms' }, { name: 'Refunds', href: '/returns' }] },
              ].map((group) => (
                <div key={group.title}>
                  <p className="text-sm font-semibold text-gray-900 mb-4">{group.title}</p>
                  <ul className="space-y-3">
                    {group.links.map((link) => (
                      <li key={link.name}>
                        <Link href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{link.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 md:col-span-1">
                <p className="text-sm font-semibold text-gray-900 mb-4">Ready?</p>
                <p className="text-sm text-gray-500 mb-4">Your page is just a few clicks away.</p>
                <Link href="/register" className="inline-flex h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors items-center">
                  Get started
                </Link>
              </div>
            </div>
            <div className="py-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-400">© {new Date().getFullYear()} {domain}. All rights reserved.</p>
                <VersionBadge />
              </div>
              <div className="flex items-center gap-6">
                <Link href="/privacy" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">Privacy</Link>
                <Link href="/terms" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">Terms</Link>
                <Link href="/support" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">Support</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <DemoModal isOpen={showDemoModal} onClose={() => setShowDemoModal(false)} />
    </>
  );
};

export default Home;
