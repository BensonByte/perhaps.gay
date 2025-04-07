import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import { ADMIN_EMAILS } from '@/utils/constants';

export default function InternalAdmin() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [searchHandle, setSearchHandle] = useState('');
  const [userResults, setUserResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [alertType, setAlertType] = useState('info');
  const [alertMessage, setAlertMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [userShouts, setUserShouts] = useState([]);
  const [userLinks, setUserLinks] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [domain, setDomain] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`/api/internal/users?page=${currentPage}`);
        setUsers(response.data.users);
        setTotalUsers(response.data.totalUsers);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        toast.error('Failed to fetch users');
      }
    };

    fetchUsers();
  }, [currentPage]);

  useEffect(() => {
    const fetchDomain = async () => {
      try {
        const response = await axios.get('/api/internal/domain');
        setDomain(response.data.domain);
      } catch (error) {
        toast.error('Failed to fetch domain');
      }
    };

    fetchDomain();
  }, []);

  // Show loading state while session is being fetched
  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
        </div>
      </Layout>
    );
  }

  // Show access denied if not an admin
  if (!session?.user?.email || !ADMIN_EMAILS.includes(session.user.email)) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to view this page.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const searchUser = async (e) => {
    e.preventDefault();
    if (!searchHandle.trim()) return;

    setLoading(true);
    try {
      const response = await axios.get(`/api/internal/search?handle=${searchHandle}`);
      setUserResults(response.data);
      
      // Fetch user's shouts and links
      const shoutsRes = await axios.get(`/api/internal/users/${response.data.id}/shouts`);
      const linksRes = await axios.get(`/api/internal/users/${response.data.id}/links`);
      setUserShouts(shoutsRes.data);
      setUserLinks(linksRes.data);
    } catch (error) {
      toast.error('User not found');
      setUserResults(null);
      setUserShouts([]);
      setUserLinks([]);
    } finally {
      setLoading(false);
    }
  };

  const editUser = (userId) => {
    router.push(`/internal/edit/${userId}`);
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    if (!alertMessage.trim()) {
      toast.error('Message is required');
      return;
    }

    setIsSending(true);
    try {
      const response = await axios.post('/api/internal/broadcast', {
        type: alertType,
        message: alertMessage
      });
      
      toast.success(response.data.message);
      setAlertMessage('');
      setAlertType('info');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send broadcast');
    } finally {
      setIsSending(false);
    }
  };

  const deleteShout = async (shoutId) => {
    if (!confirm('Are you sure you want to delete this shout?')) return;
    
    setIsDeleting(true);
    try {
      await axios.delete(`/api/internal/moderate/shouts/${shoutId}`);
      toast.success('Shout deleted successfully');
      // Update the shouts list
      setUserShouts(prev => prev.filter(shout => shout.id !== shoutId));
    } catch (error) {
      toast.error('Failed to delete shout');
    } finally {
      setIsDeleting(false);
    }
  };

  const deleteLink = async (linkId) => {
    if (!confirm('Are you sure you want to delete this link?')) return;
    
    setIsDeleting(true);
    try {
      await axios.delete(`/api/internal/moderate/links/${linkId}`);
      toast.success('Link deleted successfully');
      // Update the links list
      setUserLinks(prev => prev.filter(link => link.id !== linkId));
    } catch (error) {
      toast.error('Failed to delete link');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Internal Admin | {domain}</title>
      </Head>
      <Layout>
        <div className="min-h-screen bg-gray-50 overflow-auto">
          <div className="max-w-4xl mx-auto px-4 py-8 pb-16">
            <div className="bg-white rounded-2xl border p-6 mb-8">
              <h1 className="text-2xl font-bold mb-6">Internal Admin Panel</h1>
              
              {/* Admin Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
                <p className="text-blue-800">
                  Logged in as: <span className="font-semibold">{session.user.handle} - {session.user.name}</span>
                </p>
                <p className="text-blue-800 mt-2">
                  Total Users: <span className="font-semibold">{totalUsers}</span>
                </p>
              </div>

              {/* Broadcast Message Section */}
              <div className="border rounded-xl p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Send Message to All Users</h2>
                <form onSubmit={sendBroadcast} className="space-y-4">
                  <div>
                    <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                      Message Type
                    </label>
                    <select
                      id="type"
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border-2 ${
                        isSending ? 'bg-gray-100 cursor-not-allowed' : 'bg-gray-50'
                      }`}
                      disabled={isSending}
                    >
                      <option value="info">Information</option>
                      <option value="warning">Warning</option>
                      <option value="violation">Policy Violation</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                      Message
                    </label>
                    <textarea
                      id="message"
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      placeholder="Enter your message to all users"
                      className={`w-full px-4 py-2 rounded-lg border-2 min-h-[100px] ${
                        isSending ? 'bg-gray-100 cursor-not-allowed' : 'bg-gray-50'
                      }`}
                      maxLength={500}
                      disabled={isSending}
                    />
                    <div className="mt-1 text-sm text-gray-500">
                      {500 - alertMessage.length} characters remaining
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSending || !alertMessage.trim()}
                    className={`w-full px-4 py-2 text-white rounded-lg transition-colors ${
                      isSending || !alertMessage.trim()
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {isSending ? 'Sending...' : 'Send Broadcast'}
                  </button>
                </form>
              </div>

              {/* Search Form */}
              <form onSubmit={searchUser} className="mb-8">
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={searchHandle}
                    onChange={(e) => setSearchHandle(e.target.value)}
                    placeholder="Enter user handle"
                    className="flex-1 px-4 py-2 rounded-lg border-2 bg-gray-50"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </form>

              {/* Search Results */}
              {userResults && (
                <div className="space-y-6">
                  <div className="border rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-semibold">
                          {userResults.name || userResults.handle}
                        </h2>
                        <div className="flex items-center gap-2">
                          <p className="text-gray-600">@{userResults.handle}</p>
                          {userResults.isSuspended && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-sm rounded-full">
                              Suspended
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => editUser(userResults.id)}
                        className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                      >
                        Edit User
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-medium">{userResults.email || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Created</p>
                        <p className="font-medium">
                          {new Date(userResults.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Pro Status</p>
                        <p className="font-medium">
                          {userResults.isPro ? 'Pro User' : 'Free User'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Account Status</p>
                        <p className="font-medium">
                          {userResults.isSuspended ? (
                            <span className="text-red-600">Suspended</span>
                          ) : (
                            <span className="text-green-600">Active</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* User's Shouts */}
                  {userShouts.length > 0 && (
                    <div className="border rounded-xl p-6">
                      <h3 className="text-lg font-semibold mb-4">User's Shouts</h3>
                      <div className="space-y-4">
                        {userShouts.map((shout) => (
                          <div key={shout.id} className="bg-gray-50 rounded-lg p-4 flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <p className="text-sm text-gray-600">
                                  {new Date(shout.createdAt).toLocaleDateString()}
                                </p>
                                <p className="text-sm text-gray-600">•</p>
                                <p className="text-sm text-gray-600">
                                  {shout.likes} likes
                                </p>
                              </div>
                              <p className="text-gray-900">{shout.content}</p>
                            </div>
                            <button
                              onClick={() => deleteShout(shout.id)}
                              disabled={isDeleting}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* User's Links */}
                  {userLinks.length > 0 && (
                    <div className="border rounded-xl p-6">
                      <h3 className="text-lg font-semibold mb-4">User's Links</h3>
                      <div className="space-y-4">
                        {userLinks.map((link) => (
                          <div key={link.id} className="bg-gray-50 rounded-lg p-4 flex items-start justify-between">
                            <div className="space-y-2">
                              <p className="font-medium text-gray-900">{link.title}</p>
                              <p className="text-sm text-gray-600">{link.url}</p>
                              <div className="flex items-center gap-2">
                                <p className="text-xs text-gray-500">
                                  {link.clicks} clicks
                                </p>
                                <p className="text-xs text-gray-500">•</p>
                                <p className="text-xs text-gray-500">
                                  Order: {link.order}
                                </p>
                                {link.archived && (
                                  <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                                    Archived
                                  </span>
                                )}
                                {link.isSocial && (
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Social
                                  </span>
                                )}
                                {link.isFeatured && (
                                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                                    Featured
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500">
                                Created: {new Date(link.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <button
                              onClick={() => deleteLink(link.id)}
                              disabled={isDeleting}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* All Users List */}
              <div className="border rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4">All Users</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Handle</th>
                        <th className="text-left py-2">Name</th>
                        <th className="text-left py-2">Status</th>
                        <th className="text-left py-2">Created</th>
                        <th className="text-left py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-2">@{user.handle}</td>
                          <td className="py-2">{user.name || 'N/A'}</td>
                          <td className="py-2">
                            {user.isSuspended ? (
                              <span className="text-red-600">Suspended</span>
                            ) : (
                              <span className="text-green-600">Active</span>
                            )}
                          </td>
                          <td className="py-2">{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td className="py-2">
                            <button
                              onClick={() => editUser(user.id)}
                              className="px-3 py-1 bg-slate-900 text-white text-sm rounded hover:bg-slate-800"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                <div className="flex justify-between items-center mt-4">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-slate-900 text-white rounded disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 bg-slate-900 text-white rounded disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}