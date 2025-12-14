import LinksEditor from '../../components/core/admin-panel/links-editor';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import useCurrentUser from '@/hooks/useCurrentUser';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

export default function Admin() {
  const { data: currentUser } = useCurrentUser();
  const router = useRouter();
  const [showSuspension, setShowSuspension] = useState(false);
  const [domain, setDomain] = useState('');

  useEffect(() => {
    if (currentUser?.isSuspended) setShowSuspension(true);
  }, [currentUser?.isSuspended]);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>Links – {domain}</title>
      </Head>
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-gray-900">Links</h1>
            <p className="text-sm text-gray-500">Add and manage your links.</p>
          </div>
          <LinksEditor />
        </div>
      </Layout>

      {/* Suspension Modal */}
      <Dialog.Root open={showSuspension} onOpenChange={setShowSuspension}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <Dialog.Title className="text-base font-semibold text-gray-900">
                Account Suspended
              </Dialog.Title>
              <Dialog.Close className="p-1 text-gray-400 hover:text-gray-600 rounded">
                <X className="w-4 h-4" />
              </Dialog.Close>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-3">
                Your account has been suspended. You can:
              </p>
              <ul className="text-sm text-gray-600 space-y-1 mb-4">
                <li>• Submit an appeal</li>
                <li>• Remove content from your profile</li>
                <li>• Delete your account</li>
              </ul>
              <div className="p-3 bg-red-50 border border-red-100 rounded-md mb-4">
                <p className="text-sm text-red-700">
                  Most actions are restricted while suspended.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => router.push('/appeals')}
                  className="flex-1 h-9 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
                >
                  Submit Appeal
                </button>
                <Dialog.Close className="flex-1 h-9 bg-gray-100 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-200">
                  Close
                </Dialog.Close>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
