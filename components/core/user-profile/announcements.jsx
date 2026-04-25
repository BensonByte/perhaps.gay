import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { BsTrash } from 'react-icons/bs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';

const Announcements = ({ announcements, user, theme, isOwner }) => {
  const queryClient = useQueryClient();

  const { mutate: deleteAnnouncement } = useMutation({
    mutationFn: async (id) => {
      await axios.delete(`/api/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['announcements', user.id]);
      toast.success('Shout deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete shout');
    }
  });

  if (!announcements?.length) return null;

  return (
    <div className="space-y-6">
      {announcements.map((announcement) => (
        <motion.div
          key={announcement.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl overflow-hidden"
          style={{ 
            backgroundColor: theme.palette[1],
            border: `1px solid ${theme.palette[2]}20`
          }}
        >
          {/* Header with user info */}
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image
                  src={user.image || '/default-avatar.png'}
                  alt={user.name || user.handle}
                  fill
                  className={`object-cover ${
                    user.profilePictureShape === 'circle' ? 'rounded-full' :
                    user.profilePictureShape === 'square' ? 'rounded-none' :
                    'rounded-full'
                  }`}
                />
              </div>
              <div>
                <h3 
                  className="font-semibold leading-none"
                  style={{ 
                    color: theme.palette[2],
                    fontFamily: user.headingFont || 'Inter'
                  }}
                >
                  {user.name || user.handle}
                </h3>
                <p 
                  className="text-sm"
                  style={{ 
                    color: `${theme.palette[2]}99`,
                    fontFamily: user.bodyFont || 'Inter'
                  }}
                >
                  @{user.handle}
                </p>
              </div>
            </div>
            
            {/* Delete button for owner */}
            {isOwner && (
              <button
                onClick={() => deleteAnnouncement(announcement.id)}
                className="p-2 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: `${theme.palette[2]}99` }}
                aria-label="Delete shout"
              >
                <BsTrash className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="px-4 pb-4">
            <p 
              className="whitespace-pre-wrap break-words"
              style={{ 
                color: theme.palette[2],
                fontFamily: user.bodyFont || 'Inter'
              }}
            >
              {announcement.content}
            </p>
          </div>

          {/* Footer with timestamp */}
          <div 
            className="px-4 pb-4 text-sm"
            style={{ 
              color: `${theme.palette[2]}80`,
              fontFamily: user.bodyFont || 'Inter'
            }}
          >
            {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Announcements; 