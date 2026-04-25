import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldOff,
  ShieldCheck,
  Loader2,
  Users,
  X,
} from 'lucide-react';

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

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

export default function UsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('all');
  const [plan, setPlan] = useState('all');
  const [staffOnly, setStaffOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const [suspendingId, setSuspendingId] = useState(null);

  const limit = 10;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit,
        sort,
        status,
        plan,
      };
      if (staffOnly) params.staff = 'true';

      const { data } = await axios.get('/api/internal/users', { params });
      setUsers(data.users);
      setTotalUsers(data.totalUsers);
      setTotalPages(data.totalPages);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [currentPage, sort, status, plan, staffOnly]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [status, plan, staffOnly, sort]);

  // Search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const { data } = await axios.get('/api/internal/search', {
          params: { q: searchQuery.trim() },
        });
        const results = Array.isArray(data) ? data : data.results || [];
        setSearchResults(results);
        setSearchOpen(results.length > 0);
      } catch {
        setSearchResults([]);
        setSearchOpen(false);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleToggleSuspend(user) {
    const newSuspended = !user.isSuspended;
    setSuspendingId(user.id);
    try {
      await axios.post(`/api/internal/suspend/${user.id}`, {
        suspended: newSuspended,
        ...(newSuspended ? { reason: 'Suspended by admin' } : {}),
      });
      toast.success(newSuspended ? 'User suspended' : 'User unsuspended');
      fetchUsers();
    } catch {
      toast.error('Failed to update suspension status');
    } finally {
      setSuspendingId(null);
    }
  }

  const startIdx = (currentPage - 1) * limit + 1;
  const endIdx = Math.min(currentPage * limit, totalUsers);

  return (
    <AdminLayout title="Users">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage and monitor all registered users
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium">
              <Users size={15} />
              {totalUsers.toLocaleString()} users
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div ref={searchRef} className="relative">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, handle, or email..."
              className="w-full h-11 pl-10 pr-10 text-sm bg-white border border-gray-200 rounded-xl focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setSearchOpen(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
            {searchLoading && (
              <Loader2
                size={16}
                className="absolute right-10 top-1/2 -translate-y-1/2 text-purple-500 animate-spin"
              />
            )}
          </div>

          {/* Search dropdown */}
          {searchOpen && searchResults.length > 0 && (
            <div className="absolute z-50 top-full mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
              {searchResults.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    router.push(`/internal/users/${u.id}`);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-b-0"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-semibold shrink-0">
                    {getInitials(u.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {u.name || 'Unnamed'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      @{u.handle}
                      {u.email ? ` · ${u.email}` : ''}
                    </p>
                  </div>
                  {u.isPro && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700">
                      PRO
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3">
          {/* Status */}
          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="appearance-none h-9 pl-3 pr-8 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* Plan */}
          <div className="relative">
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="appearance-none h-9 pl-3 pr-8 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all cursor-pointer"
            >
              <option value="all">All Plans</option>
              <option value="pro">PRO</option>
              <option value="free">Free</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* Staff toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={staffOnly}
              onChange={(e) => setStaffOnly(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-600">Staff only</span>
          </label>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-200" />

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none h-9 pl-3 pr-8 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name A-Z</option>
              <option value="lastActive">Last Active</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* Results count — pushed to the right */}
          <p className="ml-auto text-sm text-gray-500">
            {totalUsers > 0
              ? `Showing ${startIdx}–${endIdx} of ${totalUsers.toLocaleString()} users`
              : 'No users found'}
          </p>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="text-purple-500 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-20">
              <Users size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-sm text-gray-500">No users match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    <th className="text-left font-medium text-gray-500 px-5 py-3">
                      User
                    </th>
                    <th className="text-left font-medium text-gray-500 px-5 py-3">
                      Email
                    </th>
                    <th className="text-left font-medium text-gray-500 px-5 py-3">
                      Status
                    </th>
                    <th className="text-left font-medium text-gray-500 px-5 py-3">
                      Plan
                    </th>
                    <th className="text-left font-medium text-gray-500 px-5 py-3">
                      Joined
                    </th>
                    <th className="text-right font-medium text-gray-500 px-5 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      {/* User */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-semibold shrink-0">
                            {getInitials(u.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {u.name || 'Unnamed'}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                              @{u.handle}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-3.5 text-gray-600 truncate max-w-[200px]">
                        {u.email || '—'}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5">
                        {u.isSuspended ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100">
                            Suspended
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-100">
                            Active
                          </span>
                        )}
                      </td>

                      {/* Plan */}
                      <td className="px-5 py-3.5">
                        {u.isPro ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-700">
                            PRO
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Free</span>
                        )}
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                        {relativeDate(u.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/internal/users/${u.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            <Eye size={13} />
                            View
                          </Link>
                          <button
                            onClick={() => handleToggleSuspend(u)}
                            disabled={suspendingId === u.id}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-50 ${
                              u.isSuspended
                                ? 'text-green-700 bg-green-50 hover:bg-green-100 border border-green-200'
                                : 'text-red-700 bg-red-50 hover:bg-red-100 border border-red-200'
                            }`}
                          >
                            {suspendingId === u.id ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : u.isSuspended ? (
                              <ShieldCheck size={13} />
                            ) : (
                              <ShieldOff size={13} />
                            )}
                            {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-5 py-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <p className="text-sm text-gray-500">
              Page{' '}
              <span className="font-semibold text-gray-900">{currentPage}</span>{' '}
              of{' '}
              <span className="font-semibold text-gray-900">{totalPages}</span>
            </p>

            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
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
