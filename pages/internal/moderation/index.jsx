import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Trash2,
  MessageSquare,
  Clock,
  User,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const FILTER_TABS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'REVIEWED', label: 'Reviewed' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'DISMISSED', label: 'Dismissed' },
  { key: 'ALL', label: 'All' },
];

const STAT_CARDS = [
  {
    key: 'pendingReports',
    label: 'Pending Reports',
    icon: AlertTriangle,
    gradient: 'from-amber-50 to-amber-100/50',
    border: 'border-amber-100',
    iconBg: 'bg-amber-500',
    textColor: 'text-amber-600',
  },
  {
    key: 'resolvedToday',
    label: 'Resolved Today',
    icon: CheckCircle,
    gradient: 'from-emerald-50 to-emerald-100/50',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-500',
    textColor: 'text-emerald-600',
  },
  {
    key: 'actionsToday',
    label: 'Actions Today',
    icon: Shield,
    gradient: 'from-blue-50 to-blue-100/50',
    border: 'border-blue-100',
    iconBg: 'bg-blue-500',
    textColor: 'text-blue-600',
  },
  {
    key: 'suspendedUsers',
    label: 'Suspended Users',
    icon: XCircle,
    gradient: 'from-red-50 to-red-100/50',
    border: 'border-red-100',
    iconBg: 'bg-red-500',
    textColor: 'text-red-600',
  },
];

function relativeDate(dateStr) {
  if (!dateStr) return '—';
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffDay > 30) {
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  if (diffDay >= 1) return `${diffDay}d ago`;
  if (diffHr >= 1) return `${diffHr}h ago`;
  if (diffMin >= 1) return `${diffMin}m ago`;
  return 'just now';
}

function truncate(str, max = 120) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
}

function statusBadge(status) {
  const map = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    REVIEWED: 'bg-blue-50 text-blue-700 border-blue-200',
    RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    DISMISSED: 'bg-gray-50 text-gray-500 border-gray-200',
  };
  return map[status] || 'bg-gray-50 text-gray-500 border-gray-200';
}

