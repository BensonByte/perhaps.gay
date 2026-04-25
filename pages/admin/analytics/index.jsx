import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  MousePointer,
  Globe,
  Crown,
  Check,
  Lock,
  Eye,
  Calendar,
  Monitor,
  Smartphone,
  Tablet,
  Link2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditableUser from '@/hooks/useEditableUser';
import ProSubscriptionModal from '@/components/shared/modals/pro-subscription-modal';
import { motion } from 'framer-motion';
import usePricing from '@/hooks/usePricing';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const StatCard = ({ label, value, change, icon: Icon, loading }) => (
  <div className="border border-gray-200 rounded-lg bg-white p-4">
    <div className="flex items-center justify-between mb-2">
      <Icon className="w-4 h-4 text-gray-400" />
      {change !== undefined && (
        <span
          className={`text-xs font-medium flex items-center gap-0.5 ${
            change >= 0 ? 'text-green-600' : 'text-red-500'
          }`}
        >
          {change >= 0 ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          {change >= 0 ? '+' : ''}
          {change}%
        </span>
      )}
    </div>
    {loading ? (
      <div className="h-8 bg-gray-100 rounded animate-pulse mb-1" />
    ) : (
      <p className="text-2xl font-semibold text-gray-900">
        {value?.toLocaleString() || '0'}
      </p>
    )}
    <p className="text-xs text-gray-500">{label}</p>
  </div>
);

const SimpleBarChart = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="h-40 flex items-end gap-1">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-gray-100 rounded-t animate-pulse"
            style={{ height: `${Math.random() * 60 + 20}%` }}
          />
        ))}
      </div>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="h-40 flex items-end gap-1">
      {data.map((item, i) => (
        <div key={i} className="flex-1 group relative">
          <div
            className="w-full bg-gray-900 rounded-t transition-all hover:bg-gray-700"
            style={{
              height: `${(item.count / maxValue) * 100}%`,
              minHeight: item.count > 0 ? '4px' : '0',
            }}
          />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
            {item.count} views • {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};

const ProgressBar = ({ value, max, color = 'bg-gray-900' }) => (
  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
    <div
      className={`h-full ${color} rounded-full transition-all`}
      style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
    />
  </div>
);

const DeviceIcon = ({ device }) => {
  if (device === 'Mobile')
    return <Smartphone className="w-4 h-4 text-gray-400" />;
  if (device === 'Tablet') return <Tablet className="w-4 h-4 text-gray-400" />;
  return <Monitor className="w-4 h-4 text-gray-400" />;
};

export default function Analytics() {
  const [domain, setDomain] = useState('');
  const [period, setPeriod] = useState('30d');
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const { data: currentUser } = useCurrentUser();
  const { data: editableUser, targetUserId, isEditingOwnPage } = useEditableUser();
  const displayUser = editableUser || currentUser;
  const pricing = usePricing();
  const isPro = displayUser?.hasPurchasedPro;

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  const {
    data: analytics,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['analytics', period, targetUserId],
    queryFn: async () => {
      const url = targetUserId 
        ? `/api/analytics?period=${period}&targetUserId=${targetUserId}`
        : `/api/analytics?period=${period}`;
      const response = await axios.get(url);
      return response.data;
    },
    enabled: !!displayUser && isPro,
    refetchInterval: 60000, // Refetch every minute
  });

  const periods = [
    { value: '24h', label: '24 hours' },
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: '90d', label: '90 days' },
  ];

  // Preview data for free users
  const previewStats = [
    { label: 'Total Views', value: '1,247', change: '+12%', icon: Eye },
    { label: 'Link Clicks', value: '432', change: '+8%', icon: MousePointer },
    { label: 'Unique Visitors', value: '891', change: '+15%', icon: Users },
  ];
  const previewChart = [35, 45, 30, 55, 40, 60, 45, 70, 55, 80, 65, 75];

  if (!isPro) {
    // Show upsell for free users
    return (
      <>
        <Head>
          <title>Analytics – {domain}</title>
        </Head>
        <Layout>
          <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-gray-900">Analytics</h1>
              <p className="text-sm text-gray-500">
                {!isEditingOwnPage && displayUser?.handle 
                  ? `Analytics for @${displayUser.handle}'s page.`
                  : 'Track your profile performance.'}
              </p>
            </div>

            {/* Preview with blur overlay */}
            <div className="relative">
              {/* Stats preview */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {previewStats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="border border-gray-200 rounded-lg bg-white p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <stat.icon className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-green-600 font-medium">
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Chart preview */}
              <div className="border border-gray-200 rounded-lg bg-white p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Views over time
                    </h3>
                    <p className="text-xs text-gray-500">Last 30 days</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5" />
                    Last 30 days
                  </div>
                </div>
                <div className="h-40 flex items-end gap-2">
                  {previewChart.map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gray-200 rounded-t"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Location preview */}
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg bg-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <h3 className="text-sm font-medium text-gray-900">
                      Top locations
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {[
                      'United States',
                      'United Kingdom',
                      'Germany',
                      'Canada',
                    ].map((country, i) => (
                      <div
                        key={country}
                        className="flex items-center justify-between"
                      >
                        <span className="text-xs text-gray-600">{country}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gray-400 rounded-full"
                              style={{ width: `${100 - i * 20}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">
                            {100 - i * 20}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg bg-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-4 h-4 text-gray-400" />
                    <h3 className="text-sm font-medium text-gray-900">
                      Top links
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {['Instagram', 'Twitter', 'YouTube', 'Website'].map(
                      (link, i) => (
                        <div
                          key={link}
                          className="flex items-center justify-between"
                        >
                          <span className="text-xs text-gray-600">{link}</span>
                          <span className="text-xs text-gray-500">
                            {Math.floor(Math.random() * 100 + 50)} clicks
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Blur overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/95 to-white/70 flex items-center justify-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-center max-w-sm mx-auto px-4"
                >
                  <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Unlock Analytics
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    Upgrade to PRO to see detailed insights about your profile
                    visitors, link clicks, and audience demographics.
                  </p>

                  <div className="flex flex-wrap justify-center gap-4 mb-6">
                    {[
                      'View trends',
                      'Click tracking',
                      'Location data',
                      'Device stats',
                    ].map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-1.5 text-xs text-gray-600"
                      >
                        <Check className="w-3.5 h-3.5 text-green-600" />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setIsProModalOpen(true)}
                    className="h-11 px-6 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4 text-amber-400" />
                    Upgrade to PRO — {pricing.display}
                  </button>

                  <p className="text-xs text-gray-400 mt-3">
                    One-time payment • Lifetime access
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </Layout>

        <ProSubscriptionModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
        />
      </>
    );
  }

  // PRO user analytics dashboard
  return (
    <>
      <Head>
        <title>Analytics – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Analytics</h1>
              <p className="text-sm text-gray-500">
                {!isEditingOwnPage && displayUser?.handle 
                  ? `Analytics for @${displayUser.handle}'s page.`
                  : 'Track your profile performance.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => refetch()}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                />
              </button>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="h-9 px-3 text-sm border border-gray-200 rounded-lg bg-white"
              >
                {periods.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <StatCard
              label="Total Views"
              value={analytics?.stats?.totalViews}
              change={analytics?.stats?.viewsChange}
              icon={Eye}
              loading={isLoading}
            />
            <StatCard
              label="Link Clicks"
              value={analytics?.stats?.totalClicks}
              change={analytics?.stats?.clicksChange}
              icon={MousePointer}
              loading={isLoading}
            />
            <StatCard
              label="Unique Visitors"
              value={analytics?.stats?.uniqueVisitors}
              icon={Users}
              loading={isLoading}
            />
          </div>

          {/* Views Chart */}
          <div className="border border-gray-200 rounded-lg bg-white p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Views over time
                </h3>
                <p className="text-xs text-gray-500">
                  {analytics?.viewsByTime?.length || 0} data points
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className="w-2 h-2 rounded-full bg-gray-900" />
                  Views
                </div>
              </div>
            </div>
            <SimpleBarChart
              data={analytics?.viewsByTime || []}
              loading={isLoading}
            />
            {analytics?.viewsByTime?.length > 0 && (
              <div className="flex justify-between mt-2 text-[10px] text-gray-400">
                <span>{analytics.viewsByTime[0]?.label}</span>
                <span>
                  {
                    analytics.viewsByTime[analytics.viewsByTime.length - 1]
                      ?.label
                  }
                </span>
              </div>
            )}
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Top Links */}
            <div className="border border-gray-200 rounded-lg bg-white p-4">
              <div className="flex items-center gap-2 mb-4">
                <Link2 className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-medium text-gray-900">Top Links</h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-8 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : analytics?.topLinks?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.topLinks.map((link, i) => (
                    <div
                      key={link.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-xs text-gray-400 w-4">
                          {i + 1}.
                        </span>
                        <span className="text-xs text-gray-900 truncate">
                          {link.title}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 font-medium">
                        {link.clicks} clicks
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">
                  No link data yet
                </p>
              )}
            </div>

            {/* Top Countries */}
            <div className="border border-gray-200 rounded-lg bg-white p-4">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-medium text-gray-900">
                  Top Locations
                </h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-6 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : analytics?.topCountries?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.topCountries.map(
                    ({ country, count, percentage }) => (
                      <div key={country}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">
                            {country}
                          </span>
                          <span className="text-xs text-gray-500">
                            {percentage}%
                          </span>
                        </div>
                        <ProgressBar value={percentage} max={100} />
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">
                  No location data yet
                </p>
              )}
            </div>
          </div>

          {/* Device & Browser Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Devices */}
            <div className="border border-gray-200 rounded-lg bg-white p-4">
              <div className="flex items-center gap-2 mb-4">
                <Monitor className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-medium text-gray-900">Devices</h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-6 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : analytics?.devices?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.devices.map(({ device, count, percentage }) => (
                    <div key={device} className="flex items-center gap-3">
                      <DeviceIcon device={device} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600">
                            {device}
                          </span>
                          <span className="text-xs text-gray-500">
                            {percentage}%
                          </span>
                        </div>
                        <ProgressBar value={percentage} max={100} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">
                  No device data yet
                </p>
              )}
            </div>

            {/* Top Referrers */}
            <div className="border border-gray-200 rounded-lg bg-white p-4">
              <div className="flex items-center gap-2 mb-4">
                <ExternalLink className="w-4 h-4 text-gray-400" />
                <h3 className="text-sm font-medium text-gray-900">
                  Traffic Sources
                </h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-6 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : analytics?.topReferrers?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.topReferrers.map(
                    ({ referrer, count, percentage }) => (
                      <div key={referrer}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-600 truncate">
                            {referrer}
                          </span>
                          <span className="text-xs text-gray-500">
                            {percentage}%
                          </span>
                        </div>
                        <ProgressBar value={percentage} max={100} />
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-4">
                  No referrer data yet
                </p>
              )}
            </div>
          </div>

          {/* Info Note */}
          <div className="text-center py-4">
            <p className="text-xs text-gray-400">
              Analytics data updates every minute. Historical data is retained
              for 90 days.
            </p>
          </div>
        </div>
      </Layout>
    </>
  );
}
