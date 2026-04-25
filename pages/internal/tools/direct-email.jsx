import { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Mail, Search, User, Send, Loader2, X } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';

const MAX_MESSAGE_LENGTH = 5000;

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function DirectEmailPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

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
  }

  function clearSelection() {
    setSelectedUser(null);
    setSubject('');
    setMessage('');
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!selectedUser || !subject.trim() || !message.trim()) return;

    setSending(true);
    try {
      await axios.post('/api/internal/send-direct-email', {
        userId: selectedUser.id,
        subject: subject.trim(),
        message: message.trim(),
      });
      toast.success(`Email sent to @${selectedUser.handle}`);
      setSubject('');
      setMessage('');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to send email';
      toast.error(msg);
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminLayout title="Send Email">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Send Direct Email</h1>
          <p className="text-sm text-gray-500 mt-1">
            Send a direct email to a user from the support team.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          {/* User Search */}
          <div className="p-5 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recipient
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

          {/* Email Form */}
          {selectedUser && (
            <form onSubmit={handleSend} className="p-5 space-y-4">
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Subject
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    id="subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Email subject line..."
                    className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-gray-200 rounded-xl focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <span className={`text-xs ${message.length > MAX_MESSAGE_LENGTH ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                    {message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="message"
                  required
                  rows={8}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Write your message here..."
                  className="w-full px-3 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400 resize-y min-h-[120px]"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Line breaks will be preserved in the email. A support team footer is added automatically.
                </p>
              </div>

              <button
                type="submit"
                disabled={sending || !subject.trim() || !message.trim()}
                className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Email
                  </>
                )}
              </button>
            </form>
          )}

          {!selectedUser && (
            <div className="p-8 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500">
                Search for a user above to send them a direct email.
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
