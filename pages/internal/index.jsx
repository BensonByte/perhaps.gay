import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Users,
  Crown,
  Gift,
  Link2,
  Megaphone,
  Newspaper,
  Mail,
  FileText,
  ArrowRight,
  Loader2,
  Shield,
  AlertTriangle,
} from 'lucide-react';

const statCards = [
  {
    key: 'totalUsers',
    label: 'Total Users',
    icon: Users,
    gradient: 'from-blue-50 to-blue-100/50',
    border: 'border-blue-100',
    iconBg: 'bg-blue-500',
    textColor: 'text-blue-600',
  },
  {
    key: 'proUsers',
    label: 'PRO Users',
    icon: Crown,
    gradient: 'from-amber-50 to-amber-100/50',
    border: 'border-amber-100',
    iconBg: 'bg-amber-500',
    textColor: 'text-amber-600',
  },
  {
    key: 'activeGiftCodes',
    label: 'Active Gift Codes',
    icon: Gift,
    gradient: 'from-emerald-50 to-emerald-100/50',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-500',
    textColor: 'text-emerald-600',
  },
  {
    key: 'totalLinks',
    label: 'Total Links',
    icon: Link2,
    gradient: 'from-purple-50 to-purple-100/50',
    border: 'border-purple-100',
    iconBg: 'bg-purple-500',
    textColor: 'text-purple-600',
  },
];

const quickActions = [
  {
    title: 'Manage Users',
    description: 'View, search, and edit user accounts',
    href: '/internal/users',
    icon: Users,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    title: 'Gift Codes',
    description: 'Generate and manage gift codes',
    href: '/internal/tools/gift-codes',
    icon: Gift,
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
  },
  {
    title: 'Broadcast',
    description: 'Send notifications to all users',
    href: '/internal/tools/broadcast',
    icon: Megaphone,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
  },
  {
    title: 'Changelogs',
    description: 'Manage product changelogs',
    href: '/internal/changelogs',
    icon: FileText,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
  },
  {
    title: 'Blog',
    description: 'Write and publish blog posts',
    href: '/internal/blog',
    icon: Newspaper,
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
  },
  {
    title: 'Marketing',
    description: 'Manage marketing emails',
    href: '/internal/marketing',
    icon: Mail,
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
  },
];

export default function InternalDashboard() {
  const [stats, setStats] = useState({
    totalUsers: null,
    proUsers: null,
    activeGiftCodes: null,
    totalLinks: null,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [modStats, setModStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoadingStats(true);
      try {
        const [usersRes, giftRes, linksRes] = await Promise.all([
          axios.get('/api/internal/users?limit=1'),
          axios.get('/api/internal/gift-codes'),
          axios.get('/api/stats/total-stats'),
        ]);

        const giftCodes = giftRes.data;
        const proCount = usersRes.data.users?.filter(
          (u) => u.hasPurchasedPro
        ).length;

        setStats({
          totalUsers: usersRes.data.totalUsers ?? 0,
          proUsers: usersRes.data.proUsers ?? proCount ?? 0,
          activeGiftCodes: giftCodes.filter((c) => !c.isRedeemed).length,
          totalLinks: linksRes.data.totalLinks ?? 0,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const fetchRecentUsers = async () => {
      setLoadingUsers(true);
      try {
        const res = await axios.get('/api/internal/users?limit=5');
        setRecentUsers(res.data.users || []);
      } catch (error) {
        console.error('Failed to fetch recent users:', error);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchRecentUsers();
  }, []);

  useEffect(() => {
    axios.get('/api/internal/moderation/stats')
      .then((res) => setModStats(res.data))
      .catch(() => {});
  }, []);

  return (
    <AdminLayout title="Dashboard">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of your platform at a glance.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            const value = stats[card.key];
            return (
              <div
                key={card.key}
                className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-5 border ${card.border}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-10 h-10 ${card.iconBg} rounded-xl flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className={`text-sm font-medium ${card.textColor}`}>
                    {card.label}
                  </span>
                </div>
                {loadingStats ? (
                  <div className="flex items-center gap-2 h-9">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                  </div>
                ) : (
                  <p className="text-3xl font-bold text-gray-900">
                    {value?.toLocaleString() ?? '—'}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-gray-300 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`w-10 h-10 ${action.iconBg} rounded-xl flex items-center justify-center`}
                    >
                      <Icon className={`w-5 h-5 ${action.iconColor}`} />
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mt-3">
                    {action.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Moderation Alert */}
        {modStats && modStats.pendingReports > 0 && (
          <Link
            href="/internal/moderation"
            className="block bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200 p-5 hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-amber-500 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-amber-900">
                    {modStats.pendingReports} Pending Report{modStats.pendingReports !== 1 ? 's' : ''}
                  </h3>
                  <p className="text-xs text-amber-600 mt-0.5">
                    {modStats.suspendedUsers} suspended user{modStats.suspendedUsers !== 1 ? 's' : ''} · {modStats.totalActionsToday} actions today
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        )}

        {/* Recent Users */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
                <Users className="w-4 h-4 text-slate-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Users
              </h2>
            </div>
            <Link
              href="/internal/users"
              className="text-sm font-medium text-purple-600 hover:text-purple-700 flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingUsers ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : recentUsers.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Handle</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-900">
                        @{user.handle}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {user.name || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {user.isSuspended ? (
                          <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-red-50 text-red-700 rounded-full">
                            Suspended
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-green-50 text-green-700 rounded-full">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export async function getServerSideProps(context) {
  const { getServerSession } = await import('next-auth');
  const { authOptions } = await import('@/pages/api/auth/[...nextauth]');

  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session?.user?.id) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }

  const { db } = await import('@/lib/db');

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { email: true },
  });

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return {
      redirect: {
        destination: '/admin',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}
