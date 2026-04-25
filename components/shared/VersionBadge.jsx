'use client';

import { useState, useRef, useEffect } from 'react';
import { APP_VERSION, getBuildInfoLines, getBuildInfoTooltip } from '@/lib/version';

export default function VersionBadge({ className = '' }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState('top');
  const wrapperRef = useRef(null);
  const lines = getBuildInfoLines();

  useEffect(() => {
    if (!open || !wrapperRef.current) return;
    const el = wrapperRef.current.getBoundingClientRect();
    const spaceAbove = el.top;
    const spaceBelow = window.innerHeight - el.bottom;
    setPosition(spaceBelow >= 120 || spaceAbove < spaceBelow ? 'bottom' : 'top');
  }, [open]);

  return (
    <span
      ref={wrapperRef}
      className={`relative inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium text-gray-400 bg-gray-100/80 cursor-default hover:bg-gray-200/80 transition-colors ${className}`}
      title={lines.length <= 1 ? getBuildInfoTooltip() : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      v{APP_VERSION}
      {open && lines.length > 1 && (
        <span
          className={`absolute left-1/2 -translate-x-1/2 z-50 w-56 px-3 py-2.5 rounded-lg border border-gray-200 bg-white shadow-lg text-left pointer-events-none ${
            position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
          role="tooltip"
        >
          <span className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 border border-gray-200 bg-white border-t-0 border-l-0" style={position === 'top' ? { bottom: -5 } : { top: -5 }} />
          <div className="space-y-1.5 relative">
            {lines.map(({ label, value }) => (
              <div key={label} className="flex gap-2 text-[11px]">
                <span className="text-gray-400 shrink-0 font-medium">{label}</span>
                <span className="text-gray-700 truncate" title={value}>{value}</span>
              </div>
            ))}
          </div>
        </span>
      )}
    </span>
  );
}
