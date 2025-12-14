import { useState } from 'react';
import Loader from '@/components/utils/loading-spinner';
import useCurrentUser from '@/hooks/useCurrentUser';
import { X, RefreshCw } from 'lucide-react';
import { getCurrentBaseURL } from '@/utils/helpers';

const PreviewMobile = ({ close }) => {
  const { data: currentUser, isLoading } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const url = `${baseURL}/${currentUser?.handle}?isIframe=true`;
  const [iframeKey, setIframeKey] = useState(0);

  const handleRefresh = () => setIframeKey((prev) => prev + 1);

  if (isLoading) {
    return <Loader message="Loading..." bgColor="white" textColor="black" />;
  }

  return (
    <div className="w-full h-full bg-white overflow-hidden relative">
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

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        <button
          onClick={handleRefresh}
          className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-lg hover:bg-gray-800"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button
          onClick={close}
          className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-lg hover:bg-gray-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default PreviewMobile;
