import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import axios from 'axios';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Mail01Icon,
  SmartPhone01Icon,
  ComputerIcon,
  RefreshIcon,
  Copy01Icon,
  CheckmarkCircle02Icon,
} from '@hugeicons/core-free-icons';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';

const EMAIL_TEMPLATES = [
  {
    id: 'founderWelcome',
    name: '⭐ Founder Welcome',
    description: 'Personal welcome from Ben (sent 5 min after signup)',
    category: 'Onboarding',
  },
  {
    id: 'marketing',
    name: '📧 Marketing Email',
    description: 'Template for bulk marketing campaigns',
    category: 'Marketing',
  },
  {
    id: 'magicLink',
    name: 'Magic Link / Sign In',
    description: 'Sent when users request to sign in via email',
    category: 'Authentication',
  },
  {
    id: 'verificationCode',
    name: 'Verification Code',
    description: 'Sent when users need to verify an action with a code',
    category: 'Authentication',
  },
  {
    id: 'emailChanged',
    name: 'Email Changed',
    description: 'Notification sent to old email when email is changed',
    category: 'Security',
  },
  {
    id: 'welcome',
    name: 'Welcome',
    description: 'Sent to new users after registration',
    category: 'Onboarding',
  },
  {
    id: 'collaboratorInvite',
    name: 'Collaborator Invite',
    description: 'Sent when inviting someone to edit your page',
    category: 'Collaboration',
  },
  {
    id: 'collaboratorAdded',
    name: 'Collaborator Added',
    description: 'Sent to page owner when invitation is accepted',
    category: 'Collaboration',
  },
  {
    id: 'collaboratorRemoved',
    name: 'Collaborator Removed',
    description: 'Sent when removed as a collaborator',
    category: 'Collaboration',
  },
  {
    id: 'dataExport',
    name: 'Data Export Ready',
    description: 'Sent when data export is ready to download',
    category: 'Account',
  },
  {
    id: 'accountDeletion',
    name: 'Account Deleted',
    description: 'Confirmation after account deletion',
    category: 'Account',
  },
  {
    id: 'passwordReset',
    name: 'Password Reset',
    description: 'Sent when users request password reset',
    category: 'Authentication',
  },
  {
    id: 'securityAlert',
    name: 'Security Alert',
    description: 'Sent for suspicious account activity',
    category: 'Security',
  },
  {
    id: 'proUpgrade',
    name: 'PRO Upgrade',
    description: 'Welcome email for new PRO members',
    category: 'Billing',
  },
];

const CATEGORIES = ['All', 'Marketing', 'Onboarding', 'Collaboration', 'Authentication', 'Security', 'Account', 'Billing'];