function ResolutionModal({ isOpen, onClose, onConfirm, actionLabel, loading }) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) setNote('');
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {actionLabel} Report
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Add an optional note explaining this action.
        </p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Resolution note (optional)..."
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-300 resize-none"
        />
        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(note)}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ModerationPage() {
  const [stats, setStats] = useState({});
  const [loadingStats, setLoadingStats] = useState(true);

  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalReports, setTotalReports] = useState(0);

  const [actions, setActions] = useState([]);
  const [loadingActions, setLoadingActions] = useState(true);

  const [modal, setModal] = useState({ open: false, reportId: null, action: null });
  const [actionLoading, setActionLoading] = useState(false);
  const [deletingShout, setDeletingShout] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await axios.get('/api/internal/moderation/stats');
      setStats(res.data);
    } catch {
      toast.error('Failed to load stats');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchReports = useCallback(async () => {
    setLoadingReports(true);
    try {
      const params = { page, limit: 10 };
      if (filter !== 'ALL') params.status = filter;
      const res = await axios.get('/api/internal/moderation/reports', { params });
      setReports(res.data.reports || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalReports(res.data.total || 0);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoadingReports(false);
    }
  }, [filter, page]);

  const fetchActions = useCallback(async () => {
    setLoadingActions(true);
    try {
      const res = await axios.get('/api/internal/moderation/actions', {
        params: { limit: 10 },
      });
      setActions(res.data.actions || []);
    } catch {
      console.error('Failed to load actions');
    } finally {
      setLoadingActions(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchActions();
  }, [fetchStats, fetchActions]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleFilterChange = (key) => {
    setFilter(key);
    setPage(1);
  };

  const openModal = (reportId, action) => {
    setModal({ open: true, reportId, action });
  };

  const handleResolveOrDismiss = async (note) => {
    setActionLoading(true);
    try {
      await axios.patch(`/api/internal/moderation/reports/${modal.reportId}`, {
        status: modal.action,
        note,
      });
      toast.success(`Report ${modal.action === 'RESOLVED' ? 'resolved' : 'dismissed'}`);
      setModal({ open: false, reportId: null, action: null });
      fetchReports();
      fetchStats();
      fetchActions();
    } catch {
      toast.error('Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteShout = async (report) => {
    if (!confirm('Delete this shout permanently? This cannot be undone.')) return;
    setDeletingShout(report.shoutId);
    try {
      await axios.delete(`/api/internal/moderate/shouts/${report.shoutId}`);
      await axios.patch(`/api/internal/moderation/reports/${report.id}`, {
        status: 'RESOLVED',
        note: 'Shout deleted by moderator',
      });
      toast.success('Shout deleted and report resolved');
      fetchReports();
      fetchStats();
      fetchActions();
    } catch {
      toast.error('Failed to delete shout');
    } finally {
      setDeletingShout(null);
    }
  };

  return (
    <AdminLayout title="Moderation">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Moderation</h1>
          <p className="text-sm text-gray-500 mt-1">
            Review reports, take action, and keep the community safe.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((card) => {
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

        {/* Reports Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Reports Queue
                  </h2>
                  <p className="text-xs text-gray-500">
                    {totalReports} report{totalReports !== 1 ? 's' : ''} {filter !== 'ALL' ? `(${filter.toLowerCase()})` : 'total'}
                  </p>
                </div>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-gray-100/80 rounded-xl p-1">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleFilterChange(tab.key)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    filter === tab.key
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Report Cards */}
          {loadingReports ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : reports.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm font-medium text-gray-900 mb-1">
                No reports found
              </p>
              <p className="text-xs text-gray-500">
                {filter === 'PENDING'
                  ? 'The queue is clear — nice work!'
                  : `No ${filter.toLowerCase()} reports to show.`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="p-5 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-3">
                      {/* Reporter & Timestamp */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                            <User className="w-3 h-3 text-purple-600" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {report.reporter?.name || 'Unknown'}
                          </span>
                          {report.reporter?.handle && (
                            <span className="text-xs text-gray-400">
                              @{report.reporter.handle}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {relativeDate(report.createdAt)}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border ${statusBadge(report.status)}`}
                        >
                          {report.status}
                        </span>
                      </div>

                      {/* Reported Content */}
                      {report.shout && (
                        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {truncate(report.shout.content)}
                          </p>
                          {report.shout.owner && (
                            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100">
                              <span className="text-xs text-gray-500">
                                Posted by
                              </span>
                              <Link
                                href={`/internal/users/${report.shout.owner.id}`}
                                className="text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors"
                              >
                                {report.shout.owner.name || 'Unknown'}{' '}
                                {report.shout.owner.handle && (
                                  <span className="text-gray-400">
                                    @{report.shout.owner.handle}
                                  </span>
                                )}
                              </Link>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Reason */}
                      {report.reason && (
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                          <p className="text-sm text-gray-600">
                            <span className="font-medium text-gray-700">Reason:</span>{' '}
                            {report.reason}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 shrink-0">
                      {report.shout?.owner?.id && (
                        <Link
                          href={`/internal/users/${report.shout.owner.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          View User
                        </Link>
                      )}
                      {report.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => openModal(report.id, 'RESOLVED')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                          >
                            <CheckCircle className="w-3 h-3" />
                            Resolve
                          </button>
                          <button
                            onClick={() => openModal(report.id, 'DISMISSED')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <XCircle className="w-3 h-3" />
                            Dismiss
                          </button>
                          {report.shoutId && (
                            <button
                              onClick={() => handleDeleteShout(report)}
                              disabled={deletingShout === report.shoutId}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                            >
                              {deletingShout === report.shoutId ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              Delete Shout
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Recent Actions Timeline */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">
                <Shield className="w-4 h-4 text-slate-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Actions
              </h2>
            </div>
            <span className="text-sm text-gray-400 cursor-default">
              View full audit log
            </span>
          </div>

          {loadingActions ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : actions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-500">No recent actions.</p>
            </div>
          ) : (
            <div className="p-5">
              <div className="relative">
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-gray-200" />
                <div className="space-y-4">
                  {actions.map((action, idx) => (
                    <div key={action.id || idx} className="flex items-start gap-4 relative">
                      <div className="w-[31px] flex items-center justify-center shrink-0 z-10">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            action.action === 'DELETE'
                              ? 'bg-red-400'
                              : action.action === 'RESOLVE'
                                ? 'bg-emerald-400'
                                : action.action === 'DISMISS'
                                  ? 'bg-gray-400'
                                  : 'bg-blue-400'
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0 pb-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">
                            {action.moderator?.name || 'System'}
                          </span>{' '}
                          <span className="text-gray-500">
                            {action.action?.toLowerCase()}{' '}
                            {action.targetType?.toLowerCase()}
                          </span>
                          {action.targetId && (
                            <span className="text-gray-400 text-xs ml-1">
                              #{action.targetId.slice(0, 8)}
                            </span>
                          )}
                        </p>
                        {action.details && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {typeof action.details === 'string'
                              ? truncate(action.details, 80)
                              : truncate(JSON.stringify(action.details), 80)}
                          </p>
                        )}
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {relativeDate(action.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Resolution Modal */}
      <ResolutionModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, reportId: null, action: null })}
        onConfirm={handleResolveOrDismiss}
        actionLabel={modal.action === 'RESOLVED' ? 'Resolve' : 'Dismiss'}
        loading={actionLoading}
      />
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
