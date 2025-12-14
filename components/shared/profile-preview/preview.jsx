import useCurrentUser from '@/hooks/useCurrentUser';
import { getCurrentBaseURL } from '@/utils/helpers';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

const Preview = () => {
  const { data: currentUser } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const url = `${baseURL}/${currentUser?.handle}?isIframe=true`;
  const [iframeKey, setIframeKey] = useState(0);

  const handleRefresh = () => setIframeKey((prev) => prev + 1);

  return (
    <div className="w-full h-full flex flex-col bg-gray-900">
      {/* Full Frame Preview */}
      <div className="flex-1 relative">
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

      {/* Bottom Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-950 border-t border-gray-800">
        <span className="text-xs text-gray-500 truncate">
          {currentUser?.handle}
        </span>
        <button
          onClick={handleRefresh}
          className="p-1.5 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded"
          title="Refresh"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Preview;
