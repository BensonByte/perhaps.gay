import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';

const NAVIGATION_SHORTCUTS = {
  h: '/admin',
  a: '/admin/analytics',
  c: '/admin/customize',
  s: '/admin/settings',
  l: '/admin/layout',
  y: '/admin/activity',
};

export default function useKeyboardShortcuts({
  onNewLink,
  onToggleHelp,
  enabled = true,
} = {}) {
  const router = useRouter();

  const handleKeyDown = useCallback(
    (e) => {
      if (!enabled) return;

      const target = e.target;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;
      if (isTyping) return;

      const isMod = e.metaKey || e.ctrlKey;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        onToggleHelp?.();
        return;
      }

      if (e.key === 'n' && !isMod) {
        e.preventDefault();
        onNewLink?.();
        return;
      }

      if (e.key === 'Escape') {
        return;
      }

      if (e.key === 'g' && !isMod) {
        const handleNextKey = (nextE) => {
          const nextKey = nextE.key.toLowerCase();
          if (NAVIGATION_SHORTCUTS[nextKey]) {
            nextE.preventDefault();
            router.push(NAVIGATION_SHORTCUTS[nextKey]);
          }
          window.removeEventListener('keydown', handleNextKey);
        };
        
        window.addEventListener('keydown', handleNextKey);
        setTimeout(() => {
          window.removeEventListener('keydown', handleNextKey);
        }, 1000);
        return;
      }
    },
    [enabled, onNewLink, onToggleHelp, router]
  );

  useEffect(() => {
    if (!enabled) return;
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, enabled]);

  return null;
}

export const SHORTCUTS_LIST = [
  {
    category: 'Navigation',
    shortcuts: [
      { keys: ['G', 'H'], description: 'Go to Links' },
      { keys: ['G', 'A'], description: 'Go to Analytics' },
      { keys: ['G', 'C'], description: 'Go to Customize' },
      { keys: ['G', 'S'], description: 'Go to Settings' },
      { keys: ['G', 'L'], description: 'Go to Layout' },
      { keys: ['G', 'Y'], description: 'Go to Activity' },
    ],
  },
  {
    category: 'Actions',
    shortcuts: [
      { keys: ['N'], description: 'New link' },
      { keys: ['?'], description: 'Show shortcuts' },
      { keys: ['Esc'], description: 'Close modal' },
    ],
  },
];
