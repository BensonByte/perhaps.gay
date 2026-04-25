import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import useCurrentUser from '@/hooks/useCurrentUser';
import {
  Activity,
  LogIn,
  LogOut,
  User,
  Link as LinkIcon,
  Settings,
  Shield,
  CreditCard,
  MessageSquare,
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Clock,
  Filter,
  RefreshCw,
  Info,
} from 'lucide-react';

// Category icons and colors
const categoryConfig = {
  auth: {
    icon: LogIn,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    label: 'Authentication',
  },
  profile: {
    icon: User,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
    label: 'Profile',
  },
  links: {
    icon: LinkIcon,
    color: 'text-green-600',
    bg: 'bg-green-100',
    label: 'Links',
  },
  settings: {
    icon: Settings,
    color: 'text-orange-600',
    bg: 'bg-orange-100',
    label: 'Settings',
  },
  security: {
    icon: Shield,
    color: 'text-red-600',
    bg: 'bg-red-100',
    label: 'Security',
  },
  billing: {
    icon: CreditCard,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    label: 'Billing',
  },
  social: {
    icon: MessageSquare,
    color: 'text-pink-600',
    bg: 'bg-pink-100',
    label: 'Social',
  },
  admin: {
    icon: Shield,
    color: 'text-slate-600',
    bg: 'bg-slate-100',
    label: 'Admin',
  },
};

// Device icons
const deviceIcons = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
};

const ActivityItem = ({ log }) => {
  const category = categoryConfig[log.category] || categoryConfig.settings;
  const CategoryIcon = category.icon;
  const DeviceIcon = deviceIcons[log.device] || Monitor;
  const metadata = log.metadata ? JSON.parse(log.metadata) : null;
  const [showDetails, setShowDetails] = useState(false);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const formatFullDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="group">
      <div
        className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
          showDetails ? 'bg-gray-50' : 'hover:bg-gray-50'
        }`}
      >
        {/* Icon */}
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${category.bg}`}
        >
          <CategoryIcon className={`w-4 h-4 ${category.color}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {log.description}
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${category.bg} ${category.color}`}
                >
                  {category.label}
                </span>
                {log.device && (
                  <span className="flex items-center gap-1 text-[10px] text-gray-400">
                    <DeviceIcon className="w-3 h-3" />
                    {log.device}
                  </span>
                )}
                {log.browser && (
                  <span className="text-[10px] text-gray-400">
                    {log.browser}
                  </span>
                )}
                {log.country && (
                  <span className="flex items-center gap-1 text-[10px] text-gray-400">
                    <Globe className="w-3 h-3" />
                    {log.country}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="text-xs text-gray-400"
                title={formatFullDate(log.createdAt)}
              >
                {formatDate(log.createdAt)}
              </span>
              {metadata && Object.keys(metadata).length > 0 && (
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      {showDetails && metadata && (
        <div className="ml-12 pb-3">
          <div className="p-2 bg-gray-100 rounded-md">
            <p className="text-[10px] uppercase tracking-wide text-gray-500 font-medium mb-1">
              Details
            </p>
            <div className="space-y-1">
              {Object.entries(metadata).map(([key, value]) => (
                <div key={key} className="flex items-start gap-2">
                  <span className="text-xs text-gray-500 min-w-[80px]">
                    {key}:
                  </span>
                  <span className="text-xs text-gray-700 break-all">
                    {typeof value === 'object'
                      ? JSON.stringify(value)
                      : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ActivityHistory() {
  const { data: currentUser } = useCurrentUser();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [page, setPage] = useState(0);
  const [domain, setDomain] = useState('');
  const limit = 20;

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  // Fetch activity logs
  const {
    data: activityData,
    isLoading,
    refetch,
    isFetching,
  } = useQuery(
    ['activity-logs', selectedCategory, page],
    async () => {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(page * limit),
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
      });
      const response = await axios.get(`/api/activity?${params}`);
      return response.data;
    },
    {
      enabled: !!currentUser,
      keepPreviousData: true,
    }
  );

  // Fetch activity summary
  const { data: summaryData } = useQuery(
    ['activity-summary'],
    async () => {
      const response = await axios.get('/api/activity?summary=true');
      return response.data;
    },
    {
      enabled: !!currentUser,
    }
  );

  const logs = activityData?.logs || [];
  const total = activityData?.total || 0;
  const totalPages = Math.ceil(total / limit);

  const categories = [
    { id: 'all', label: 'All Activity' },
    { id: 'auth', label: 'Sign ins' },
    { id: 'profile', label: 'Profile' },
    { id: 'links', label: 'Links' },
    { id: 'settings', label: 'Settings' },
    { id: 'security', label: 'Security' },
    { id: 'billing', label: 'Billing' },
    { id: 'social', label: 'Social' },
  ];

  return (
    <>
      <Head>
        <title>Activity History – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  Activity History
                </h1>
                <p className="text-sm text-gray-500">
                  Review your recent account activity
                </p>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          {summaryData && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-2xl font-bold text-gray-900">
                  {summaryData.totalLogs}
                </p>
                <p className="text-xs text-gray-500">Total Events</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-2xl font-bold text-gray-900">
                  {summaryData.recentLogins?.length || 0}
                </p>
                <p className="text-xs text-gray-500">Recent Logins</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-2xl font-bold text-gray-900">
                  {summaryData.categoryBreakdown?.profile || 0}
                </p>
                <p className="text-xs text-gray-500">Profile Changes</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-2xl font-bold text-gray-900">
                  {summaryData.categoryBreakdown?.links || 0}
                </p>
                <p className="text-xs text-gray-500">Link Updates</p>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setPage(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          {/* Activity List */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto" />
                <p className="text-sm text-gray-500 mt-2">
                  Loading activity...
                </p>
              </div>
            ) : logs.length === 0 ? (
              <div className="p-8 text-center">
                <Activity className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600">No activity recorded yet</p>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                  {activityData?.notice 
                    ? 'Activity logging is being set up. Your future actions will appear here.'
                    : 'Your activity will appear here as you use the platform. Try making a change to see it logged!'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <ActivityItem key={log.id} log={log} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-gray-500">
                Showing {page * limit + 1} -{' '}
                {Math.min((page + 1) * limit, total)} of {total}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs text-gray-600">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Info Footer */}
          <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Your activity is private
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Only you can see your activity history. You can export this
                  data anytime from your{' '}
                  <a
                    href="/admin/settings"
                    className="text-gray-700 underline hover:text-gray-900"
                  >
                    Settings
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>

          <div className="h-20" />
        </div>
      </Layout>
    </>
  );
}
