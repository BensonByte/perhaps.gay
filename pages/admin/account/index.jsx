import React, { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Mail01Icon,
  SecurityCheckIcon,
  LinkSquare02Icon,
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Cancel01Icon,
  ArrowRight01Icon,
  Logout01Icon,
  Delete02Icon,
  Download01Icon,
  Activity01Icon,
} from '@hugeicons/core-free-icons';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import DataExportModal from '@/components/shared/modals/data-export-modal';
import DeleteAccountModal from '@/components/shared/modals/delete-account-modal';

const Section = ({ title, description, children, icon: Icon }) => (
  <div className="mb-6">
    <div className="flex items-center gap-2 mb-3">
      {Icon && (
        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
          <HugeiconsIcon icon={Icon} size={18} strokeWidth={1.5} className="text-gray-600" />
        </div>
      )}
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && <p className="text-xs text-gray-500">{description}</p>}
      </div>
    </div>
    {children}
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`border border-gray-200 rounded-xl bg-white p-4 ${className}`}>
    {children}
  </div>
);

const ProviderIcon = ({ provider }) => {
  const icons = {
    google: (
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    ),
    github: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
    discord: (
      <svg className="w-5 h-5" viewBox="0 0 127.14 96.36" fill="#5865F2">
        <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
      </svg>
    ),
  };
  return icons[provider] || null;
};

