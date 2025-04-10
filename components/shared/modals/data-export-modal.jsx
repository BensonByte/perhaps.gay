import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { Label, Input, Button } from '@/components/ui/components';
import { sendDataExportEmail } from '@/lib/data-export-email';
import { getNextSupportMember } from '@/utils/support-team';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import Cookies from 'js-cookie';

const COOLDOWN_DAYS = 7;
const LAST_EXPORT_COOKIE = 'last_data_export';

const DataExportModal = ({ isOpen, onClose, onConfirm }) => {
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
          `Please wait ${timeUntilNextExport} before requesting another data export.`
        );
      }

      console.log('Starting data export process...');
      console.log('Email to send to:', email);

      // Get the data export
      console.log('Fetching data export...');
      const response = await fetch('/api/data-export');
      if (!response.ok) {
        throw new Error('Failed to generate data export');
      }
      const data = await response.json();
      console.log('Data export generated successfully');

      // Convert data to JSON string
      const jsonString = JSON.stringify(data, null, 2);
      const fileName = `data-export-${
        new Date().toISOString().split('T')[0]
      }.json`;

      // Get user's name from session or use a fallback
      const userName = session?.user?.name || 'User';

      // Get a support agent for this email
      const supportAgent = getNextSupportMember();
      const supportAgentName = supportAgent.name;
      const supportAgentRole = supportAgent.role;

      // Generate a unique ticket ID using timestamp and random characters
      const timestamp = new Date().getTime();
      const randomChars = Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase();
      const ticketId = `VIB${timestamp}${randomChars}`;
      // Generate a shorter version for the subject line
      const shortTicketId = `VIB-${randomChars}`;

      // Generate the plain text version of the email
      const emailText = `##- Please type your reply above this line -##

${supportAgentName} (Vibez.lol)
${new Date().toLocaleDateString('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})}, ${new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
      })}

Hello ${userName},

Thank you for requesting your account data.

Your data export has been generated and is attached to this email as a JSON file. This file includes your account information as of ${new Date().toLocaleDateString()}.

Need help understanding the data? Just reply to this email and we'll be happy to assist you.

Sincerely,
${supportAgentName}
${supportAgentRole}

---
Reference: ${shortTicketId}
Need help? Visit our help center at https://vibez.lol/support?message=Hi+I+need+help+with+my+data+export+${shortTicketId}`;

      // Generate the HTML version of the email
      const emailHtml = `
        <div style="width:100%!important;margin:0;padding:0">
          <div style="padding:10px;line-height:18px;font-family:'Lucida Grande',Verdana,Arial,sans-serif;font-size:12px;color:#444444">
            <div style="color:#b5b5b5">##- Please type your reply above this line -##</div>
            
            <div style="margin-top:25px">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tbody>
                  <tr>
                    <td width="100%" style="padding:15px 0;border-top:1px dotted #c5c5c5">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed" role="presentation">
                        <tbody>
                          <tr>
                            <td width="100%" style="padding:0;margin:0" valign="top">
                              <p style="font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:15px;line-height:18px;margin-bottom:0;margin-top:0;padding:0;color:#1b1d1e">
                                <strong>${supportAgentName}</strong> (Vibez.lol)
                              </p>
                              <p style="font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:13px;line-height:25px;margin-bottom:15px;margin-top:0;padding:0;color:#bbbbbb">
                                ${new Date().toLocaleDateString('en-US', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}, ${new Date().toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  timeZoneName: 'short',
                                })}
                              </p>
                              
                              <div dir="auto" style="color:#2b2e2f;font-family:'Lucida Sans Unicode','Lucida Grande','Tahoma',Verdana,sans-serif;font-size:14px;line-height:22px;margin:15px 0">
                                Hello ${userName},<br><br>
                                
                                Thank you for requesting your account data.<br><br>
                                
                                Your data export has been generated and is attached to this email as a JSON file. This file includes your account information as of ${new Date().toLocaleDateString()}.<br><br>
                                
                                Need help understanding the data? Just reply to this email and we'll be happy to assist you.<br><br>
                                
                                Sincerely,<br>
                                ${supportAgentName}<br>
                                ${supportAgentRole}
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div style="margin-top:25px;padding:15px 0;border-top:1px dotted #c5c5c5">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed" role="presentation">
                <tbody>
                  <tr>
                    <td width="100%" style="padding:0;margin:0" valign="middle">
                      <p style="margin:0;font-family:'Lucida Grande','Lucida Sans Unicode','Lucida Sans',Verdana,Tahoma,sans-serif;font-size:13px;color:#b5b5b5">
                        Reference: <span style="color:#666666">${shortTicketId}</span> • 
                        <a href="https://vibez.lol/support?message=Hi+I+need+help+with+my+data+export+${shortTicketId}" style="color:#10B981;text-decoration:none" target="_blank">Need Help?</a>
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>`;

      // Send the email with attachment
      console.log('Attempting to send email with attachment...');
      const firstEmailResponse = await sendDataExportEmail({
        to: email,
        subject: `[${shortTicketId}] Data Export`,
        html: emailHtml,
        text: emailText,
        attachment: {
          filename: fileName,
          content: jsonString,
          contentType: 'application/json',
        },
        supportAgentName,
      });
      console.log('Email with attachment sent successfully');

      // Get the Message-ID from the first email response
      const messageId = firstEmailResponse.data?.data?.message_id;
      if (!messageId) {
        console.warn(
          'No Message-ID received from first email, follow-up will not be threaded'
        );
      }

      // Set the cookie for the cooldown period
      Cookies.set(LAST_EXPORT_COOKIE, new Date().toISOString(), {
        expires: COOLDOWN_DAYS,
      });

      // Close modal and show success
      toast.success('Data export email sent successfully');
      onClose();

      // Schedule follow-up email via API
      try {
        const response = await fetch('/api/send-followup-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            userName: session?.user?.name || 'User',
            shortTicketId,
            messageId,
          }),
        });

        if (!response.ok) {
          console.error(
            'Failed to schedule follow-up email:',
            await response.text()
          );
        }
      } catch (error) {
        console.error('Error scheduling follow-up email:', error);
      }
    } catch (error) {
      console.error('Detailed error in handleSubmit:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        response: error.response,
        request: error.request,
      });
      setError(
        error.message || 'Failed to send data export email. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[500px] bg-white rounded-2xl p-6 shadow-xl focus:outline-none">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Download className="w-5 h-5 text-emerald-600" />
              </div>
              <Dialog.Title className="text-xl font-semibold text-gray-900">
                Request Data Export
              </Dialog.Title>
            </div>

            <Dialog.Description className="text-gray-600 mb-6">
              {canRequestExport ? (
                'Enter your email address to receive a link to download your data export.'
              ) : (
                <span className="text-amber-600">
                  You can request another data export in {timeUntilNextExport}.
                </span>
              )}
            </Dialog.Description>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full"
                  disabled={!canRequestExport}
                />
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading || !canRequestExport}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {isLoading ? 'Sending...' : 'Send Export Link'}
                </Button>
              </div>
            </form>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default DataExportModal;
