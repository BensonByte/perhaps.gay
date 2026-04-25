import { useState, useEffect } from 'react';
import { X, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import useCurrentUser from '@/hooks/useCurrentUser';
import Link from 'next/link';

const NOTICE_ID = 'domain-discontinuation-2026';
const EXPIRY_DATE = new Date('2026-02-02');

export default function DomainNotice() {
  const [isVisible, setIsVisible] = useState(false);
  const { data: currentUser } = useCurrentUser();
  const queryClient = useQueryClient();

  const { data: noticeStatus } = useQuery({
    queryKey: ['notice', NOTICE_ID],
    queryFn: async () => {
      const response = await axios.get(
        `/api/notifications/check?noticeId=${NOTICE_ID}`
      );
      return response.data;
    },
    enabled: !!currentUser,
  });

  useEffect(() => {
    if (new Date() > EXPIRY_DATE) {
      setIsVisible(false);
      return;
    }
    if (noticeStatus && !noticeStatus.dismissed) {
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, [noticeStatus]);

  const dismissMutation = useMutation({
    mutationFn: async () => {
      await axios.post('/api/notifications/dismiss', { noticeId: NOTICE_ID });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notice', NOTICE_ID]);
      setIsVisible(false);
    },
  });

  if (!currentUser) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dismissMutation.mutate()}
            className="absolute inset-0 bg-black/40"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={() => dismissMutation.mutate()}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Content */}
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start gap-4 mb-5">
                <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Info className="w-5 h-5 text-blue-600" />
                </div>
                <div className="pt-0.5">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Domain Update
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Effective February 2, 2026
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="mb-6">
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  We're consolidating our services. The following domains will
                  no longer be supported:
                </p>

                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900 font-medium">
                      linkhub.lol
                    </span>
                    <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-md">
                      Discontinued
                    </span>
                  </div>
                  <div className="border-t border-gray-200" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900 font-medium">
                      librelinks.bio
                    </span>
                    <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-md">
                      Discontinued
                    </span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-4 leading-relaxed">
                  Please update any links using these domains. Your profile and
                  data will remain safe on our primary domain.
                </p>
              </div>

              {/* Footer */}
              <div className="flex gap-3">
                <button
                  onClick={() => dismissMutation.mutate()}
                  disabled={dismissMutation.isLoading}
                  className="flex-1 h-11 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {dismissMutation.isLoading ? 'Saving...' : 'I Understand'}
                </button>
                <Link
                  href="/support"
                  className="h-11 px-5 text-sm font-medium text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center"
                >
                  Support
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
