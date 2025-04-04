import { motion } from 'framer-motion';
import useCurrentUser from '@/hooks/useCurrentUser';
import { getCurrentBaseURL } from '@/utils/helpers';

const Preview = () => {
  const { data: currentUser } = useCurrentUser();
  const baseURL = getCurrentBaseURL();
  const url = `${baseURL}/${currentUser?.handle}?isIframe=true`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full h-full flex items-center justify-center"
    >
      <div className="w-full max-w-[420px] h-[750px] bg-white rounded-[40px] shadow-2xl border border-gray-200/50 overflow-hidden">
        {currentUser && (
          <iframe
            seamless
            loading="lazy"
            title="preview"
            id="preview"
            className="w-full h-full"
            src={url}
          />
        )}
      </div>
    </motion.div>
  );
};

export default Preview;
