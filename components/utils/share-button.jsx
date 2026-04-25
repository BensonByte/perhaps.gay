import { Share2 } from 'lucide-react';
import { useState } from 'react';
import ShareModal from '@/components/shared/modals/share-modal';

const ShareButton = ({ asTrigger = false }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const handleClick = () => {
    setIsShareModalOpen(true);
  };

  const buttonClasses =
    'h-8 px-3 flex items-center gap-1.5 text-sm text-gray-700 border border-gray-200 rounded-md hover:bg-gray-50';

  return (
    <>
      {asTrigger ? (
        <div
          onClick={handleClick}
          className={buttonClasses + ' cursor-pointer'}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Share</span>
        </div>
      ) : (
        <button onClick={handleClick} className={buttonClasses}>
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Share</span>
        </button>
      )}
      <ShareModal isOpen={isShareModalOpen} setIsOpen={setIsShareModalOpen} />
    </>
  );
};

export default ShareButton;
