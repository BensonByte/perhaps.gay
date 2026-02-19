import { useState, useEffect } from 'react';
import {
  Link2,
  Send,
  ArrowLeft,
  Search,
  ChevronDown,
  ChevronRight,
  MessageCircle,
  FileText,
  Shield,
  CreditCard,
  User,
  Palette,
  Link as LinkIcon,
  HelpCircle,
  Mail,
  ExternalLink,
  CheckCircle,
  Clock,
  AlertCircle,
  Sparkles,
  BookOpen,
  Settings,
  Trash2,
  Crown,
  Globe,
} from 'lucide-react';
import Head from 'next/head';
import Link from 'next/link';
import VersionBadge from '@/components/shared/VersionBadge';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import useCurrentUser from '@/hooks/useCurrentUser';
import toast from 'react-hot-toast';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

const fireConfetti = () => {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
};

// FAQ Data organized by category
const FAQ_DATA = {
  account: {
    icon: User,
    title: 'Account',
    questions: [
      {
        q: 'How do I change my username/handle?',
        a: 'Go to Settings → Account and click on your handle to edit it. Handles must be unique and can only contain letters, numbers, and underscores.',
      },
      {
        q: 'How do I delete my account?',
        a: 'Go to Settings → Account → Danger Zone and click "Delete Account". This action is permanent and will remove all your data, links, and analytics.',
      },
      {
        q: 'Can I change my email address?',
        a: 'Yes! Go to Settings → Account and click "Change Email". You\'ll need to verify your new email address before the change takes effect.',
      },
      {
        q: 'How do I link my Discord account?',
        a: 'Go to Settings → Connections and click "Connect Discord". This allows you to show your Discord status on your profile.',
      },
    ],
  },
  customization: {
    icon: Palette,
    title: 'Customization',
    questions: [
      {
        q: 'How do I change my theme?',
        a: 'Go to Customize → Themes and browse through our collection. Free users have access to basic themes, while PRO users can access all 50+ themes and create custom ones.',
      },
      {
        q: 'Can I use a custom background image?',
        a: 'Yes! Go to Customize → Background and upload an image or enter a URL. We support JPG, PNG, WebP, and GIF formats.',
      },
      {
        q: 'How do I change my profile picture shape?',
        a: 'Go to Customize → Profile Picture and select from circle, rounded square, or square shapes.',
      },
      {
        q: 'Can I use custom fonts?',
        a: 'PRO users can access our full font library. Go to Customize → Fonts to browse and apply different heading and body fonts.',
      },
    ],
  },
  links: {
    icon: LinkIcon,
    title: 'Links',
    questions: [
      {
        q: 'How many links can I add?',
        a: 'Free users can add up to 5 links. PRO users have unlimited links.',
      },
      {
        q: 'Can I track link clicks?',
        a: 'Yes! All link clicks are automatically tracked. PRO users can see detailed analytics including geographic data and device types.',
      },
      {
        q: 'How do I reorder my links?',
        a: 'Simply drag and drop your links in the admin panel to reorder them. Changes save automatically.',
      },
      {
        q: 'Can I schedule links to appear/disappear?',
        a: 'PRO users can schedule links to go live or expire at specific times. Click the clock icon when editing a link.',
      },
    ],
  },
  billing: {
    icon: CreditCard,
    title: 'Billing & PRO',
    questions: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept all major credit cards, debit cards, and Apple Pay through our secure Stripe payment processor.',
      },
      {
        q: 'Is PRO a one-time payment or subscription?',
        a: 'PRO is a one-time lifetime payment. Pay once and enjoy all PRO features forever with no recurring fees.',
      },
      {
        q: 'Can I get a refund?',
        a: 'We offer refunds within 7 days of purchase if you\'re not satisfied. Contact support with your purchase details.',
      },
      {
        q: 'What\'s included in PRO?',
        a: 'PRO includes: unlimited links, 50+ themes, custom themes, all fonts, detailed analytics, link scheduling, hide branding, and priority support.',
      },
    ],
  },
  privacy: {
    icon: Shield,
    title: 'Privacy & Security',
    questions: [
      {
        q: 'How is my data protected?',
        a: 'We use industry-standard encryption, secure authentication, and never share your personal data with third parties.',
      },
      {
        q: 'Can I export my data?',
        a: 'Yes! Go to Settings → Privacy → Export Data to download all your account data in JSON format.',
      },
      {
        q: 'How do I report a profile?',
        a: 'Click the three dots menu on any profile and select "Report". We review all reports within 24 hours.',
      },
      {
        q: 'What happens to my data if I delete my account?',
        a: 'All your data is permanently deleted within 30 days, including profile info, links, analytics, and uploaded images.',
      },
    ],
  },
};

