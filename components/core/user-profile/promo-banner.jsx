import { motion } from 'framer-motion';
import Link from 'next/link';

const PromoBanner = ({ theme, headingFont, bodyFont }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto mb-8"
    >
      <div
        className="relative overflow-hidden rounded-xl p-4 border"
        style={{
          backgroundColor: `${theme.palette[1]}`,
          borderColor: `${theme.palette[2]}20`,
        }}
      >
        {/* Gradient overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: `linear-gradient(45deg, ${theme.palette[2]}, transparent)`,
          }}
        />

        {/* Content */}
        <div className="relative flex items-center justify-between">
          <div className="flex-1">
            <p
              className="font-medium mb-1"
              style={{
                color: theme.palette[2],
                fontFamily: headingFont || 'Inter',
              }}
            >
              Create Your Free Link Page
            </p>
            <p
              className="text-sm"
              style={{
                color: `${theme.palette[2]}CC`,
                fontFamily: bodyFont || 'Inter',
              }}
            >
              Get your own customizable link page at vibez.lol, completely free!
            </p>
          </div>
          <Link
            href="/register"
            className="ml-4 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105"
            style={{
              backgroundColor: theme.palette[2],
              color: theme.palette[1],
              fontFamily: headingFont || 'Inter',
            }}
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PromoBanner;
