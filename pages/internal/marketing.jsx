import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import axios from 'axios';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';
import {
  Mail,
  Users,
  Search,
  Send,
  Eye,
  Loader2,
  Check,
  X,
  Filter,
  ChevronDown,
  RefreshCw,
  Smartphone,
  Monitor,
} from 'lucide-react';

// Pre-built templates
const EMAIL_TEMPLATES = [
  {
    id: 'custom',
    name: 'Custom Email',
    subject: '',
    content: '',
  },
  {
    id: 'new-feature',
    name: '🚀 New Feature Announcement',
    subject: "We just shipped something you'll love",
    content: `Hey {name},

We've been working hard on something special, and it's finally here!

**[Feature Name]** is now live on your account.

Here's what you can do with it:
• Benefit 1
• Benefit 2
• Benefit 3

[Check it out →](https://vibez.lol/admin)

Questions? Just reply to this email — I read every one.

Cheers,
Benson`,
  },
  {
    id: 'pro-promo',
    name: '⭐ PRO Promotion',
    subject: 'A special offer just for you',
    content: `Hey {name},

I wanted to personally reach out with something special.

For the next 48 hours, you can upgrade to PRO for just **$4.99** (normally $6.99).

With PRO, you get:
• Unlimited links
• 50+ premium themes
• Team collaboration
• Advanced analytics
• Remove all branding

This is a one-time payment — no subscriptions, ever.

[Upgrade to PRO →](https://vibez.lol/onboarding/upgrade)

Questions? Just hit reply.

— Benson`,
  },
  {
    id: 'engagement',
    name: '👋 Re-engagement',
    subject: 'We miss you!',
    content: `Hey {name},

I noticed you haven't been around in a while, and I wanted to check in.

Is there anything we could do better? I'd genuinely love to hear your feedback.

If you're still interested, here's what's new since you've been gone:
• New feature 1
• New feature 2
• Improved performance

[Come back and check it out →](https://vibez.lol/admin)

If you have any questions or need help, just reply to this email.

— Benson`,
  },
  {
    id: 'survey',
    name: '📊 Feedback Request',
    subject: 'Quick question (30 seconds)',
    content: `Hey {name},

I'm trying to make vibez.lol better, and your opinion matters a lot.

Could you answer one quick question?

**What's the #1 thing you wish we'd improve or add?**

Just hit reply and let me know. I read every response personally.

Thanks for being part of this journey.

— Benson`,
  },
];

// Filter options
const USER_FILTERS = [
  { id: 'all', label: 'All Users', description: 'Send to everyone' },
  { id: 'pro', label: 'PRO Users', description: 'Users who have purchased PRO' },
  { id: 'free', label: 'Free Users', description: 'Users without PRO' },
  { id: 'inactive', label: 'Inactive (30d)', description: 'No login in 30+ days' },
  { id: 'recent', label: 'Recent Signups', description: 'Joined in last 7 days' },
  { id: 'selected', label: 'Selected Users', description: 'Manually selected users' },
];

