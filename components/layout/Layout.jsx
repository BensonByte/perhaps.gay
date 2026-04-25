import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Preview from '../shared/profile-preview/preview';
import PreviewBtn from '../shared/profile-preview/preview-btn';
import Sidebar from './sidebar';
import MobileNav from './mobile-nav';
import Footer from './footer';
import { useSession } from 'next-auth/react';
import UserAlert from '../alerts/UserAlert';
import useEditingContext from '@/hooks/useEditingContext';
import useKeyboardShortcuts from '@/hooks/useKeyboardShortcuts';
import ShortcutsModal from '../shared/modals/shortcuts-modal';
import { Users, X } from 'lucide-react';

// Collaborator Banner Component (like MaintenanceBanner - in normal flow)
function CollaboratorBanner({ editingUser, onExit }) {
  if (!editingUser) return null;

  return (
    <div className="bg-blue-600 border-b border-blue-700">
      <div className="max-w-screen-xl mx-auto px-4 py-2.5">
        <div className="flex items-center justify-center gap-3">
          <Users className="w-4 h-4 text-white" />
          <p className="text-sm text-white">
            Editing <strong>@{editingUser.handle}</strong>&apos;s page as collaborator
          </p>
          <button
            onClick={onExit}
            className="ml-2 p-1 rounded hover:bg-blue-700 transition-colors"
            aria-label="Exit collaborator mode"
          >
            <X className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children, hidePreview }) {
  const router = useRouter();
  const { data: session } = useSession();
  const showPreview = !hidePreview && router.pathname !== '/admin/analytics';
  const { editingUser, isEditingOwnPage, switchToPage } = useEditingContext();
  
  // Keyboard shortcuts modal
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  
  // Initialize keyboard shortcuts
  useKeyboardShortcuts({
    onToggleHelp: () => setShowShortcutsModal(prev => !prev),
    onNewLink: () => {
      // Dispatch custom event for links-editor to listen to
      window.dispatchEvent(new CustomEvent('shortcut:newLink'));
    },
    enabled: true,
  });
  
  // Pages that support collaborator editing - show banner on these
  const collaboratorEnabledPaths = [
    '/admin',
    '/admin/customize',
    '/admin/analytics',
  ];
  
  // Check if current path supports collaborator editing
  const isCollaboratorEnabledPage = collaboratorEnabledPaths.some(
    path => router.pathname === path || router.pathname.startsWith(path + '/')
  );
  
  // Don't show banner on settings pages (personal account management)
  const isSettingsPage = router.pathname.startsWith('/admin/settings');
  const isActivityPage = router.pathname.startsWith('/admin/activity');
  
  // Show banner only on collaborator-enabled pages (excluding settings/activity)
  const showCollaboratorBanner = !isEditingOwnPage && isCollaboratorEnabledPage && !isSettingsPage && !isActivityPage;
  
  // Sidebar collapse state with localStorage persistence
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed');
    if (saved !== null) {
      setIsCollapsed(JSON.parse(saved));
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      {session && <UserAlert />}
      
      {/* Collaborator Banner - only on pages that support collab editing */}
      {showCollaboratorBanner && (
        <CollaboratorBanner 
          editingUser={editingUser} 
          onExit={() => switchToPage(null)} 
        />
      )}
      
      {/* Desktop Sidebar */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      
      {/* Mobile Navigation */}
      <MobileNav />

      {/* Main Content Area */}
      <div 
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          isCollapsed ? 'md:ml-[72px]' : 'md:ml-[260px]'
        }`}
      >
        {/* Main Content */}
        <main
          className={`flex-1 pt-14 pb-16 md:pt-0 md:pb-0 ${
            showPreview ? 'lg:mr-[380px]' : ''
          }`}
        >
          <div className="min-h-[calc(100vh-56px)] md:min-h-screen flex flex-col">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </main>

        {/* Preview Panel */}
        {showPreview && (
          <aside className="hidden lg:block fixed right-0 top-0 w-[380px] h-screen bg-gray-900">
            <Preview />
          </aside>
        )}

        <PreviewBtn />
      </div>

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal 
        isOpen={showShortcutsModal} 
        onClose={() => setShowShortcutsModal(false)} 
      />
    </div>
  );
}
