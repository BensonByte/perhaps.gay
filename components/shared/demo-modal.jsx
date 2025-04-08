'use client';

import { X, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DemoModal = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Reset loading state when modal opens
      setIsLoading(true);
      
      // Simulate iframe loading time
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1200);
      
      return () => clearTimeout(timer);
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Function to inject CSS into iframe after it loads
  const injectIframeCSS = (iframe) => {
    if (!iframe) return;
    
    try {
      setTimeout(() => {
        const iframeDocument = iframe.contentWindow?.document || iframe.contentDocument;
        if (!iframeDocument) return;
        
        // Try to get the theme colors from the iframe document
        const themeAccentColor = getComputedStyle(iframeDocument.documentElement)
          .getPropertyValue('--theme-accent') || '#6170F8';
        const themeSecondaryColor = getComputedStyle(iframeDocument.documentElement)
          .getPropertyValue('--theme-secondary') || '#F2F2F2';
        
        // Create and inject custom scrollbar styles
        const styleEl = iframeDocument.createElement('style');
        styleEl.textContent = `
          ::-webkit-scrollbar {
            width: 10px;
            height: 10px;
          }
          
          ::-webkit-scrollbar-track {
            background: ${themeSecondaryColor}80;
          }
          
          ::-webkit-scrollbar-thumb {
            background: ${themeAccentColor}90;
            border-radius: 6px;
            transition: all 0.2s ease;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: ${themeAccentColor};
          }
          
          /* For Firefox */
          html {
            scrollbar-width: thin;
            scrollbar-color: ${themeAccentColor}90 ${themeSecondaryColor}80;
          }
        `;
        iframeDocument.head.appendChild(styleEl);
      }, 1000); // Give some time for the iframe to fully load
    } catch (error) {
      console.error("Error injecting CSS into iframe:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <div className="flex min-h-full items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ 
                type: "spring", 
                duration: 0.5,
                bounce: 0.3
              }}
              className="relative w-full max-w-[420px] transform transition-all"
            >
              {/* Top bar with phone mockup */}
              <div className="flex items-center justify-between mb-3">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 text-white hover:text-gray-300 transition-colors"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>
              
              {/* Phone frame */}
              <div className="relative flex flex-col items-center">
                {/* Phone frame */}
                <div className="relative w-full max-w-[420px] h-[85vh] bg-black rounded-[40px] p-3 shadow-[0_0_0_10px_rgba(255,255,255,0.05),0_10px_30px_-10px_rgba(0,0,0,0.5)] overflow-hidden">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-7 bg-black rounded-b-xl z-20"></div>
                  
                  {/* Phone frame inner */}
                  <div className="relative w-full h-full rounded-[32px] bg-white overflow-hidden border-4 border-black">
                    {/* Loading indicator */}
                    <AnimatePresence>
                      {isLoading && (
                        <motion.div 
                          initial={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 z-10"
                        >
                          <div className="w-16 h-16 border-4 border-t-indigo-600 border-gray-200 rounded-full animate-spin"></div>
                          <p className="mt-4 text-gray-600 text-sm font-medium">Loading demo...</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Iframe */}
                    <iframe
                      src="/ben"
                      className="w-full h-full"
                      title="Demo Profile"
                      onLoad={(e) => {
                        setIsLoading(false);
                        injectIframeCSS(e.target);
                      }}
                      scrolling="yes"
                    />
                  </div>
                </div>
                </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DemoModal; 