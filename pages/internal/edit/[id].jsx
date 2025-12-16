import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import Head from 'next/head';
import Link from 'next/link';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Shield,
  ArrowLeft,
  LogOut,
  User,
  Mail,
  AlertTriangle,
  Ban,
  Crown,
  BadgeCheck,
  Trash2,
  Save,
} from 'lucide-react';

export default function EditUser() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuspensionInput, setShowSuspensionInput] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminVerified, setAdminVerified] = useState(false);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [isSendingAlert, setIsSendingAlert] = useState(false);
  const [alertType, setAlertType] = useState('warning');
  const [alertMessage, setAlertMessage] = useState('');
  const [isSuspending, setIsSuspending] = useState(false);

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
    const fetchUser = async () => {
      if (!id || !isAdmin || !adminVerified) return;

      try {
        const response = await axios.get(`/api/internal/users/${id}`);
        setUserData(response.data);
      } catch (error) {
        toast.error('Failed to fetch user data');
        router.push('/internal');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, router, isAdmin, adminVerified]);

  // Show loading state while session is being fetched or admin is being verified
  if (status === 'loading' || !adminVerified || (isAdmin && loading)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  // Show access denied if not an admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Ban className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">
            You don&apos;t have permission to view this page.
          </p>
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">No ID provided</p>
      </div>
    );
  }

  // Show loading state if userData is not yet loaded
  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  const handleInputChange = (field) => (e) => {
    setUserData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleCheckboxChange = (field) => async (e) => {
    const checked = e.target.checked;
    const updates = { ...userData };
    updates[field] = checked;

    // Special handling for suspension
    if (field === 'isSuspended') {
      if (checked) {
        setShowSuspensionInput(true);
        return;
      } else {
        try {
          await axios.post(`/api/internal/suspend/${userData.id}`, {
            suspended: false,
          });
          toast.success('User has been unsuspended');
          router.push('/internal');
          return;
        } catch (error) {
          toast.error('Failed to update suspension status');
          return;
        }
      }
    }

    // Special handling for Pro and Lifetime Access
    if (field === 'isPro' || field === 'hasLifetimeAccess') {
      try {
        const response = await axios.patch(`/api/internal/users/${id}`, {
          ...updates,
          isPro: field === 'hasLifetimeAccess' ? true : checked,
          hasLifetimeAccess:
            field === 'hasLifetimeAccess' ? checked : updates.hasLifetimeAccess,
        });
        setUserData(response.data);
        toast.success('Changes saved successfully');
        return;
      } catch (error) {
        toast.error('Failed to update pro status');
        return;
      }
    }

    try {
      setUserData(updates);
      await axios.patch(`/api/internal/users/${id}`, updates);
      toast.success('Changes saved successfully');
    } catch (error) {
      toast.error('Failed to save changes');
      setUserData((prev) => ({
        ...prev,
        [field]: !checked,
      }));
    }
  };

  const handleSuspend = async () => {
    if (!suspensionReason.trim()) {
      toast.error('Please provide a reason for suspension');
      return;
    }

    try {
      await axios.post(`/api/internal/suspend/${userData.id}`, {
        suspended: true,
        reason: suspensionReason,
      });
      toast.success('User has been suspended');
      setShowSuspensionInput(false);
      setSuspensionReason('');
      router.push('/internal');
    } catch (error) {
      toast.error('Failed to suspend user');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await axios.patch(`/api/internal/users/${id}`, userData);
      toast.success('User updated successfully');
      router.push('/internal');
    } catch (error) {
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleAlert = async (e) => {
    e.preventDefault();
    if (!alertMessage.trim()) {
      toast.error('Please enter an alert message');
      return;
    }

    setIsSendingAlert(true);
    try {
      const response = await axios.post(`/api/internal/alerts/${id}`, {
        type: alertType,
        message: alertMessage.trim(),
      });

      if (response.data.success) {
        // Generate a unique ticket ID
        const timestamp = new Date().getTime();
        const randomChars = Math.random()
          .toString(36)
          .substring(2, 6)
          .toUpperCase();
        const shortTicketId = `VIB-${randomChars}`;

        // Send email notification
        await axios.post('/api/internal/send-user-notification', {
          email: userData.email,
          userName: userData.name || 'User',
          type: 'alert',
          message: alertMessage.trim(),
          shortTicketId,
        });

        toast.success('Alert sent successfully');
        setAlertMessage('');
        setAlertType('warning');
      } else {
        throw new Error(response.data.error || 'Failed to send alert');
      }
    } catch (error) {
      console.error('Alert error:', error);
      toast.error(
        error.response?.data?.error || error.message || 'Failed to send alert'
      );
    } finally {
      setIsSendingAlert(false);
    }
  };

  const handleSuspension = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!suspensionReason.trim()) {
      toast.error('Please enter a suspension reason');
      return;
    }

    setIsSuspending(true);
    try {
      const response = await axios.post(`/api/internal/suspend/${id}`, {
        suspended: true,
        reason: suspensionReason.trim(),
      });

      if (response.data.success) {
        toast.success('User suspended successfully');
        setSuspensionReason('');
        setUserData((prev) => ({ ...prev, isSuspended: true }));
      } else {
        throw new Error(response.data.error || 'Failed to suspend user');
      }
    } catch (error) {
      console.error('Suspension error:', error);
      toast.error(
        error.response?.data?.error || error.message || 'Failed to suspend user'
      );
    } finally {
      setIsSuspending(false);
    }
  };

  const handleRemoveLinks = async () => {
    if (
      !confirm(
        "Are you sure you want to remove all links from this user's bio? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await axios.post(`/api/internal/moderate/${userData.id}/remove-links`);
      toast.success('Links removed from bio');
      // Refresh user data
      const response = await axios.get(`/api/internal/users/${id}`);
      setUserData(response.data);
    } catch (error) {
      console.error('Remove links error:', error);
      toast.error('Failed to remove links');
    }
  };

  const handleDeleteShout = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this user's shout? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await axios.post(`/api/internal/moderate/${userData.id}/shout`);
      toast.success('Shout deleted successfully');
      // Refresh user data
      const response = await axios.get(`/api/internal/users/${id}`);
      setUserData(response.data);
    } catch (error) {
      console.error('Delete shout error:', error);
      toast.error('Failed to delete shout');
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!newEmail.trim()) {
      toast.error('Please enter a new email address');
      return;
    }

    setIsChangingEmail(true);
    try {
      // First change the email
      const response = await axios.post('/api/internal/change-email', {
        userId: id,
        newEmail: newEmail.trim(),
      });

      if (response.data.success) {
        // Generate a unique ticket ID
        const timestamp = new Date().getTime();
        const randomChars = Math.random()
          .toString(36)
          .substring(2, 6)
          .toUpperCase();
        const shortTicketId = `VIB-${randomChars}`;

        // Send email notification using the new endpoint
        await axios.post('/api/internal/send-email-change-notification', {
          email: userData.email, // Send to old email
          userName: userData.name || 'User',
          newEmail: newEmail.trim(),
          shortTicketId,
        });

        // Update the UI
        setUserData((prev) => ({ ...prev, email: newEmail.trim() }));
        setNewEmail('');
        toast.success('Email changed successfully');
      } else {
        throw new Error(response.data.error || 'Failed to change email');
      }
    } catch (error) {
      console.error('Email change error:', error);
      toast.error(
        error.response?.data?.error || error.message || 'Failed to change email'
      );
    } finally {
      setIsChangingEmail(false);
    }
  };

  return (
    <>
      <Head>
        <title>Edit User | Admin</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        {/* Admin Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between px-6 py-4">
              {/* Back & Logo */}
              <div className="flex items-center gap-4">
                <Link
                  href="/internal"
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center shadow-lg">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-gray-900">
                      Edit User
                    </h1>
                    <p className="text-xs text-gray-500">Admin Panel</p>
                  </div>
                </div>
              </div>

              {/* User Being Edited */}
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    @{userData?.handle || 'unknown'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {userData?.email || 'No email'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* User Status Bar */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-6 py-3">
            <div className="flex flex-wrap items-center gap-2">
              {userData?.isPro && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                  <Crown className="w-3 h-3" />
                  Pro
                </span>
              )}
              {userData?.isVerified && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  <BadgeCheck className="w-3 h-3" />
                  Verified
                </span>
              )}
              {userData?.isStaff && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                  <Shield className="w-3 h-3" />
                  Staff
                </span>
              )}
              {userData?.isSuspended && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                  <Ban className="w-3 h-3" />
                  Suspended
                </span>
              )}
              {!userData?.isPro &&
                !userData?.isVerified &&
                !userData?.isStaff &&
                !userData?.isSuspended && (
                  <span className="text-xs text-gray-500">Standard User</span>
                )}
              <span className="text-xs text-gray-400 ml-auto">
                ID: {userData?.id}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-6 py-8 pb-16">
          {/* Email Change Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5 text-emerald-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                Change Email Address
              </h2>
            </div>
            <form onSubmit={handleEmailChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Email
                </label>
                <input
                  type="text"
                  value={userData.email || 'Not set'}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Email
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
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

          {/* Main form for other user data */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Basic Information
                </h2>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={userData?.name || ''}
                  onChange={handleInputChange('name')}
                  className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Handle
                </label>
                <input
                  type="text"
                  value={userData?.handle || ''}
                  onChange={handleInputChange('handle')}
                  className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea
                  value={userData?.bio || ''}
                  onChange={handleInputChange('bio')}
                  className="w-full px-4 py-2 rounded-lg border-2 bg-gray-50 min-h-[100px]"
                />
              </div>
            </div>

            {/* User Alerts Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-purple-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Send Alert to User
                </h2>
              </div>
              <div className="border border-purple-200 rounded-xl p-4 bg-purple-50">
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-purple-700 mb-1">
                      Alert Type
                    </label>
                    <select
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-purple-200 bg-white"
                    >
                      <option value="warning">Warning</option>
                      <option value="info">Information</option>
                      <option value="violation">Policy Violation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-700 mb-1">
                      Alert Message
                    </label>
                    <textarea
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      placeholder="Enter the alert message that the user will see..."
                      className="w-full px-4 py-2 rounded-lg border-2 border-purple-200 bg-white min-h-[100px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAlert}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    Send Alert
                  </button>
                </div>
              </div>
            </div>

            {/* Content Moderation */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Content Moderation</h2>
              <div className="border-2 border-orange-200 rounded-xl p-4 bg-orange-50">
                <h3 className="font-medium text-orange-900 mb-2">
                  Content Actions
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={handleRemoveLinks}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 mr-2"
                    >
                      Remove All Links from Bio
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteShout}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                    >
                      Delete Shout
                    </button>
                  </div>
                  <div className="text-sm text-orange-700">
                    These actions cannot be undone. Use with caution.
                  </div>
                </div>
              </div>
            </div>

            {/* Status Toggles */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Account Status</h2>

              {/* Pro Status Section */}
              <div className="border-2 border-amber-200 rounded-xl p-4 bg-amber-50 mb-4">
                <h3 className="font-medium text-amber-900 mb-2">
                  Pro Status Management
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isPro"
                      checked={userData.isPro || false}
                      onChange={handleCheckboxChange('isPro')}
                      className="h-4 w-4 text-amber-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isPro"
                      className="ml-2 text-sm text-amber-700"
                    >
                      Pro User (Current Pro Status)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="hasLifetimeAccess"
                      checked={userData.hasLifetimeAccess || false}
                      onChange={handleCheckboxChange('hasLifetimeAccess')}
                      className="h-4 w-4 text-amber-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="hasLifetimeAccess"
                      className="ml-2 text-sm text-amber-700"
                    >
                      Has Purchased Pro (Lifetime Access)
                    </label>
                  </div>
                </div>
              </div>

              {/* Verification & Special Status */}
              <div className="border-2 border-blue-200 rounded-xl p-4 bg-blue-50 mb-4">
                <h3 className="font-medium text-blue-900 mb-2">
                  Verification & Special Status
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isVerified"
                      checked={userData.isVerified || false}
                      onChange={handleCheckboxChange('isVerified')}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isVerified"
                      className="ml-2 text-sm text-blue-700"
                    >
                      Verified User
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isStaff"
                      checked={userData.isStaff || false}
                      onChange={handleCheckboxChange('isStaff')}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isStaff"
                      className="ml-2 text-sm text-blue-700"
                    >
                      Staff Member
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isPartner"
                      checked={userData.isPartner || false}
                      onChange={handleCheckboxChange('isPartner')}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isPartner"
                      className="ml-2 text-sm text-blue-700"
                    >
                      Partner Status
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isEarlySupporter"
                      checked={userData.isEarlySupporter || false}
                      onChange={handleCheckboxChange('isEarlySupporter')}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isEarlySupporter"
                      className="ml-2 text-sm text-blue-700"
                    >
                      Early Supporter Badge
                    </label>
                  </div>
                </div>
              </div>

              {/* Profile Type */}
              <div className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50">
                <h3 className="font-medium text-gray-900 mb-2">Profile Type</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isCompany"
                      checked={userData.isCompany || false}
                      onChange={handleCheckboxChange('isCompany')}
                      className="h-4 w-4 text-gray-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isCompany"
                      className="ml-2 text-sm text-gray-700"
                    >
                      Company Profile
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isAdultContent"
                      checked={userData.isAdultContent || false}
                      onChange={handleCheckboxChange('isAdultContent')}
                      className="h-4 w-4 text-gray-600 rounded border-gray-300"
                    />
                    <label
                      htmlFor="isAdultContent"
                      className="ml-2 text-sm text-gray-700"
                    >
                      Adult Content
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Suspension */}
            <div className="space-y-4 mt-8">
              <h2 className="text-lg font-semibold text-red-600">
                Danger Zone
              </h2>
              <div className="border-2 border-red-200 rounded-xl p-4 bg-red-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-red-900">
                      Account Suspension
                    </h3>
                    <p className="text-sm text-red-700 mt-1">
                      Suspended accounts cannot be accessed and will redirect to
                      a suspension page.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={userData.isSuspended || showSuspensionInput}
                        onChange={handleCheckboxChange('isSuspended')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>
                </div>

                {/* Suspension Reason Input */}
                {showSuspensionInput && (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-red-700 mb-1">
                        Suspension Reason
                      </label>
                      <textarea
                        value={suspensionReason}
                        onChange={(e) => setSuspensionReason(e.target.value)}
                        placeholder="Enter the reason for suspension (this will be shown to the user)"
                        className="w-full px-4 py-2 rounded-lg border-2 border-red-200 bg-white min-h-[100px] text-sm"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSuspensionInput(false);
                          setSuspensionReason('');
                          setUserData((prev) => ({
                            ...prev,
                            isSuspended: false,
                          }));
                        }}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSuspend}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Suspend Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Suspension Section */}
            <div className="mb-6 p-4 border rounded-lg">
              <h2 className="text-lg font-semibold mb-4">
                {userData.isSuspended ? 'Unsuspend User' : 'Suspend User'}
              </h2>
              <form onSubmit={handleSuspension} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason
                  </label>
                  <textarea
                    value={suspensionReason}
                    onChange={(e) => setSuspensionReason(e.target.value)}
                    placeholder="Enter the reason for suspension..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md min-h-[100px]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSuspending}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {isSuspending ? 'Suspending...' : 'Suspend User'}
                </button>
              </form>
            </div>

            {/* Submit Button */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <button
                type="submit"
                disabled={saving}
                className="w-full px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {saving ? 'Saving Changes...' : 'Save All Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
