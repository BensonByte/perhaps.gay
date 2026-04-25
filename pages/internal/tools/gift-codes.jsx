import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Gift,
  Plus,
  RefreshCw,
  Copy,
  Trash2,
  XCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'redeemed', label: 'Redeemed' },
];

const PER_PAGE_OPTIONS = [10, 25, 50, 100];

export default function GiftCodesPage() {
  const [giftCodes, setGiftCodes] = useState([]);
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filter, setFilter] = useState('all');
  const [perPage, setPerPage] = useState(25);
  const [page, setPage] = useState(1);

  const fetchGiftCodes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/internal/gift-codes');
      setGiftCodes(res.data);
    } catch {
      toast.error('Failed to load gift codes');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDomain = useCallback(async () => {
    try {
      const res = await axios.get('/api/internal/domain');
      setDomain(res.data.domain);
    } catch {
      // silently fail — AdminLayout also fetches domain
    }
  }, []);

  useEffect(() => {
    fetchGiftCodes();
    fetchDomain();
  }, [fetchGiftCodes, fetchDomain]);

  const filteredCodes = giftCodes.filter((code) => {
    if (filter === 'active') return !code.isRedeemed;
    if (filter === 'redeemed') return code.isRedeemed;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCodes.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginatedCodes = filteredCodes.slice(
    (safePage - 1) * perPage,
    safePage * perPage
  );

  const totalCount = giftCodes.length;
  const activeCount = giftCodes.filter((c) => !c.isRedeemed).length;
  const redeemedCount = giftCodes.filter((c) => c.isRedeemed).length;

  useEffect(() => {
    setPage(1);
  }, [filter, perPage]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await axios.post('/api/internal/gift-codes');
      toast.success('Gift code generated');
      await fetchGiftCodes();
    } catch {
      toast.error('Failed to generate gift code');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await axios.post(`/api/internal/gift-codes/${id}/deactivate`);
      toast.success('Gift code deactivated');
      await fetchGiftCodes();
    } catch {
      toast.error('Failed to deactivate gift code');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/internal/gift-codes/${id}`);
      toast.success('Gift code deleted');
      await fetchGiftCodes();
    } catch {
      toast.error('Failed to delete gift code');
    }
  };

  const handleCopyLink = (code) => {
    const link = `${domain}/onboarding/gift?code=${code}`;
    navigator.clipboard.writeText(link);
    toast.success('Gift link copied');
  };

  const statCards = [
    {
      label: 'Total Codes',
      value: totalCount,
      gradient: 'from-slate-50 to-slate-100/50',
      border: 'border-slate-100',
      iconBg: 'bg-slate-500',
      textColor: 'text-slate-600',
    },
    {
      label: 'Active',
      value: activeCount,
      gradient: 'from-emerald-50 to-emerald-100/50',
      border: 'border-emerald-100',
      iconBg: 'bg-emerald-500',
      textColor: 'text-emerald-600',
    },
    {
      label: 'Redeemed',
      value: redeemedCount,
      gradient: 'from-purple-50 to-purple-100/50',
      border: 'border-purple-100',
      iconBg: 'bg-purple-500',
      textColor: 'text-purple-600',
    },
  ];

  return (
    <AdminLayout title="Gift Codes">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gift Codes</h1>
          <p className="text-sm text-gray-500 mt-1">
            Generate and manage gift codes for PRO upgrades.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-5 border ${card.border}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-10 h-10 ${card.iconBg} rounded-xl flex items-center justify-center`}
                >
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <span className={`text-sm font-medium ${card.textColor}`}>
                  {card.label}
                </span>
              </div>
              {loading ? (
                <div className="flex items-center gap-2 h-9">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                </div>
              ) : (
                <p className="text-3xl font-bold text-gray-900">
                  {card.value.toLocaleString()}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Generate Code
            </button>
            <button
              onClick={fetchGiftCodes}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-10 px-3 text-sm border border-gray-200 rounded-xl bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-gray-300 transition-colors"
            >
              {FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={perPage}
              onChange={(e) => setPerPage(Number(e.target.value))}
              className="h-10 px-3 text-sm border border-gray-200 rounded-xl bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-gray-300 transition-colors"
            >
              {PER_PAGE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : paginatedCodes.length === 0 ? (
            <div className="py-16 text-center">
              <Gift className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">
                {filter === 'all'
                  ? 'No gift codes yet. Generate one to get started.'
                  : `No ${filter} gift codes found.`}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5">Redeemed By</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedCodes.map((gc) => (
                    <tr
                      key={gc.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm font-mono font-medium text-gray-900">
                        {gc.code}
                      </td>
                      <td className="px-5 py-3.5">
                        {gc.isRedeemed ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-medium bg-purple-50 text-purple-700 rounded-full">
                            Redeemed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {new Date(gc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {gc.redeemedBy ? (
                          <span>
                            {gc.redeemedBy.name || '—'}{' '}
                            <span className="text-gray-400">
                              @{gc.redeemedBy.handle}
                            </span>
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleCopyLink(gc.code)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Copy gift link"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          {gc.isRedeemed ? (
                            <button
                              onClick={() => handleDelete(gc.id)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete code"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleDeactivate(gc.id)}
                              className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                              title="Deactivate code"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredCodes.length > perPage && (
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Showing{' '}
                <span className="font-medium text-gray-700">
                  {(safePage - 1) * perPage + 1}
                </span>
                –
                <span className="font-medium text-gray-700">
                  {Math.min(safePage * perPage, filteredCodes.length)}
                </span>{' '}
                of{' '}
                <span className="font-medium text-gray-700">
                  {filteredCodes.length}
                </span>
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      onClick={() => setPage(num)}
                      className={`min-w-[36px] h-9 px-2 text-sm rounded-lg transition-colors ${
                        num === safePage
                          ? 'bg-gray-900 text-white font-medium'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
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
