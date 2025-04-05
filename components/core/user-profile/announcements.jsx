import { motion } from 'framer-motion';
import { BsVolumeUpFill } from 'react-icons/bs';

const Announcements = ({ announcements }) => {
  if (!announcements?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto mb-8"
    >
      {announcements.map((announcement, index) => (
        <motion.div
          key={announcement.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-lg rounded-xl p-4 mb-4 border border-white/10"
        >
          <div className="flex items-center gap-3">
            <BsVolumeUpFill className="text-purple-500 text-xl" />
            <p className="text-gray-200 font-medium">{announcement.content}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default Announcements; 