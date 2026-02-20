import { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Mail, Search, User, CheckCircle, Loader2, X } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function EmailChangePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newEmail, setNewEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const debouncedQuery = useDebounce(query, 300);

  const searchUsers = useCallback(async (term) => {
    if (!term || term.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await axios.get(`/api/internal/search?q=${encodeURIComponent(term)}`);
      const data = Array.isArray(res.data) ? res.data : res.data.results || [];
      setResults(data);
      setShowDropdown(true);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    searchUsers(debouncedQuery);
  }, [debouncedQuery, searchUsers]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function selectUser(user) {
    setSelectedUser(user);
    setQuery('');
    setResults([]);
    setShowDropdown(false);
    setNewEmail('');
    setSuccess(false);
  }

  function clearSelection() {
    setSelectedUser(null);
    setNewEmail('');
    setSuccess(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedUser || !newEmail) return;

    if (newEmail.toLowerCase() === selectedUser.email?.toLowerCase()) {
      toast.error('New email is the same as the current email');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/internal/change-email', {
        userId: selectedUser.id,
        newEmail,
      });
      toast.success(`Email updated for @${selectedUser.handle}`);
      setSuccess(true);
      setSelectedUser((prev) => ({ ...prev, email: newEmail }));
      setNewEmail('');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to change email';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminLayout title="Change User Email">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Change User Email</h1>
          <p className="text-sm text-gray-500 mt-1">
            Search for a user by handle, email, or name, then update their email address.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          {/* User Search */}
          <div className="p-5 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Find User
            </label>

            {selectedUser ? (
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">
                        {selectedUser.name || 'No name'}
                      </p>
                      <p className="text-xs text-gray-500">@{selectedUser.handle}</p>
                    </div>
                  </div>
                  <button
                    onClick={clearSelection}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Clear selection"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400 block">Email</span>
                    <span className="text-gray-700 font-medium truncate block">
                      {selectedUser.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">User ID</span>
                    <span className="text-gray-700 font-mono truncate block">
                      {selectedUser.id}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => results.length > 0 && setShowDropdown(true)}
                    placeholder="Search by handle, email, or name..."
                    className="w-full h-10 pl-9 pr-9 text-sm bg-white border border-gray-200 rounded-xl focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400"
                  />
                  {searching && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" />
                  )}
                </div>

                {showDropdown && results.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
                    {results.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => selectUser(user)}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
                      >
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {user.name || 'No name'}
                            <span className="text-gray-400 font-normal ml-1.5">
                              @{user.handle}
                            </span>
                          </p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {showDropdown && !searching && query.length >= 2 && results.length === 0 && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg p-4 text-center">
                    <p className="text-sm text-gray-500">No users found</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Email Change Form */}
          {selectedUser && (
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Current Email
                </label>
                <div className="flex items-center gap-2 h-10 px-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-500">
                  <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className="truncate">{selectedUser.email}</span>
                </div>
              </div>

              <div>
                <label htmlFor="newEmail" className="block text-sm font-medium text-gray-700 mb-1.5">
                  New Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    id="newEmail"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => {
                      setNewEmail(e.target.value);
                      setSuccess(false);
                    }}
                    placeholder="new@example.com"
                    className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-gray-200 rounded-xl focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>

              {success && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Email updated successfully.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !newEmail}
                className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Email'
                )}
              </button>
            </form>
          )}

          {!selectedUser && (
            <div className="p-8 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Search className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500">
                Search for a user above to change their email address.
              </p>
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
