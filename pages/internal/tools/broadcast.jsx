import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import { Bell, Megaphone, AlertTriangle, RefreshCw } from 'lucide-react';

export default function BroadcastPage() {
  const [alertType, setAlertType] = useState('info');
  const [alertMessage, setAlertMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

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
  const [showTestBanner, setShowTestBanner] = useState(false);

  useEffect(() => {
    const fetchMaintenanceBanner = async () => {
      try {
        const response = await axios.get('/api/internal/maintenance-banner');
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
        toast.error('Failed to fetch maintenance banner settings');
      }
    };

    fetchMaintenanceBanner();
  }, []);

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

  const testBanner = () => {
    setShowTestBanner(true);
    toast.success('Test banner activated. Only you can see it.');

    setTimeout(() => {
      setShowTestBanner(false);
      toast('Test banner hidden', { icon: '⏱️' });
    }, 10000);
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

  const bannerTypeColors = {
    info: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200',
  };

  const bannerTextColors = {
    info: 'text-blue-800',
    success: 'text-green-800',
    warning: 'text-yellow-800',
    error: 'text-red-800',
  };

  const bannerIconColors = {
    info: 'text-blue-400',
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
  };

  return (
    <AdminLayout title="Broadcast & Banner">
      {/* Test Banner */}
      {showTestBanner && (
        <div
          className={`border-b fixed top-0 left-0 right-0 z-50 ${
            !maintenanceBanner.customBgColor
              ? bannerTypeColors[maintenanceBanner.type]
              : ''
          }`}
          style={{
            backgroundColor: maintenanceBanner.customBgColor || '',
            borderColor: maintenanceBanner.customBorderColor || '',
          }}
        >
          <div
            className={`${
              maintenanceBanner.isFullWidth ? '' : 'max-w-7xl'
            } mx-auto py-3 px-3 sm:px-6 lg:px-8`}
          >
            <div className="flex items-center justify-center gap-x-3">
              <BannerIcon
                type={maintenanceBanner.type}
                iconColors={bannerIconColors}
              />
              <p
                className={`text-sm ${
                  !maintenanceBanner.customTextColor
                    ? bannerTextColors[maintenanceBanner.type]
                    : ''
                }`}
                style={{
                  color: maintenanceBanner.customTextColor || '',
                  fontWeight: maintenanceBanner.isBold ? 'bold' : 'normal',
                }}
              >
                {maintenanceBanner.message}
                <span className="ml-3 px-1 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
                  TEST MODE - Only visible to you
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Broadcast & Banner
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Send broadcast messages and manage the maintenance banner.
          </p>
        </div>

        {/* Broadcast Messages Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center">
              <Megaphone className="w-4 h-4 text-orange-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Broadcast Messages
            </h2>
          </div>

          <form onSubmit={sendBroadcast} className="p-5 space-y-4">
            <div>
              <label
                htmlFor="alertType"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Message Type
              </label>
              <select
                id="alertType"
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
                htmlFor="alertMessage"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Message
              </label>
              <textarea
                id="alertMessage"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                type="submit"
                disabled={isSending || !alertMessage.trim()}
                className={`w-full px-4 py-2.5 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  isSending || !alertMessage.trim()
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Megaphone className="w-4 h-4" />
                    Send Broadcast
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={clearTestAlerts}
                disabled={isClearing}
                className={`w-full px-4 py-2.5 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  isClearing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isClearing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Clearing...
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4" />
                    Clear Test Alerts
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Maintenance Banner Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center">
              <Bell className="w-4 h-4 text-amber-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Maintenance Banner
            </h2>
          </div>

          <div className="p-5 space-y-6">
            {/* Banner Preview */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Preview:
              </h3>
              <div
                className={`border rounded-lg overflow-hidden ${
                  !maintenanceBanner.customBgColor
                    ? bannerTypeColors[maintenanceBanner.type]
                    : ''
                }`}
                style={{
                  backgroundColor: maintenanceBanner.customBgColor || '',
                  borderColor: maintenanceBanner.customBorderColor || '',
                }}
              >
                <div className="py-3 px-3 flex items-center justify-center gap-x-3">
                  <BannerIcon
                    type={maintenanceBanner.type}
                    iconColors={bannerIconColors}
                  />
                  <p
                    className={`text-sm ${
                      !maintenanceBanner.customTextColor
                        ? bannerTextColors[maintenanceBanner.type]
                        : ''
                    }`}
                    style={{
                      color: maintenanceBanner.customTextColor || '',
                      fontWeight: maintenanceBanner.isBold ? 'bold' : 'normal',
                    }}
                  >
                    {maintenanceBanner.message.replace(
                      /\[([^\]]+)\]\(([^)]+)\)/g,
                      (_, text) => `${text} (link)`
                    )}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-500 italic">
                This is a preview of how the banner will appear on your site.
                Links are not clickable in the preview.
              </p>
            </div>

            <form onSubmit={updateMaintenanceBanner} className="space-y-4">
              <div className="flex items-center">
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
                  htmlFor="bannerMessage"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Banner Message
                </label>
                <textarea
                  id="bannerMessage"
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
                    We&apos;re performing maintenance. [contact us](/support) if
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
                        value={maintenanceBanner.customTextColor || '#000000'}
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
                        value={maintenanceBanner.customBorderColor || '#e5e7eb'}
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
                    If you leave the custom colors empty, the default colors for
                    the selected type will be used. Use HEX color codes (e.g.,
                    #ff0000 for red).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  type="submit"
                  disabled={updatingBanner}
                  className={`w-full py-2.5 px-4 rounded-lg text-white font-medium transition-colors flex items-center justify-center gap-2 ${
                    updatingBanner
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {updatingBanner ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Banner Settings'
                  )}
                </button>

                <button
                  type="button"
                  onClick={testBanner}
                  className="w-full py-2.5 px-4 rounded-lg text-white font-medium bg-purple-600 hover:bg-purple-700 transition-colors"
                >
                  Test Banner (10 sec)
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function BannerIcon({ type, iconColors }) {
  const colorClass = iconColors[type];

  if (type === 'info') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={colorClass}
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    );
  }

  if (type === 'success') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={colorClass}
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    );
  }

  if (type === 'warning') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={colorClass}
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    );
  }

  if (type === 'error') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={colorClass}
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    );
  }

  return null;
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