// Quick action topics
const QUICK_ACTIONS = [
  { label: 'Report a bug', subject: 'Bug Report', icon: AlertCircle },
  { label: 'Feature request', subject: 'Feature Request', icon: Sparkles },
  { label: 'Billing issue', subject: 'Billing Support', icon: CreditCard },
  { label: 'Account help', subject: 'Account Support', icon: User },
  { label: 'Report abuse', subject: 'Report: Abuse/Content', icon: Shield },
  { label: 'Other', subject: '', icon: HelpCircle },
];

// Resource links
const RESOURCES = [
  { label: 'Changelogs', href: '/changelogs', icon: FileText, desc: 'See what\'s new' },
  { label: 'Terms of Service', href: '/terms', icon: BookOpen, desc: 'Our terms' },
  { label: 'Privacy Policy', href: '/privacy', icon: Shield, desc: 'How we handle data' },
  { label: 'Careers', href: '/careers', icon: Globe, desc: 'Join our team' },
];

export default function SupportPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: currentUser } = useCurrentUser();
  const [isLoading, setIsLoading] = useState(false);
  const [domain, setDomain] = useState('');
  const [activeTab, setActiveTab] = useState('help'); // 'help' | 'contact'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [expandedQuestion, setExpandedQuestion] = useState(null);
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
      const { subject, message, tab } = router.query;
      if (tab === 'contact') setActiveTab('contact');
      setFormData((prev) => ({
        ...prev,
        email: currentUser?.email || '',
        subject: subject || prev.subject,
        message: message || prev.message,
      }));
    }
  }, [router.isReady, router.query, currentUser?.email]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuickAction = (action) => {
    setFormData((prev) => ({ ...prev, subject: action.subject }));
    setActiveTab('contact');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post('/api/support', formData);
      if (response.data.success) {
        fireConfetti();
        toast.success('Message sent! We\'ll get back to you soon.');
        setFormData({
          email: currentUser?.email || '',
          subject: '',
          message: '',
        });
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

  // Filter FAQs based on search
  const filteredFAQs = searchQuery.trim()
    ? Object.entries(FAQ_DATA).reduce((acc, [key, category]) => {
        const matchedQuestions = category.questions.filter(
          (q) =>
            q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.a.toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (matchedQuestions.length > 0) {
          acc[key] = { ...category, questions: matchedQuestions };
        }
        return acc;
      }, {})
    : FAQ_DATA;

  return (
    <>
      <Head>
        <title>Support – {domain}</title>
        <meta name="description" content="Get help with your account, browse FAQs, or contact our support team" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-14">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gray-900 rounded-lg flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-gray-900">{domain}</span>
              </Link>
              <div className="flex items-center gap-3">
                {session ? (
                  <Link
                    href="/admin"
                    className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
                  >
                    <Settings className="w-4 h-4" />
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Sign in
                  </Link>
                )}
                <button
                  onClick={() => router.back()}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              How can we help?
            </h1>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Search our help center or contact our support team
            </p>
            
            {/* Search */}
            <div className="max-w-lg mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent bg-gray-50"
              />
            </div>

            {/* Tabs */}
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setActiveTab('help')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'help'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <HelpCircle className="w-4 h-4 inline-block mr-1.5 -mt-0.5" />
                Help Center
              </button>
              <button
                onClick={() => setActiveTab('contact')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'contact'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <MessageCircle className="w-4 h-4 inline-block mr-1.5 -mt-0.5" />
                Contact Us
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'help' ? (
              <motion.div
                key="help"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/* Quick Actions */}
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {QUICK_ACTIONS.map((action) => (
                      <button
                        key={action.label}
                        onClick={() => handleQuickAction(action)}
                        className="flex flex-col items-center gap-2 p-3 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all text-center"
                      >
                        <action.icon className="w-5 h-5 text-gray-600" />
                        <span className="text-xs font-medium text-gray-700">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* FAQs */}
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-gray-900 mb-3">
                    Frequently Asked Questions
                    {searchQuery && (
                      <span className="text-gray-400 font-normal ml-2">
                        ({Object.values(filteredFAQs).reduce((sum, cat) => sum + cat.questions.length, 0)} results)
                      </span>
                    )}
                  </h2>
                  
                  {Object.keys(filteredFAQs).length === 0 ? (
                    <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
                      <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No results found for "{searchQuery}"</p>
                      <button
                        onClick={() => setActiveTab('contact')}
                        className="text-sm text-gray-900 font-medium mt-2 hover:underline"
                      >
                        Contact support instead →
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(filteredFAQs).map(([key, category]) => (
                        <div
                          key={key}
                          className="bg-white border border-gray-200 rounded-xl overflow-hidden"
                        >
                          <button
                            onClick={() => setExpandedCategory(expandedCategory === key ? null : key)}
                            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center">
                                <category.icon className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="text-left">
                                <h3 className="text-sm font-medium text-gray-900">{category.title}</h3>
                                <p className="text-xs text-gray-500">{category.questions.length} questions</p>
                              </div>
                            </div>
                            <ChevronDown
                              className={`w-5 h-5 text-gray-400 transition-transform ${
                                expandedCategory === key ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          
                          <AnimatePresence>
                            {expandedCategory === key && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="border-t border-gray-100">
                                  {category.questions.map((faq, idx) => (
                                    <div key={idx} className="border-b border-gray-100 last:border-0">
                                      <button
                                        onClick={() =>
                                          setExpandedQuestion(
                                            expandedQuestion === `${key}-${idx}` ? null : `${key}-${idx}`
                                          )
                                        }
                                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left"
                                      >
                                        <span className="text-sm text-gray-700 pr-4">{faq.q}</span>
                                        <ChevronRight
                                          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${
                                            expandedQuestion === `${key}-${idx}` ? 'rotate-90' : ''
                                          }`}
                                        />
                                      </button>
                                      <AnimatePresence>
                                        {expandedQuestion === `${key}-${idx}` && (
                                          <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="overflow-hidden"
                                          >
                                            <p className="px-4 pb-4 text-sm text-gray-500 leading-relaxed">
                                              {faq.a}
                                            </p>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Resources */}
                <div className="mb-8">
                  <h2 className="text-sm font-semibold text-gray-900 mb-3">Resources</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {RESOURCES.map((resource) => (
                      <Link
                        key={resource.href}
                        href={resource.href}
                        className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all"
                      >
                        <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                          <resource.icon className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{resource.label}</p>
                          <p className="text-xs text-gray-500">{resource.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Status Banner */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-800">All systems operational</p>
                    <p className="text-xs text-green-600">No issues reported</p>
                  </div>
                </div>

                {/* Still need help? */}
                <div className="mt-8 text-center">
                  <p className="text-sm text-gray-500 mb-2">Still need help?</p>
                  <button
                    onClick={() => setActiveTab('contact')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Contact Support
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-lg mx-auto"
              >
                {/* Response time */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-800">Typical response time</p>
                    <p className="text-xs text-blue-600">We usually respond within 24 hours</p>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">Send us a message</h2>
                  <p className="text-sm text-gray-500 mb-6">
                    Fill out the form below and we'll get back to you as soon as possible.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Email address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="you@example.com"
                        className="w-full h-11 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder="What's this about?"
                        className="w-full h-11 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Message
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        placeholder="Describe your issue or question in detail..."
                        className="w-full px-3 py-3 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                      />
                    </div>

                    {session?.user && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                        <User className="w-3.5 h-3.5" />
                        Logged in as {session.user.name || session.user.handle || 'User'}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full h-11 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Alternative contact */}
                <div className="mt-6 text-center">
                  <p className="text-xs text-gray-400">
                    You can also email us directly at{' '}
                    <a
                      href="mailto:support@vibez.lol"
                      className="text-gray-600 hover:text-gray-900"
                    >
                      support@vibez.lol
                    </a>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white mt-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <Link2 className="w-4 h-4" />
                <span>© {new Date().getFullYear()} {domain}</span>
                <VersionBadge />
              </div>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <Link href="/terms" className="hover:text-gray-900">
                  Terms
                </Link>
                <Link href="/privacy" className="hover:text-gray-900">
                  Privacy
                </Link>
                <Link href="/changelogs" className="hover:text-gray-900">
                  Changelogs
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