export default function MarketingEmail() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);

  // Email state
  const [selectedTemplate, setSelectedTemplate] = useState(EMAIL_TEMPLATES[0]);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [viewMode, setViewMode] = useState('desktop');
  const [showPreview, setShowPreview] = useState(false);

  // User selection state
  const [userFilter, setUserFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [recipientCount, setRecipientCount] = useState(0);

  // Sending state
  const [sending, setSending] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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

  // Fetch users
  useEffect(() => {
    if (!adminVerified || !isAdmin) return;

    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const response = await axios.get('/api/internal/users?limit=1000&marketingOnly=true');
        setUsers(response.data.users || []);
      } catch (error) {
        toast.error('Failed to fetch users');
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [adminVerified, isAdmin]);

  // Filter users based on selected filter
  useEffect(() => {
    let filtered = [...users];

    switch (userFilter) {
      case 'pro':
        filtered = users.filter((u) => u.hasPurchasedPro || u.isPro);
        break;
      case 'free':
        filtered = users.filter((u) => !u.hasPurchasedPro && !u.isPro);
        break;
      case 'inactive':
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        // Use lastLoginAt if available, otherwise fall back to updatedAt
        filtered = users.filter((u) => {
          const lastActivity = u.lastLoginAt || u.updatedAt;
          return new Date(lastActivity) < thirtyDaysAgo;
        });
        break;
      case 'recent':
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        filtered = users.filter((u) => new Date(u.createdAt) > sevenDaysAgo);
        break;
      case 'selected':
        filtered = users.filter((u) => selectedUsers.includes(u.id));
        break;
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.handle?.toLowerCase().includes(query) ||
          u.name?.toLowerCase().includes(query) ||
          u.email?.toLowerCase().includes(query)
      );
    }

    setFilteredUsers(filtered);
    // Always use selected users count if any are selected, otherwise use filtered count
    setRecipientCount(selectedUsers.length > 0 ? selectedUsers.length : filtered.length);
  }, [users, userFilter, searchQuery, selectedUsers]);

  // Update subject/content when template changes
  useEffect(() => {
    if (selectedTemplate.id !== 'custom') {
      setSubject(selectedTemplate.subject);
      setContent(selectedTemplate.content);
    }
  }, [selectedTemplate]);

  // Load preview
  const loadPreview = async () => {
    if (!subject || !content) {
      toast.error('Please enter subject and content');
      return;
    }

    setLoadingPreview(true);
    try {
      const response = await axios.post('/api/internal/email-preview', {
        template: 'marketing',
        subject,
        content,
        recipientName: 'John',
      });
      setPreviewHtml(response.data.html);
      setShowPreview(true);
    } catch (error) {
      toast.error('Failed to load preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  // Toggle user selection
  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  // Select all visible users
  const selectAllVisible = () => {
    const visibleIds = filteredUsers.map((u) => u.id);
    setSelectedUsers((prev) => [...new Set([...prev, ...visibleIds])]);
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedUsers([]);
  };

  // Send emails
  const sendEmails = async () => {
    if (!subject || !content) {
      toast.error('Please enter subject and content');
      return;
    }

    if (recipientCount === 0) {
      toast.error('No recipients selected');
      return;
    }

    setSending(true);
    try {
      // Use selected users if any are selected, otherwise use all filtered users
      const recipientIds =
        selectedUsers.length > 0
          ? selectedUsers
          : filteredUsers.map((u) => u.id);

      const response = await axios.post('/api/internal/send-marketing-email', {
        subject,
        content,
        recipientIds,
        filter: selectedUsers.length > 0 ? 'selected' : userFilter,
      });

      toast.success(`Email sent to ${response.data.sent} recipients!`);
      setShowConfirm(false);
      // Clear selection after successful send
      setSelectedUsers([]);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send emails');
    } finally {
      setSending(false);
    }
  };

  if (status === 'loading' || !adminVerified) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) return null;

  return (
    <Layout>
      <Head>
        <title>Marketing Email – Admin</title>
      </Head>

      <div className="min-h-screen">
        {/* Page Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
          <div className="px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Mail className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-gray-900">Marketing Email</h1>
                <p className="text-xs text-gray-500">Compose and send to users</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={loadPreview}
                disabled={loadingPreview || !subject || !content}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 border border-gray-200 bg-white rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                {loadingPreview ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
                Preview
              </button>
              <button
                onClick={() => setShowConfirm(true)}
                disabled={sending || !subject || !content || recipientCount === 0}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                Send to {recipientCount} {selectedUsers.length > 0 ? 'selected' : ''} user{recipientCount !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Sidebar - Recipients */}
          <aside className="w-80 flex-shrink-0 bg-white border-r border-gray-200 min-h-[calc(100vh-56px)] overflow-hidden flex flex-col">
            {/* Filter */}
            <div className="p-4 border-b border-gray-100">
              <label className="block text-xs font-medium text-gray-500 mb-2">Send to</label>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500"
              >
                {USER_FILTERS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label} — {f.description}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-[11px] text-gray-500">
                Only users who opted in to marketing emails are listed.
              </p>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full h-9 pl-9 pr-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* User List */}
            <div className="flex-1 overflow-y-auto">
              {userFilter === 'selected' && (
                <div className="p-3 bg-blue-50 border-b border-blue-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-blue-600 font-medium">
                      {selectedUsers.length} selected
                    </span>
                    <button
                      onClick={clearSelection}
                      className="text-xs text-blue-600 hover:text-blue-700"
                    >
                      Clear all
                    </button>
                  </div>
                </div>
              )}

              {loadingUsers ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  {userFilter !== 'selected' && filteredUsers.length > 0 && (
                    <div className="p-2 border-b border-gray-100">
                      <button
                        onClick={selectAllVisible}
                        className="w-full text-left px-3 py-2 text-xs text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        Select all {filteredUsers.length} visible users
                      </button>
                    </div>
                  )}
                  <div className="p-2">
                    {filteredUsers.slice(0, 100).map((user) => (
                      <label
                        key={user.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() => toggleUserSelection(user.id)}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {user.name || user.handle}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            @{user.handle} • {user.email}
                          </p>
                          {user.lastLoginAt && (
                            <p className="text-[10px] text-gray-400">
                              Last login: {new Date(user.lastLoginAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {(user.hasPurchasedPro || user.isPro) && (
                            <span className="px-1.5 py-0.5 text-[10px] bg-amber-100 text-amber-700 rounded">
                              PRO
                            </span>
                          )}
                          {!user.lastLoginAt && (
                            <span className="px-1.5 py-0.5 text-[10px] bg-gray-100 text-gray-500 rounded">
                              Never
                            </span>
                          )}
                        </div>
                      </label>
                    ))}
                    {filteredUsers.length > 100 && (
                      <p className="p-3 text-xs text-gray-500 text-center">
                        Showing 100 of {filteredUsers.length} users
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {recipientCount} recipient{recipientCount !== 1 ? 's' : ''}
                  </span>
                </div>
                {selectedUsers.length > 0 && (
                  <span className="text-xs text-blue-600 font-medium">
                    ({selectedUsers.length} manually selected)
                  </span>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content - Compose */}
          <main className="flex-1 p-6 overflow-auto">
            <div className="max-w-2xl mx-auto">
              {/* Template Selection */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start from template
                </label>
                <div className="flex flex-wrap gap-2">
                  {EMAIL_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTemplate(t)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        selectedTemplate.id === t.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compose Form */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject line
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter email subject..."
                      className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email content
                    </label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your email content..."
                      rows={16}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none font-mono"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Use <code className="bg-gray-100 px-1 rounded">{'{name}'}</code> for recipient name,{' '}
                      <code className="bg-gray-100 px-1 rounded">{'{handle}'}</code> for username.
                      Markdown supported: **bold**, [link](url)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* Preview Modal */}
        {showPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Email Preview</h3>
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('desktop')}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === 'desktop'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500'
                      }`}
                    >
                      <Monitor className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('mobile')}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === 'mobile'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-500'
                      }`}
                    >
                      <Smartphone className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => setShowPreview(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4 bg-gray-100 overflow-auto max-h-[calc(90vh-120px)]">
                <div
                  className={`mx-auto bg-white rounded-lg overflow-hidden shadow-lg transition-all ${
                    viewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-[600px]'
                  }`}
                >
                  <iframe
                    srcDoc={previewHtml}
                    className="w-full border-0"
                    style={{ height: viewMode === 'mobile' ? '500px' : '600px' }}
                    title="Email Preview"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Send Marketing Email?</h3>
                <p className="text-sm text-gray-500 mt-1">
                  This will send your email to {recipientCount} user{recipientCount !== 1 ? 's' : ''}.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm font-medium text-gray-700 mb-1">Subject:</p>
                <p className="text-sm text-gray-900">{subject}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  disabled={sending}
                  className="flex-1 h-10 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={sendEmails}
                  disabled={sending}
                  className="flex-1 h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Now
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

