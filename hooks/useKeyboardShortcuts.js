/**
 * @Author: BensonByte
 * @Date:   12/16/25 18:00:08 C1T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/16/25 18:10:13 C5T
 */
import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';

/**
 * Keyboard shortcuts hook for power users
 * 
 * Global shortcuts:
 * - ? = Show shortcuts help
 * - G then H = Go to home/links
 * - G then A = Go to analytics
 * - G then C = Go to customize
 * - G then S = Go to settings
 * - G then L = Go to layout
 * - Escape = Close modals/dialogs
 * 
 * Context-specific shortcuts are handled by individual components
 */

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

      // Ignore if user is typing in an input/textarea
      const target = e.target;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Don't process shortcuts if typing
      if (isTyping) return;

      const isMod = e.metaKey || e.ctrlKey;

      // Show help: ?
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        onToggleHelp?.();
        return;
      }

      // New link: N
      if (e.key === 'n' && !isMod) {
        e.preventDefault();
        onNewLink?.();
        return;
      }

      // Escape: Close modals (handled by individual modals usually)
      if (e.key === 'Escape') {
        // Let it bubble to close modals
        return;
      }

      // Navigation: G then letter
      if (e.key === 'g' && !isMod) {
        // Set up listener for next key
        const handleNextKey = (nextE) => {
          const nextKey = nextE.key.toLowerCase();
          if (NAVIGATION_SHORTCUTS[nextKey]) {
            nextE.preventDefault();
            router.push(NAVIGATION_SHORTCUTS[nextKey]);
          }
          window.removeEventListener('keydown', handleNextKey);
        };
        
        // Listen for next key within 1 second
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

// Shortcut definitions for help modal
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
