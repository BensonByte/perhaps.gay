import { motion } from 'framer-motion';
import useCurrentUser from '@/hooks/useCurrentUser';
import { getCurrentBaseURL } from '@/utils/helpers';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

const Preview = () => {
  const { data: currentUser } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const url = `${baseURL}/${currentUser?.handle}?isIframe=true`;
  const [iframeKey, setIframeKey] = useState(0);

  const handleRefresh = () => {
    setIframeKey(prev => prev + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full h-full flex flex-col items-center justify-center gap-4 -mt-8"
    >
      <div className="w-full max-w-[400px] h-[700px] bg-white rounded-[40px] shadow-2xl border border-gray-200/50 overflow-hidden">
        {currentUser && (
          <iframe
            key={iframeKey}
            seamless
            loading="lazy"
            title="preview"
            id="preview"
            className="w-full h-full"
            src={url}
          />
        )}
      </div>

      <button
        onClick={handleRefresh}
        className="px-4 py-2 bg-slate-900 text-white rounded-full shadow-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
      >
        <RefreshCw size={20} />
        <span>Refresh Preview</span>
      </button>
    </motion.div>
  );
};

export default Preview;