export default function EmailPreview() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(EMAIL_TEMPLATES[0]);
  const [previewHtml, setPreviewHtml] = useState('');
  const [viewMode, setViewMode] = useState('desktop'); // desktop, mobile
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check admin status
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const response = await axios.get('/api/internal/verify-admin');
        setIsAdmin(response.data.isAdmin);
        setAdminVerified(true);
        if (!response.data.isAdmin) {
          router.push('/admin');
        }
      } catch (error) {
        router.push('/admin');
      }
    };

    if (status === 'authenticated') {
      checkAdmin();
    } else if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Load template preview
  useEffect(() => {
    if (selectedTemplate && adminVerified) {
      loadPreview();
    }
  }, [selectedTemplate, adminVerified]);

  const loadPreview = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/internal/email-preview?template=${selectedTemplate.id}`);
      setPreviewHtml(response.data.html);
    } catch (error) {
      toast.error('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(previewHtml);
    setCopied(true);
    toast.success('HTML copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredTemplates = selectedCategory === 'All'
    ? EMAIL_TEMPLATES
    : EMAIL_TEMPLATES.filter((t) => t.category === selectedCategory);

  if (status === 'loading' || !adminVerified) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Layout>
      <Head>
        <title>Email Templates – Admin</title>
      </Head>
      <div className="min-h-screen">
        {/* Page Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
          <div className="px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <HugeiconsIcon icon={Mail01Icon} size={18} strokeWidth={1.5} className="text-purple-600" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-gray-900">Email Templates</h1>
                <p className="text-xs text-gray-500">Preview and test email designs</p>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('desktop')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'desktop'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <HugeiconsIcon icon={ComputerIcon} size={18} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => setViewMode('mobile')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'mobile'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <HugeiconsIcon icon={SmartPhone01Icon} size={18} strokeWidth={1.5} />
                </button>
              </div>
              <button
                onClick={loadPreview}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh"
              >
                <HugeiconsIcon icon={RefreshIcon} size={18} strokeWidth={1.5} />
              </button>
              <button
                onClick={copyHtml}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 border border-gray-200 bg-white rounded-lg hover:bg-gray-50 transition-colors"
              >
                <HugeiconsIcon
                  icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
                  size={16}
                  strokeWidth={1.5}
                  className={copied ? 'text-green-500' : ''}
                />
                {copied ? 'Copied!' : 'Copy HTML'}
              </button>
              <button
                onClick={() => router.push('/internal/marketing')}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={1.5} />
                Send Marketing Email
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-screen-2xl mx-auto flex">
          {/* Sidebar - Template List */}
          <aside className="w-72 flex-shrink-0 bg-white border-r border-gray-200 min-h-[calc(100vh-56px)] overflow-y-auto">
            {/* Category Filter */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      selectedCategory === category
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Template List */}
            <div className="p-2">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={`w-full text-left p-3 rounded-lg transition-all mb-1 ${
                    selectedTemplate?.id === template.id
                      ? 'bg-gray-100'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        selectedTemplate?.id === template.id
                          ? 'bg-gray-900'
                          : 'bg-gray-100'
                      }`}
                    >
                      <HugeiconsIcon
                        icon={Mail01Icon}
                        size={16}
                        strokeWidth={1.5}
                        className={selectedTemplate?.id === template.id ? 'text-white' : 'text-gray-500'}
                      />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          selectedTemplate?.id === template.id ? 'text-gray-900' : 'text-gray-700'
                        }`}
                      >
                        {template.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">{template.description}</p>
                      <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-gray-100 rounded">
                        {template.category}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Content - Preview */}
          <main className="flex-1 p-6 overflow-auto">
            <div
              className={`mx-auto bg-gray-200 rounded-xl overflow-hidden transition-all duration-300 ${
                viewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-[800px]'
              }`}
              style={{
                boxShadow: viewMode === 'mobile'
                  ? '0 0 0 12px #1f2937, 0 0 0 14px #374151, 0 25px 50px -12px rgba(0,0,0,0.25)'
                  : '0 25px 50px -12px rgba(0,0,0,0.15)',
                borderRadius: viewMode === 'mobile' ? '40px' : '12px',
              }}
            >
              {viewMode === 'mobile' && (
                <div className="bg-gray-900 h-7 flex items-center justify-center">
                  <div className="w-20 h-5 bg-gray-800 rounded-full" />
                </div>
              )}
              <div className="bg-white">
                {loading ? (
                  <div className="h-[600px] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400" />
                  </div>
                ) : (
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full border-0"
                    style={{ height: viewMode === 'mobile' ? '600px' : '700px' }}
                    title="Email Preview"
                  />
                )}
              </div>
              {viewMode === 'mobile' && (
                <div className="bg-gray-900 h-5 flex items-center justify-center">
                  <div className="w-24 h-1 bg-gray-700 rounded-full" />
                </div>
              )}
            </div>

            {/* Template Info */}
            <div className="mt-6 max-w-[800px] mx-auto">
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  {selectedTemplate?.name}
                </h3>
                <p className="text-sm text-gray-500 mb-4">{selectedTemplate?.description}</p>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Category: {selectedTemplate?.category}</span>
                  <span>•</span>
                  <span>ID: {selectedTemplate?.id}</span>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </Layout>
  );
}

