import { motion } from 'framer-motion';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

const PromoBanner = ({ theme, headingFont, bodyFont }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8"
    >
      <Link
        href="/register"
        className="block px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
        style={{
          backgroundColor: theme.palette[1],
          border: `1px solid ${theme.palette[2]}10`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${theme.palette[3]}15` }}
          >
            <Sparkles className="w-4 h-4" style={{ color: theme.palette[3] }} />
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-medium truncate"
              style={{
                color: theme.palette[2],
                fontFamily: headingFont || 'Inter',
              }}
            >
              Create your own link page
            </p>
            <p
              className="text-xs truncate"
              style={{
                color: `${theme.palette[2]}70`,
                fontFamily: bodyFont || 'Inter',
              }}
            >
              Free to start · vibez.lol
            </p>
          </div>
          <svg
            className="w-4 h-4 flex-shrink-0"
            style={{ color: `${theme.palette[2]}40` }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </Link>
    </motion.div>
  );
};

export default PromoBanner;
