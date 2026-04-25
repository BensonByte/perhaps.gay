import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Download, Check, RefreshCw, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';

const DataExportModal = ({ isOpen, onClose }) => {
  const { data: session } = useSession();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [error, setError] = useState('');
  const [exportData, setExportData] = useState(null);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setExportData(null);
      setEmailSent(false);
      setEmail('');
      return;
    }
    checkExistingExport();
  }, [isOpen]);

  const checkExistingExport = async () => {
    setIsChecking(true);
    try {
      const res = await fetch('/api/data-export/status');
      if (res.ok) {
        const data = await res.json();
        if (data.downloadUrl) {
          setExportData(data);
        }
      }
    } catch (e) {
      // No cached export, that's fine
    } finally {
      setIsChecking(false);
    }
  };

  const generateExport = async () => {
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch('/api/data-export');
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to generate export');
      }
      const data = await response.json();

      if (data.downloadUrl) {
        setExportData(data);
        toast.success(data.cached ? 'Export retrieved' : 'Export generated');
      } else {
        // Fallback: R2 not configured, download directly
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `data-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Export downloaded');
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to generate export');
    } finally {
      setIsLoading(false);
    }
  };

  const sendEmailLink = async (e) => {
    e.preventDefault();
    if (!exportData?.downloadUrl || !email) return;
    setIsSendingEmail(true);
    try {
      const res = await fetch('/api/send-export-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          downloadUrl: exportData.downloadUrl,
          expiresAt: exportData.expiresAt,
        }),
      });
      if (!res.ok) throw new Error('Failed to send');
      setEmailSent(true);
      toast.success('Download link sent');
    } catch (err) {
      toast.error('Failed to send email');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const regenerateExport = async () => {
    setExportData(null);
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch('/api/data-export?force=true');
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to generate export');
      }
      const data = await response.json();
      if (data.downloadUrl) {
        setExportData(data);
        toast.success('New export generated');
      }
    } catch (err) {
      setError(err.message || 'Failed to regenerate export');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    });
  };

  const daysUntilExpiry = exportData?.expiresAt
    ? Math.max(0, Math.ceil((new Date(exportData.expiresAt) - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Dialog.Title className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Data
            </Dialog.Title>
            <Dialog.Close
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          <div className="p-4">
            {isChecking ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-200 border-t-gray-600" />
              </div>
            ) : exportData ? (
              /* Existing export available */
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-800">Export available</p>
                    <p className="text-xs text-green-600">
                      Generated {formatDate(exportData.generatedAt)}
                      {daysUntilExpiry !== null && ` · ${daysUntilExpiry}d remaining`}
                    </p>
                  </div>
                </div>

                <a
                  href={exportData.downloadUrl}
                  download
                  className="flex items-center justify-center gap-2 w-full h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Export
                </a>

                {/* Email the link */}
                {!emailSent ? (
                  <form onSubmit={sendEmailLink} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Send link to email..."
                      required
                      className="flex-1 h-8 px-3 text-xs border border-gray-200 rounded-md"
                    />
                    <button
                      type="submit"
                      disabled={isSendingEmail}
                      className="h-8 px-3 text-xs font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50 flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Mail className="w-3 h-3" />
                      {isSendingEmail ? 'Sending...' : 'Send'}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-green-600 text-center flex items-center justify-center gap-1.5">
                    <Check className="w-3 h-3" />
                    Link sent to {email}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <p className="text-[11px] text-gray-400">
                    Want fresh data?
                  </p>
                  <button
                    onClick={regenerateExport}
                    disabled={isLoading}
                    className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Generating...' : 'Regenerate'}
                  </button>
                </div>
              </div>
            ) : (
              /* No export yet */
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Generate a complete export of all your data. The download link will stay valid for 30 days.
                </p>

                {error && (
                  <div className="p-2.5 bg-red-50 border border-red-100 rounded-md">
                    <p className="text-xs text-red-600">{error}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isLoading}
                    className="flex-1 h-9 text-sm font-medium text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={generateExport}
                    disabled={isLoading}
                    className="flex-1 h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white/30 border-t-white" />
                        Generating...
                      </>
                    ) : (
                      'Generate Export'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default DataExportModal;
