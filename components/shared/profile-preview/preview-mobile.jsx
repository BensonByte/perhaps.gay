/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useMemo } from 'react';
import * as Avatar from '@radix-ui/react-avatar';
import LinkCard from '@/components/core/user-profile/links-card';
import Link from 'next/link';
import Loader from '@/components/utils/loading-spinner';
import NotFound from '@/components/utils/not-found';
import useLinks from '@/hooks/useLinks';
import { SocialCards } from '@/components/core/user-profile/social-cards';
import useCurrentUser from '@/hooks/useCurrentUser';
import { X, RefreshCw } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { getSocialMediaName, getCurrentBaseURL } from '@/utils/helpers';

const PreviewMobile = ({ close }) => {
  const { data: currentUser, isLoading } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const url = `${baseURL}/${currentUser?.handle}?isIframe=true`;
  const [iframeKey, setIframeKey] = useState(0);

  const handleRefresh = () => {
    setIframeKey(prev => prev + 1);
  };

  if (isLoading) {
    return <Loader message="Loading..." bgColor="black" textColor="black" />;
  }

  return (
    <div className="w-full h-full bg-white overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full h-full"
      >
        {currentUser && (
          <iframe
            key={iframeKey}
            seamless
            loading="lazy"
            title="preview"
            id="preview-mobile"
            className="w-full h-full"
            src={url}
          />
        )}

        {/* Buttons */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={handleRefresh}
            className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-lg hover:bg-gray-800 transition-colors"
          >
            <RefreshCw size={24} />
          </motion.button>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={close}
            className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-lg hover:bg-gray-800 transition-colors"
          >
            <X size={24} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default PreviewMobile;