const Account = () => {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [domain, setDomain] = useState('');
  const [showEmailChange, setShowEmailChange] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [emailChangeStep, setEmailChangeStep] = useState('input'); // input, verify
  const [disconnectAccountId, setDisconnectAccountId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDataExportModalOpen, setIsDataExportModalOpen] = useState(false);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  // Fetch account data
  const { data: accountData, isLoading, refetch } = useQuery(
    ['account'],
    async () => {
      const response = await axios.get('/api/account');
      console.log('Account data fetched:', response.data);
      return response.data;
    },
    { 
      enabled: !!session?.user?.id,
      refetchOnMount: 'always',
      refetchOnWindowFocus: true,
    }
  );

  // Refetch when returning from OAuth
  useEffect(() => {
    if (session?.user?.id) {
      refetch();
    }
  }, [session?.user?.id, refetch]);

  // Handle success/error messages from account linking
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get('success');
    const error = params.get('error');

    if (success) {
      toast.success(success.replace(/\+/g, ' '));
      // Clean up URL
      window.history.replaceState({}, '', '/admin/account');
      refetch();
    }
    if (error) {
      toast.error(error.replace(/\+/g, ' '));
      // Clean up URL
      window.history.replaceState({}, '', '/admin/account');
    }
  }, [refetch]);

  // Email change mutation
  const emailChangeMutation = useMutation(
    async (email) => {
      const response = await axios.post('/api/account/change-email', { newEmail: email });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Verification code sent!');
        setEmailChangeStep('verify');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to send verification');
      },
    }
  );

  // Verify email change mutation
  const verifyEmailMutation = useMutation(
    async ({ code, email }) => {
      const response = await axios.post('/api/account/verify-email-change', {
        code,
        newEmail: email,
      });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Email changed successfully!');
        queryClient.invalidateQueries(['account']);
        setShowEmailChange(false);
        setEmailChangeStep('input');
        setNewEmail('');
        setVerificationCode('');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to verify');
      },
    }
  );

  // Disconnect account mutation
  const disconnectMutation = useMutation(
    async (accountId) => {
      const response = await axios.delete('/api/account/disconnect', {
        data: { accountId },
      });
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success(data.message);
        queryClient.invalidateQueries(['account']);
        setDisconnectAccountId(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to disconnect');
      },
    }
  );

  // Marketing preference mutation
  const marketingMutation = useMutation(
    async (value) => {
      const response = await axios.patch('/api/account', { marketingEmails: value });
      return response.data;
    },
    {
      onSuccess: (_, value) => {
        queryClient.setQueryData(['account'], (prev) => ({ ...prev, marketingEmails: value }));
        toast.success(value ? 'You’re opted in to marketing emails.' : 'Unsubscribed from marketing emails.');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update');
      },
    }
  );

  // Delete account mutation
  const deleteMutation = useMutation(async () => axios.delete('/api/edit'), {
    onSuccess: () => router.push('/register'),
  });

  const handleDeleteUser = async () => {
    await toast.promise(deleteMutation.mutateAsync(), {
      loading: 'Deleting account...',
      success: 'Account deleted',
      error: 'Failed to delete account',
    });
    await signOut();
  };

  const handleEmailChangeSubmit = (e) => {
    e.preventDefault();
    if (emailChangeStep === 'input') {
      emailChangeMutation.mutate(newEmail);
    } else {
      verifyEmailMutation.mutate({ code: verificationCode, email: newEmail });
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <Head>
        <title>Account – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-gray-900">Account</h1>
            <p className="text-sm text-gray-500">Manage your account security and preferences.</p>
          </div>

          {/* Email Section */}
          <Section title="Email Address" description="Your login email" icon={Mail01Icon}>
            <Card>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <HugeiconsIcon icon={Mail01Icon} size={20} strokeWidth={1.5} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{accountData?.email || '...'}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {accountData?.emailVerified ? (
                        <>
                          <HugeiconsIcon
                            icon={CheckmarkCircle02Icon}
                            size={14}
                            strokeWidth={1.5}
                            className="text-green-500"
                          />
                          <span className="text-xs text-green-600">Verified</span>
                        </>
                      ) : (
                        <>
                          <HugeiconsIcon
                            icon={AlertCircleIcon}
                            size={14}
                            strokeWidth={1.5}
                            className="text-amber-500"
                          />
                          <span className="text-xs text-amber-600">Not verified</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowEmailChange(!showEmailChange)}
                  className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Change
                </button>
              </div>

              {/* Email Change Form */}
              {showEmailChange && (
                <form onSubmit={handleEmailChangeSubmit} className="mt-4 pt-4 border-t border-gray-100">
                  {emailChangeStep === 'input' ? (
                    <>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        New email address
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="your@newemail.com"
                          className="flex-1 h-9 px-3 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                          required
                        />
                        <button
                          type="submit"
                          disabled={emailChangeMutation.isLoading}
                          className="h-9 px-4 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
                        >
                          {emailChangeMutation.isLoading ? 'Sending...' : 'Send Code'}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        We'll send a verification code to your new email.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg mb-3">
                        <p className="text-xs text-blue-700">
                          A verification code was sent to <strong>{newEmail}</strong>
                        </p>
                      </div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Verification code
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                          placeholder="XXXXXX"
                          maxLength={6}
                          className="flex-1 h-9 px-3 text-sm font-mono tracking-widest border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent uppercase"
                          required
                        />
                        <button
                          type="submit"
                          disabled={verifyEmailMutation.isLoading}
                          className="h-9 px-4 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
                        >
                          {verifyEmailMutation.isLoading ? 'Verifying...' : 'Verify'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailChangeStep('input');
                          setVerificationCode('');
                        }}
                        className="text-xs text-gray-500 hover:text-gray-700 mt-2"
                      >
                        ← Change email
                      </button>
                    </>
                  )}
                </form>
              )}
            </Card>
          </Section>

          {/* Email preferences */}
          <Section title="Email preferences" description="Marketing and notifications" icon={Mail01Icon}>
            <Card>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">Marketing emails</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Product updates and promotions. <Link href="/preferences" className="text-gray-600 hover:underline">Manage in preferences</Link>
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={accountData?.marketingEmails ?? false}
                  disabled={marketingMutation.isLoading}
                  onClick={() => marketingMutation.mutate(!(accountData?.marketingEmails ?? false))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:opacity-50 ${
                    accountData?.marketingEmails ? 'bg-gray-900' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
                      accountData?.marketingEmails ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </Card>
          </Section>

          {/* Connected Accounts */}
          <Section
            title="Connected Accounts"
            description="Link your social accounts"
            icon={LinkSquare02Icon}
          >
            <Card>
              <div className="space-y-3">
                {/* Google */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                      <ProviderIcon provider="google" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Google</p>
                      <p className="text-xs text-gray-500">
                        {accountData?.connectedAccounts?.find((a) => a.provider === 'google')
                          ? 'Connected'
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>
                  {accountData?.connectedAccounts?.find((a) => a.provider === 'google') ? (
                    <button
                      onClick={() =>
                        setDisconnectAccountId(
                          accountData.connectedAccounts.find((a) => a.provider === 'google').id
                        )
                      }
                      className="h-8 px-3 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => signIn('google', { callbackUrl: '/admin/account' })}
                      className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Connect
                    </button>
                  )}
                </div>

                <div className="h-px bg-gray-100" />

                {/* GitHub */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                      <ProviderIcon provider="github" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">GitHub</p>
                      <p className="text-xs text-gray-500">
                        {accountData?.connectedAccounts?.find((a) => a.provider === 'github')
                          ? 'Connected'
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>
                  {accountData?.connectedAccounts?.find((a) => a.provider === 'github') ? (
                    <button
                      onClick={() =>
                        setDisconnectAccountId(
                          accountData.connectedAccounts.find((a) => a.provider === 'github').id
                        )
                      }
                      className="h-8 px-3 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => signIn('github', { callbackUrl: '/admin/account' })}
                      className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Connect
                    </button>
                  )}
                </div>

                <div className="h-px bg-gray-100" />

                {/* Discord */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#5865F2]/10 rounded-lg flex items-center justify-center border border-[#5865F2]/20">
                      <ProviderIcon provider="discord" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Discord</p>
                      <p className="text-xs text-gray-500">
                        {accountData?.connectedAccounts?.find((a) => a.provider === 'discord')
                          ? 'Connected'
                          : 'Not connected'}
                      </p>
                    </div>
                  </div>
                  {accountData?.connectedAccounts?.find((a) => a.provider === 'discord') ? (
                    <button
                      onClick={() =>
                        setDisconnectAccountId(
                          accountData.connectedAccounts.find((a) => a.provider === 'discord').id
                        )
                      }
                      className="h-8 px-3 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <a
                      href="/api/account/link/discord"
                      className="h-8 px-3 text-xs font-medium text-white bg-[#5865F2] rounded-lg hover:bg-[#4752C4] transition-colors inline-flex items-center"
                    >
                      Connect
                    </a>
                  )}
                </div>
              </div>
            </Card>
          </Section>

          {/* Security */}
          <Section title="Security" description="Protect your account" icon={SecurityCheckIcon}>
            <Card>
              <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg">
                <div className="flex items-start gap-3">
                  <HugeiconsIcon
                    icon={SecurityCheckIcon}
                    size={20}
                    strokeWidth={1.5}
                    className="text-gray-400 mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Add an extra layer of security to your account.
                    </p>
                    <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-medium bg-gray-200 text-gray-600 rounded">
                      Coming Soon
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </Section>

          {/* Account Info */}
          <Section title="Account Info" icon={AlertCircleIcon}>
            <Card>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Account created</span>
                  <span className="text-gray-900 font-medium">
                    {accountData?.createdAt ? formatDate(accountData.createdAt) : '...'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">User ID</span>
                  <span className="text-gray-900 font-mono text-xs">{session?.user?.id || '...'}</span>
                </div>
              </div>
            </Card>
          </Section>

          {/* Activity & Data */}
          <Section title="Activity & Data" description="Your account history and data">
            <div className="space-y-3">
              <Card>
                <Link href="/admin/activity" className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                      <HugeiconsIcon icon={Activity01Icon} size={20} strokeWidth={1.5} className="text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Activity History</p>
                      <p className="text-xs text-gray-500">View logins, changes, and security events</p>
                    </div>
                  </div>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.5} className="text-gray-400 group-hover:text-gray-600 transition-colors" />
                </Link>
              </Card>

              <Card>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <HugeiconsIcon icon={Download01Icon} size={20} strokeWidth={1.5} className="text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Export Data</p>
                      <p className="text-xs text-gray-500">Download all your account data</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDataExportModalOpen(true)}
                    className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Export
                  </button>
                </div>
              </Card>
            </div>
          </Section>

          {/* Danger Zone */}
          <Section title="Danger Zone" description="Irreversible actions">
            <Card className="border-red-200 bg-red-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <HugeiconsIcon icon={Delete02Icon} size={20} strokeWidth={1.5} className="text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-900">Delete Account</p>
                    <p className="text-xs text-red-600">Permanently delete your account and all data</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="h-8 px-3 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </Card>
          </Section>

          <div className="h-20" />
        </div>

        {/* Disconnect Confirmation Dialog */}
        <AlertDialog.Root
          open={!!disconnectAccountId}
          onOpenChange={() => setDisconnectAccountId(null)}
        >
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
            <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-5 w-[90vw] max-w-sm z-50 shadow-xl">
              <AlertDialog.Title className="text-base font-semibold text-gray-900">
                Disconnect Account
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-sm text-gray-600">
                Are you sure you want to disconnect this account? You can reconnect it later.
              </AlertDialog.Description>
              <div className="mt-4 flex gap-2 justify-end">
                <AlertDialog.Cancel asChild>
                  <button className="h-9 px-4 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    onClick={() => disconnectMutation.mutate(disconnectAccountId)}
                    disabled={disconnectMutation.isLoading}
                    className="h-9 px-4 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    {disconnectMutation.isLoading ? 'Disconnecting...' : 'Disconnect'}
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>

        {/* Delete Account Modal */}
        <DeleteAccountModal
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDeleteUser}
          isLoading={deleteMutation.isLoading}
        />

        {/* Data Export Modal */}
        <DataExportModal
          isOpen={isDataExportModalOpen}
          onClose={() => setIsDataExportModalOpen(false)}
        />
      </Layout>
    </>
  );
};

export default Account;




