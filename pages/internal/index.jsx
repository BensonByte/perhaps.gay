import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import Link from 'next/link';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Gift,
  Plus,
  RefreshCw,
  Shield,
  Users,
  Search,
  Settings,
  Bell,
  LogOut,
  ChevronDown,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';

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
  const [isClearing, setIsClearing] = useState(false);
  const [userShouts, setUserShouts] = useState([]);
  const [userLinks, setUserLinks] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [domain, setDomain] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);
  const [giftCodes, setGiftCodes] = useState([]);
  const [filteredGiftCodes, setFilteredGiftCodes] = useState([]);
  const [isLoadingGifts, setIsLoadingGifts] = useState(false);
  const [isGeneratingGift, setIsGeneratingGift] = useState(false);
  const [giftCodeFilter, setGiftCodeFilter] = useState('all');
  const [giftCodesPerPage, setGiftCodesPerPage] = useState(10);
  const [giftCodesPage, setGiftCodesPage] = useState(1);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [emailChangeData, setEmailChangeData] = useState({
    userId: '',
    newEmail: '',
  });

  // Maintenance Banner States
  const [maintenanceBanner, setMaintenanceBanner] = useState({
    isActive: false,
    message:
      'Scheduled maintenance in progress. Some features may be unavailable.',
    type: 'info',
    startTime: '',
    endTime: '',
    customBgColor: '',
    customTextColor: '',
    customBorderColor: '',
    isBold: false,
    isFullWidth: false,
  });
  const [updatingBanner, setUpdatingBanner] = useState(false);

  // Verify admin status
  useEffect(() => {
    const verifyAdmin = async () => {
      if (!session?.user?.id) return;

      try {
        const response = await axios.get('/api/internal/verify-admin');
        setIsAdmin(response.data.isAdmin);
        setAdminVerified(true);

        if (!response.data.isAdmin) {
          toast.error('You do not have admin privileges');
        }
      } catch (error) {
        console.error('Admin verification failed:', error);
        setIsAdmin(false);
        setAdminVerified(true);
        toast.error('Admin verification failed');
      }
    };

    verifyAdmin();
  }, [session]);

  useEffect(() => {
    // Only fetch if user is verified as admin
    if (!isAdmin || !adminVerified) return;

    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          `/api/internal/users?page=${currentPage}`
        );
        setUsers(response.data.users);
        setTotalUsers(response.data.totalUsers);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        toast.error('Failed to fetch users');
      }
    };

    fetchUsers();
  }, [currentPage, isAdmin, adminVerified]);

  // Fetch gift codes
  useEffect(() => {
    if (!isAdmin || !adminVerified) return;

    const fetchGiftCodes = async () => {
      setIsLoadingGifts(true);
      try {
        const response = await axios.get('/api/internal/gift-codes');
        setGiftCodes(response.data);
      } catch (error) {
        console.error('Error fetching gift codes:', error);
        toast.error('Failed to fetch gift codes');
      } finally {
        setIsLoadingGifts(false);
      }
    };

    fetchGiftCodes();
  }, [isAdmin, adminVerified]);

  const generateGiftCode = async () => {
    setIsGeneratingGift(true);
    try {
      const response = await axios.post('/api/internal/gift-codes');
      setGiftCodes((prev) => [...response.data, ...prev]);
      toast.success('Gift code generated successfully');
    } catch (error) {
      console.error('Error generating gift code:', error);
      toast.error('Failed to generate gift code');
    } finally {
      setIsGeneratingGift(false);
    }
  };

  useEffect(() => {
    // Only fetch if user is verified as admin
    if (!isAdmin || !adminVerified) return;

    const fetchDomain = async () => {
      try {
        const response = await axios.get('/api/internal/domain');
        setDomain(response.data.domain);
      } catch (error) {
        toast.error('Failed to fetch domain');
      }
    };

    fetchDomain();
  }, [isAdmin, adminVerified]);

  // Fetch Maintenance Banner settings
  useEffect(() => {
    // Only fetch if user is verified as admin
    if (!isAdmin || !adminVerified) return;

    const fetchMaintenanceBanner = async () => {
      console.log('Fetching maintenance banner settings for admin panel...');
      try {
        console.log('Making API call to /api/internal/maintenance-banner');
        const response = await axios.get('/api/internal/maintenance-banner');
        console.log('Banner settings received:', response.data);

        // Format dates for input fields if they exist
        const formattedData = {
          ...response.data,
          startTime: response.data.startTime
            ? new Date(response.data.startTime).toISOString().slice(0, 16)
            : '',
          endTime: response.data.endTime
            ? new Date(response.data.endTime).toISOString().slice(0, 16)
            : '',
        };

        setMaintenanceBanner(formattedData);
      } catch (error) {
        console.error('Failed to fetch maintenance banner settings:', error);
        console.error('Error details:', error.message, error.response?.data);
        toast.error('Failed to fetch maintenance banner settings');
      }
    };

    fetchMaintenanceBanner();
  }, [isAdmin, adminVerified]);

  const handleBannerChange = (e) => {
    const { name, value, type, checked } = e.target;
    setMaintenanceBanner({
      ...maintenanceBanner,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const updateMaintenanceBanner = async (e) => {
    e.preventDefault();
    setUpdatingBanner(true);

    try {
      await axios.post('/api/internal/maintenance-banner', maintenanceBanner);
      toast.success('Maintenance banner updated successfully');
    } catch (error) {
      toast.error('Failed to update maintenance banner');
    } finally {
      setUpdatingBanner(false);
    }
  };

  // Effect to filter gift codes based on selected filter
  useEffect(() => {
    if (!giftCodes.length) {
      setFilteredGiftCodes([]);
      return;
    }

    let filtered = [...giftCodes];

    // Apply status filter
    if (giftCodeFilter === 'active') {
      filtered = filtered.filter((code) => !code.isRedeemed);
    } else if (giftCodeFilter === 'redeemed') {
      filtered = filtered.filter((code) => code.isRedeemed);
    }

    setFilteredGiftCodes(filtered);
    // Reset to first page when filter changes
    setGiftCodesPage(1);
  }, [giftCodes, giftCodeFilter]);

  // Calculate paginated gift codes
  const paginatedGiftCodes = filteredGiftCodes.slice(
    (giftCodesPage - 1) * giftCodesPerPage,
    giftCodesPage * giftCodesPerPage
  );

  const totalGiftCodePages = Math.ceil(
    filteredGiftCodes.length / giftCodesPerPage
  );

  // Show loading state while session is being fetched or admin status is being verified
  if (status === 'loading' || !adminVerified) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
        </div>
      </Layout>
    );
  }

  // Show access denied if not an admin
  if (!isAdmin) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-2">
              Access Denied
            </h1>
            <p className="text-gray-600">
              You don't have permission to view this page.
            </p>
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
      const response = await axios.get(
        `/api/internal/search?handle=${searchHandle}`
      );
      setUserResults(response.data);

      // Fetch user's shouts and links
      const shoutsRes = await axios.get(
        `/api/internal/users/${response.data.id}/shouts`
      );
      const linksRes = await axios.get(
        `/api/internal/users/${response.data.id}/links`
      );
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
        message: alertMessage,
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

  const clearTestAlerts = async () => {
    if (
      !confirm(
        'Are you sure you want to clear all "test" alerts for all users?'
      )
    )
      return;

    setIsClearing(true);
    try {
      const response = await axios.post('/api/internal/clear-test-alerts');
      toast.success(`${response.data.count} test alerts cleared successfully`);
    } catch (error) {
      toast.error('Failed to clear test alerts');
    } finally {
      setIsClearing(false);
    }
  };

  const deleteShout = async (shoutId) => {
    if (!confirm('Are you sure you want to delete this shout?')) return;

    setIsDeleting(true);
    try {
      await axios.delete(`/api/internal/moderate/shouts/${shoutId}`);
      toast.success('Shout deleted successfully');
      // Update the shouts list
      setUserShouts((prev) => prev.filter((shout) => shout.id !== shoutId));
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
      setUserLinks((prev) => prev.filter((link) => link.id !== linkId));
    } catch (error) {
      toast.error('Failed to delete link');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    setIsChangingEmail(true);

    try {
      const response = await axios.post(
        '/api/internal/change-email',
        emailChangeData
      );
      toast.success(response.data.message);

      // Update the users list to reflect the change
      const updatedUsers = users.map((user) =>
        user.id === emailChangeData.userId
          ? { ...user, email: emailChangeData.newEmail }
          : user
      );
      setUsers(updatedUsers);

      // Reset the form
      setEmailChangeData({
        userId: '',
        newEmail: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to change email');
    } finally {
      setIsChangingEmail(false);
    }
  };

  // Calculate stats for dashboard
  const activeGiftCodes = giftCodes.filter((c) => !c.isRedeemed).length;
  const redeemedGiftCodes = giftCodes.filter((c) => c.isRedeemed).length;

  return (
    <Layout>
      <Head>
        <title>Admin Dashboard | {domain}</title>
      </Head>
      <div className="min-h-screen">
        {/* Page Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Admin Panel</h1>
                  <p className="text-xs text-gray-500">{domain}</p>
                </div>
              </div>

              {/* Section Nav - for jumping to sections on this page */}
              <nav className="hidden md:flex items-center gap-1">
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-3 py-1.5 text-sm font-medium text-purple-700 bg-purple-50 rounded-lg"
                >
                  Overview
                </button>
                <button
                  onClick={() =>
                    document.getElementById('users-section')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Users
                </button>
                <button
                  onClick={() =>
                    document.getElementById('gift-codes-section')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Gift Codes
                </button>
                <button
                  onClick={() =>
                    document.getElementById('broadcast-section')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Broadcast
                </button>
                <button
                  onClick={() => router.push('/internal/changelogs')}
                  className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Changelogs
                </button>
                <button
                  onClick={() => router.push('/internal/blog')}
                  className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Blog
                </button>
              </nav>
            </div>
          </div>
        </header>

        {/* Stats Overview */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Total Users */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-5 border border-blue-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-blue-600">
                    Total Users
                  </span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
              </div>

              {/* Active Gift Codes */}
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl p-5 border border-emerald-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <Gift className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-emerald-600">
                    Active Codes
                  </span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {activeGiftCodes}
                </p>
              </div>

              {/* Redeemed Codes */}
              <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl p-5 border border-purple-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-purple-600">
                    Redeemed
                  </span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {redeemedGiftCodes}
                </p>
              </div>

              {/* Banner Status */}
              <div
                className={`rounded-2xl p-5 border ${
                  maintenanceBanner.isActive
                    ? 'bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-100'
                    : 'bg-gradient-to-br from-gray-50 to-gray-100/50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      maintenanceBanner.isActive ? 'bg-amber-500' : 'bg-gray-400'
                    }`}
                  >
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      maintenanceBanner.isActive
                        ? 'text-amber-600'
                        : 'text-gray-500'
                    }`}
                  >
                    Banner
                  </span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                  {maintenanceBanner.isActive ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8 pb-16">
          {/* Quick Search */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <Search className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">
                Quick Search
              </h2>
            </div>
            <form onSubmit={searchUser} className="flex gap-4">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchHandle}
                  onChange={(e) => setSearchHandle(e.target.value)}
                  placeholder="Search by handle (e.g. @username)"
                  className="w-full pl-4 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Search
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Gift Code Generator Section */}
          <div
            id="gift-codes-section"
            className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm"
          >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <Gift className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Gift Codes
                    </h2>
                  </div>
                  <button
                    onClick={generateGiftCode}
                    disabled={isGeneratingGift}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isGeneratingGift ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Generate Code
                      </>
                    )}
                  </button>
                </div>

                {/* Filter controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="giftCodeFilter"
                      className="text-sm font-medium text-gray-700"
                    >
                      Filter:
                    </label>
                    <select
                      id="giftCodeFilter"
                      value={giftCodeFilter}
                      onChange={(e) => setGiftCodeFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">All Codes</option>
                      <option value="active">Active Only</option>
                      <option value="redeemed">Redeemed Only</option>
                    </select>

                    <label
                      htmlFor="giftCodesPerPage"
                      className="ml-4 text-sm font-medium text-gray-700"
                    >
                      Show:
                    </label>
                    <select
                      id="giftCodesPerPage"
                      value={giftCodesPerPage}
                      onChange={(e) => {
                        setGiftCodesPerPage(Number(e.target.value));
                        setGiftCodesPage(1); // Reset to first page when changing items per page
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value={5}>5 per page</option>
                      <option value={10}>10 per page</option>
                      <option value={25}>25 per page</option>
                      <option value={50}>50 per page</option>
                      <option value={100}>100 per page</option>
                    </select>
                  </div>

                  <div className="text-sm text-gray-500">
                    Showing {Math.min(1, filteredGiftCodes.length)}-
                    {Math.min(
                      giftCodesPage * giftCodesPerPage,
                      filteredGiftCodes.length
                    )}{' '}
                    of {filteredGiftCodes.length} codes
                  </div>
                </div>

                {isLoadingGifts ? (
                  <div className="flex justify-center py-8">
                    <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                  </div>
                ) : filteredGiftCodes.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-sm text-gray-500 border-b">
                          <th className="pb-2">Code</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2">Created</th>
                          <th className="pb-2">Redeemed By</th>
                          <th className="pb-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedGiftCodes.map((code) => (
                          <tr key={code.id} className="border-b last:border-0">
                            <td className="py-3 font-medium">{code.code}</td>
                            <td className="py-3">
                              {code.isRedeemed ? (
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-sm rounded-full">
                                  Redeemed
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-sm rounded-full">
                                  Active
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-sm text-gray-600">
                              {new Date(code.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 text-sm">
                              {code.redeemedBy ? (
                                <div>
                                  <p>{code.redeemedBy.name}</p>
                                  <p className="text-gray-500">
                                    @{code.redeemedBy.handle}
                                  </p>
                                </div>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="py-3 space-x-4">
                              <button
                                onClick={async () => {
                                  try {
                                    if (!navigator.clipboard) {
                                      throw new Error(
                                        'Clipboard access not supported in this browser'
                                      );
                                    }
                                    await navigator.clipboard.writeText(
                                      `${domain}/onboarding/gift?code=${code.code}`
                                    );
                                    toast.success('Copied URL to clipboard!');
                                  } catch (err) {
                                    console.error('Clipboard error:', err);
                                    toast.error(
                                      'Failed to copy link. Please try again.'
                                    );
                                  }
                                }}
                                className="text-sm text-blue-600 hover:text-blue-800"
                              >
                                Copy Link
                              </button>
                              {!code.isRedeemed ? (
                                <button
                                  onClick={async () => {
                                    if (
                                      !confirm(
                                        'Are you sure you want to deactivate this gift code?'
                                      )
                                    )
                                      return;
                                    try {
                                      await axios.post(
                                        `/api/internal/gift-codes/${code.id}/deactivate`
                                      );
                                      // Refresh the gift codes list
                                      const response = await axios.get(
                                        '/api/internal/gift-codes'
                                      );
                                      setGiftCodes(response.data);
                                      toast.success(
                                        'Gift code deactivated successfully'
                                      );
                                    } catch (err) {
                                      toast.error(
                                        'Failed to deactivate gift code'
                                      );
                                    }
                                  }}
                                  className="text-sm text-red-600 hover:text-red-800"
                                >
                                  Deactivate
                                </button>
                              ) : (
                                <button
                                  onClick={async () => {
                                    if (
                                      !confirm(
                                        'Are you sure you want to delete this redeemed gift code from your dashboard?'
                                      )
                                    )
                                      return;
                                    try {
                                      await axios.delete(
                                        `/api/internal/gift-codes/${code.id}`
                                      );
                                      // Remove the code from the list
                                      setGiftCodes((prev) =>
                                        prev.filter((c) => c.id !== code.id)
                                      );
                                      toast.success(
                                        'Gift code deleted successfully'
                                      );
                                    } catch (err) {
                                      toast.error('Failed to delete gift code');
                                    }
                                  }}
                                  className="text-sm text-red-600 hover:text-red-800"
                                >
                                  Delete
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Pagination controls */}
                    {totalGiftCodePages > 1 && (
                      <div className="flex items-center justify-between mt-4">
                        <button
                          onClick={() =>
                            setGiftCodesPage((prev) => Math.max(prev - 1, 1))
                          }
                          disabled={giftCodesPage === 1}
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
                        >
                          Previous
                        </button>

                        <div className="text-sm">
                          Page {giftCodesPage} of {totalGiftCodePages}
                        </div>

                        <button
                          onClick={() =>
                            setGiftCodesPage((prev) =>
                              Math.min(prev + 1, totalGiftCodePages)
                            )
                          }
                          disabled={giftCodesPage === totalGiftCodePages}
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-center py-8 text-gray-500">
                    {giftCodeFilter !== 'all'
                      ? `No ${giftCodeFilter} gift codes found`
                      : 'No gift codes found'}
                  </p>
                )}
              </div>

              {/* Maintenance Banner Section */}
              <div
                id="maintenance-section"
                className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Maintenance Banner
                  </h2>
                </div>
                <form onSubmit={updateMaintenanceBanner} className="space-y-4">
                  <div className="flex items-center mb-4">
                    <input
                      type="checkbox"
                      id="isActive"
                      name="isActive"
                      checked={maintenanceBanner.isActive}
                      onChange={handleBannerChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label
                      htmlFor="isActive"
                      className="ml-2 block text-sm text-gray-700"
                    >
                      Show Maintenance Banner
                    </label>
                  </div>

                  <div>
                    <label
                      htmlFor="bannerType"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Banner Type
                    </label>
                    <select
                      id="bannerType"
                      name="type"
                      value={maintenanceBanner.type}
                      onChange={handleBannerChange}
                      className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                    >
                      <option value="info">Info (Blue)</option>
                      <option value="success">Success (Green)</option>
                      <option value="warning">Warning (Yellow)</option>
                      <option value="error">Error (Red)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Banner Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={maintenanceBanner.message}
                      onChange={handleBannerChange}
                      rows={3}
                      className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                      placeholder="Enter maintenance banner message"
                    />
                    <p className="mt-1 text-xs text-gray-600">
                      To add links, use the format:{' '}
                      <code className="bg-gray-100 px-1 py-0.5 rounded">
                        We're performing maintenance. [contact us](/support) if
                        you have issues.
                      </code>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="startTime"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Start Time (optional)
                      </label>
                      <input
                        type="datetime-local"
                        id="startTime"
                        name="startTime"
                        value={maintenanceBanner.startTime}
                        onChange={handleBannerChange}
                        className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="endTime"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        End Time (optional)
                      </label>
                      <input
                        type="datetime-local"
                        id="endTime"
                        name="endTime"
                        value={maintenanceBanner.endTime}
                        onChange={handleBannerChange}
                        className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                      />
                    </div>
                  </div>

                  {/* Custom Styling Section */}
                  <div className="border-t pt-4 mt-4">
                    <h3 className="text-md font-medium mb-3">Custom Styling</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label
                          htmlFor="customBgColor"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Background Color
                        </label>
                        <div className="flex items-center">
                          <input
                            type="color"
                            id="customBgColorPicker"
                            value={maintenanceBanner.customBgColor || '#f3f4f6'}
                            onChange={(e) =>
                              setMaintenanceBanner({
                                ...maintenanceBanner,
                                customBgColor: e.target.value,
                              })
                            }
                            className="h-8 w-10 border-0 p-0 mr-2"
                          />
                          <input
                            type="text"
                            id="customBgColor"
                            name="customBgColor"
                            value={maintenanceBanner.customBgColor || ''}
                            onChange={handleBannerChange}
                            placeholder="#f3f4f6"
                            className="flex-1 px-4 py-2 rounded-lg border-2 bg-gray-50"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="customTextColor"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Text Color
                        </label>
                        <div className="flex items-center">
                          <input
                            type="color"
                            id="customTextColorPicker"
                            value={
                              maintenanceBanner.customTextColor || '#000000'
                            }
                            onChange={(e) =>
                              setMaintenanceBanner({
                                ...maintenanceBanner,
                                customTextColor: e.target.value,
                              })
                            }
                            className="h-8 w-10 border-0 p-0 mr-2"
                          />
                          <input
                            type="text"
                            id="customTextColor"
                            name="customTextColor"
                            value={maintenanceBanner.customTextColor || ''}
                            onChange={handleBannerChange}
                            placeholder="#000000"
                            className="flex-1 px-4 py-2 rounded-lg border-2 bg-gray-50"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="customBorderColor"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Border Color
                        </label>
                        <div className="flex items-center">
                          <input
                            type="color"
                            id="customBorderColorPicker"
                            value={
                              maintenanceBanner.customBorderColor || '#e5e7eb'
                            }
                            onChange={(e) =>
                              setMaintenanceBanner({
                                ...maintenanceBanner,
                                customBorderColor: e.target.value,
                              })
                            }
                            className="h-8 w-10 border-0 p-0 mr-2"
                          />
                          <input
                            type="text"
                            id="customBorderColor"
                            name="customBorderColor"
                            value={maintenanceBanner.customBorderColor || ''}
                            onChange={handleBannerChange}
                            placeholder="#e5e7eb"
                            className="flex-1 px-4 py-2 rounded-lg border-2 bg-gray-50"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 mb-2">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="isBold"
                          name="isBold"
                          checked={maintenanceBanner.isBold}
                          onChange={handleBannerChange}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded mr-2"
                        />
                        <label
                          htmlFor="isBold"
                          className="block text-sm text-gray-700"
                        >
                          Bold Text
                        </label>
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="isFullWidth"
                          name="isFullWidth"
                          checked={maintenanceBanner.isFullWidth}
                          onChange={handleBannerChange}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded mr-2"
                        />
                        <label
                          htmlFor="isFullWidth"
                          className="block text-sm text-gray-700"
                        >
                          Full Width (no max width)
                        </label>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg border text-sm text-gray-600 mt-3">
                      <p>
                        If you leave the custom colors empty, the default colors
                        for the selected type will be used. Use HEX color codes
                        (e.g., #ff0000 for red).
                      </p>
                    </div>
                  </div>

                  <div className="mt-2">
                    <button
                      type="submit"
                      disabled={updatingBanner}
                      className={`w-full py-2 px-4 rounded-lg text-white font-medium ${
                        updatingBanner
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {updatingBanner
                        ? 'Updating...'
                        : 'Update Banner Settings'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Broadcast Message Section */}
              <div
                id="broadcast-section"
                className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Bell className="w-5 h-5 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Broadcast Message
                  </h2>
                </div>
                <form onSubmit={sendBroadcast} className="space-y-4">
                  <div>
                    <label
                      htmlFor="type"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Message Type
                    </label>
                    <select
                      id="type"
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border-2 ${
                        isSending
                          ? 'bg-gray-100 cursor-not-allowed'
                          : 'bg-gray-50'
                      }`}
                      disabled={isSending}
                    >
                      <option value="info">Information</option>
                      <option value="warning">Warning</option>
                      <option value="violation">Policy Violation</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      placeholder="Enter your message to all users"
                      className={`w-full px-4 py-2 rounded-lg border-2 min-h-[100px] ${
                        isSending
                          ? 'bg-gray-100 cursor-not-allowed'
                          : 'bg-gray-50'
                      }`}
                      maxLength={500}
                      disabled={isSending}
                    />
                    <div className="mt-1 text-sm text-gray-500">
                      {500 - alertMessage.length} characters remaining
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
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

                    <button
                      type="button"
                      onClick={clearTestAlerts}
                      disabled={isClearing}
                      className={`w-full px-4 py-2 text-white rounded-lg transition-colors ${
                        isClearing
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {isClearing ? 'Clearing...' : 'Clear Test Alerts'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Search Results */}
              {userResults && (
                <div className="space-y-6 mb-6">
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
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
                        <p className="font-medium">
                          {userResults.email || 'Not set'}
                        </p>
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
                          {userResults.hasPurchasedPro ? 'Pro User' : 'Free User'}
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
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                      <h3 className="text-lg font-semibold mb-4">
                        User's Shouts
                      </h3>
                      <div className="space-y-4">
                        {userShouts.map((shout) => (
                          <div
                            key={shout.id}
                            className="bg-gray-50 rounded-lg p-4 flex items-start justify-between"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <p className="text-sm text-gray-600">
                                  {new Date(
                                    shout.createdAt
                                  ).toLocaleDateString()}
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
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                      <h3 className="text-lg font-semibold mb-4">
                        User's Links
                      </h3>
                      <div className="space-y-4">
                        {userLinks.map((link) => (
                          <div
                            key={link.id}
                            className="bg-gray-50 rounded-lg p-4 flex items-start justify-between"
                          >
                            <div className="space-y-2">
                              <p className="font-medium text-gray-900">
                                {link.title}
                              </p>
                              <p className="text-sm text-gray-600">
                                {link.url}
                              </p>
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
                                Created:{' '}
                                {new Date(link.createdAt).toLocaleDateString()}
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
              <div
                id="users-section"
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5 text-slate-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    All Users
                  </h2>
                </div>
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
                          <td className="py-2">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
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
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-slate-900 text-white rounded disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 bg-slate-900 text-white rounded disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>

              {/* Add this new section for email change */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 mt-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                    <Settings className="w-5 h-5 text-rose-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Change User Email
                  </h2>
                </div>
                <form onSubmit={handleEmailChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      User ID
                    </label>
                    <input
                      type="text"
                      value={emailChangeData.userId}
                      onChange={(e) =>
                        setEmailChangeData((prev) => ({
                          ...prev,
                          userId: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Enter user ID"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Email
                    </label>
                    <input
                      type="email"
                      value={emailChangeData.newEmail}
                      onChange={(e) =>
                        setEmailChangeData((prev) => ({
                          ...prev,
                          newEmail: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Enter new email"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isChangingEmail}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {isChangingEmail ? 'Changing...' : 'Change Email'}
                  </button>
                </form>
              </div>
        </div>
      </div>
    </Layout>
  );
}

// Server-side protection for admin page
export async function getServerSideProps(context) {
  const { getServerSession } = await import('next-auth');
  const { authOptions } = await import('@/pages/api/auth/[...nextauth]');
  
  const session = await getServerSession(context.req, context.res, authOptions);
  
  // Redirect if not authenticated
  if (!session?.user?.id) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }
  
  // Check if user's email is in the admin list
  // Import dynamically to avoid exposing admin emails client-side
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
