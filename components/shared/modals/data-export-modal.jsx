import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Download, Clock } from 'lucide-react';
import { sendDataExportEmail } from '@/lib/data-export-email';
import { getNextSupportMember } from '@/utils/support-team';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import Cookies from 'js-cookie';

const COOLDOWN_DAYS = 7;
const LAST_EXPORT_COOKIE = 'last_data_export';

const DataExportModal = ({ isOpen, onClose }) => {
  const { data: session } = useSession();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [canRequestExport, setCanRequestExport] = useState(true);
  const [timeUntilNextExport, setTimeUntilNextExport] = useState('');

  useEffect(() => {
    const lastExport = Cookies.get(LAST_EXPORT_COOKIE);
    if (lastExport) {
      const lastExportDate = new Date(lastExport);
      const now = new Date();
      const daysSinceLastExport =
        (now - lastExportDate) / (1000 * 60 * 60 * 24);
      if (daysSinceLastExport < COOLDOWN_DAYS) {
        setCanRequestExport(false);
        const daysRemaining = Math.ceil(COOLDOWN_DAYS - daysSinceLastExport);
        setTimeUntilNextExport(
          `${daysRemaining} day${daysRemaining === 1 ? '' : 's'}`
        );
      }
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!canRequestExport) {
        throw new Error(
          `Please wait ${timeUntilNextExport} before requesting another export.`
        );
      }

      const response = await fetch('/api/data-export');
      if (!response.ok) throw new Error('Failed to generate export');
      const data = await response.json();

      const jsonString = JSON.stringify(data, null, 2);
      const fileName = `data-export-${
        new Date().toISOString().split('T')[0]
      }.json`;
      const userName = session?.user?.name || 'User';
      const supportAgent = getNextSupportMember();
      const timestamp = new Date().getTime();
      const randomChars = Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase();
      const shortTicketId = `VIB-${randomChars}`;

      const emailText = `Hello ${userName},\n\nYour data export is attached.\n\nSincerely,\n${supportAgent.name}`;
      const emailHtml = `<p>Hello ${userName},</p><p>Your data export is attached.</p><p>Sincerely,<br>${supportAgent.name}</p>`;

      await sendDataExportEmail({
        to: email,
        subject: `[${shortTicketId}] Data Export`,
        html: emailHtml,
        text: emailText,
        attachment: {
          filename: fileName,
          content: jsonString,
          contentType: 'application/json',
        },
        supportAgentName: supportAgent.name,
      });

      Cookies.set(LAST_EXPORT_COOKIE, new Date().toISOString(), {
        expires: COOLDOWN_DAYS,
      });
      toast.success('Export sent');
      onClose();

      await fetch('/api/send-followup-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, userName, shortTicketId }),
      });
    } catch (err) {
      setError(err.message || 'Failed to send export');
    } finally {
      setIsLoading(false);
    }
  };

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

          <form onSubmit={handleSubmit} className="p-4">
            {!canRequestExport ? (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-md mb-4">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Clock className="w-4 h-4" />
                  Wait {timeUntilNextExport} before requesting again.
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-600 mb-4">
                Enter your email to receive your data export.
              </p>
            )}

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                disabled={!canRequestExport}
                className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>

            {error && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-md mb-4">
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
                type="submit"
                disabled={isLoading || !canRequestExport}
                className="flex-1 h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
              >
                {isLoading ? 'Sending...' : 'Send Export'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default DataExportModal;
