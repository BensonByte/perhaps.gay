'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';

const DemoModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-[420px] h-[85vh] transform rounded-2xl bg-white shadow-2xl transition-all">
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 p-2 text-white hover:text-gray-300 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          
          <iframe
            src="/ben"
            className="w-full h-full rounded-2xl"
            title="Demo Profile"
          />
        </div>
      </div>
    </div>
  );
};

export default DemoModal; 