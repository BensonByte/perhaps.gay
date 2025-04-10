import { Share2, MailQuestion } from 'lucide-react';
import Link from 'next/link';
import useMediaQuery from '@/hooks/use-media-query';
import { useState } from 'react';
import ShareModal from '@/components/shared/modals/share-modal';

const ShareButton = ({ asTrigger = false }) => {
  const isMobile = useMediaQuery();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const handleClick = () => {
    setIsShareModalOpen(true);
  };

  const ShareButtonContent = () => (
    <div
      onClick={handleClick}
      className="flex bg-white items-center gap-2 border-2 border-slate-300 text-black rounded-lg py-2 px-2 lg:px-4 hover:bg-gray-100 hover:border-slate-300 cursor-pointer"
    >
      <Share2 size={17} />
      <h3 className="text-sm">Share Link</h3>
    </div>
  );

  return (
    <>
      <div className="flex items-center gap-2">
        {asTrigger ? (
          <ShareButtonContent />
        ) : (
          <button
            onClick={handleClick}
            className="flex bg-white items-center gap-2 border-2 border-slate-300 text-black rounded-lg py-2 px-2 lg:px-4 hover:bg-gray-100 hover:border-slate-300"
          >
            <Share2 size={17} />
            <h3 className="text-sm">Share Link</h3>
          </button>
        )}
        <Link
          href="https://trackly.canny.io/feedback"
          target="_blank"
          className="flex bg-white items-center gap-2 border-2 border-slate-300 text-black rounded-lg py-2 px-2 lg:px-4 hover:bg-gray-100 hover:border-slate-300"
        >
          <MailQuestion size={isMobile ? 20 : 17} />
          <h3 className="text-sm lg:flex md:hidden hidden">Feedback Hub</h3>
        </Link>
      </div>

      <ShareModal isOpen={isShareModalOpen} setIsOpen={setIsShareModalOpen} />
    </>
  );
};

export default ShareButton;
