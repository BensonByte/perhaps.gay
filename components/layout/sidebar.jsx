import Link from 'next/link';
import { useRouter } from 'next/router';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Link01Icon,
  ChartHistogramIcon,
  PaintBrushIcon,
  Settings01Icon,
  Share01Icon,
  LinkSquare01Icon,
  Logout01Icon,
  HelpCircleIcon,
  DashboardSquare01Icon,
  UserMultipleIcon,
  GiftIcon,
  Mail01Icon,
  SidebarLeft01Icon,
  SidebarRight01Icon,
  UserCircleIcon,
  ArrowDown01Icon,
  CheckmarkCircle02Icon,
  Layout01Icon,
  KeyboardIcon,
} from '@hugeicons/core-free-icons';

import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect, useRef } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditingContext from '@/hooks/useEditingContext';
import { getCurrentBaseURL } from '@/utils/helpers';
import { UserAvatar } from '@/components/utils/avatar';
import ShareModal from '@/components/shared/modals/share-modal';
import ShortcutsModal from '@/components/shared/modals/shortcuts-modal';
import VersionBadge from '@/components/shared/VersionBadge';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const navItems = [
  { title: 'Links', href: '/admin', icon: Link01Icon },
  { title: 'Appearance', href: '/admin/customize', icon: PaintBrushIcon },
  { title: 'Layout', href: '/admin/layout', icon: Layout01Icon },
  { title: 'Analytics', href: '/admin/analytics', icon: ChartHistogramIcon },
  { title: 'Team', href: '/admin/settings/collaborators', icon: UserMultipleIcon },
  { title: 'Settings', href: '/admin/settings', icon: Settings01Icon },
  { title: 'Account', href: '/admin/account', icon: UserCircleIcon },
];

const adminNavItems = [
  { title: 'Admin Panel', href: '/internal', icon: DashboardSquare01Icon },
  { title: 'Marketing', href: '/internal/marketing', icon: Mail01Icon },
  { title: 'Email Templates', href: '/internal/emails', icon: GiftIcon },
];

export default function Sidebar({ isCollapsed, setIsCollapsed }) {
  const { status } = useSession();
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  
  const { editingUser, isEditingOwnPage, pagesICanEdit, switchToPage } = useEditingContext();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPageSwitcherOpen, setIsPageSwitcherOpen] = useState(false);
  const pageSwitcherRef = useRef(null);
  const baseURL = getCurrentBaseURL();

  // The user being displayed in sidebar (could be collab page owner)
  const displayUser = isEditingOwnPage ? currentUser : editingUser;

  // Check if user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      if (currentUser?.id) {
        try {
          const response = await axios.get('/api/internal/verify-admin');
          setIsAdmin(response.data.isAdmin === true);
        } catch (err) {
          console.error('Admin check error:', err);
          setIsAdmin(false);
        }
      }
    };
    checkAdmin();
  }, [currentUser?.id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pageSwitcherRef.current && !pageSwitcherRef.current.contains(event.target)) {
        setIsPageSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitchPage = (pageOwnerId) => {
    switchToPage(pageOwnerId);
    setIsPageSwitcherOpen(false);
  };

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === '/admin';
    if (href === '/internal') return router.pathname.startsWith('/internal');
    // Team/Collaborators - exact match
    if (href === '/admin/settings/collaborators') return router.pathname === '/admin/settings/collaborators';
    // Settings - match but not collaborators subpage
    if (href === '/admin/settings') return router.pathname.startsWith('/admin/settings') && router.pathname !== '/admin/settings/collaborators';
    return router.pathname.startsWith(href);
  };

  const isAuthenticated = status === 'authenticated';

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out');
    } catch (error) {
      toast.error('Failed to sign out');
    } finally {
      router.push('/login');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200/80 flex-col z-40 transition-all duration-300 ${
          isCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {/* Header with Toggle & Page Switcher */}
        <div className={`p-3 border-b border-gray-100 ${isCollapsed ? 'px-3' : 'px-4'}`} ref={pageSwitcherRef}>
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
            {!isCollapsed && (
              <button
                onClick={() => pagesICanEdit?.length > 0 ? setIsPageSwitcherOpen(!isPageSwitcherOpen) : null}
                className={`flex items-center gap-3 min-w-0 flex-1 p-1.5 -m-1.5 rounded-lg transition-colors ${
                  pagesICanEdit?.length > 0 ? 'hover:bg-gray-50 cursor-pointer' : ''
                }`}
              >
                <UserAvatar 
                  user={displayUser} 
                  size={36} 
                  className="rounded-xl shrink-0" 
                />
                <div className="min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-1">
                    <p className="text-[13px] font-semibold text-gray-900 truncate">
                      {displayUser?.name || 'User'}
                    </p>
                    {!isEditingOwnPage && (
                      <span className="px-1.5 py-0.5 text-[9px] font-medium bg-blue-100 text-blue-600 rounded">
                        COLLAB
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 truncate">
                    @{displayUser?.handle || 'username'}
                  </p>
                </div>
                {pagesICanEdit?.length > 0 && (
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={14}
                    strokeWidth={1.5}
                    className={`text-gray-400 shrink-0 transition-transform ${isPageSwitcherOpen ? 'rotate-180' : ''}`}
                  />
                )}
              </button>
            )}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors ${
                isCollapsed ? '' : 'shrink-0'
              }`}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <HugeiconsIcon
                icon={isCollapsed ? SidebarRight01Icon : SidebarLeft01Icon}
                size={18}
                strokeWidth={1.5}
              />
            </button>
          </div>

          {/* Page Switcher Dropdown */}
          {isPageSwitcherOpen && !isCollapsed && (
            <div className="mt-2 py-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
              {/* Own page */}
              <button
                onClick={() => handleSwitchPage(null)}
                className={`w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors ${
                  isEditingOwnPage ? 'bg-gray-50' : ''
                }`}
              >
                <UserAvatar user={currentUser} size={28} className="rounded-lg shrink-0" />
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-[12px] font-medium text-gray-900 truncate">
                    {currentUser?.name || 'My Page'}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate">
                    @{currentUser?.handle}
                  </p>
                </div>
                {isEditingOwnPage && (
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    size={16}
                    strokeWidth={1.5}
                    className="text-green-500 shrink-0"
                  />
                )}
              </button>

              {pagesICanEdit?.length > 0 && (
                <>
                  <div className="h-px bg-gray-100 my-1" />
                  <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase">
                    Team Pages
                  </p>
                  {pagesICanEdit.map((page) => (
                    <button
                      key={page.pageOwner.id}
                      onClick={() => handleSwitchPage(page.pageOwner.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors ${
                        editingUser?.id === page.pageOwner.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="relative shrink-0">
                        <UserAvatar user={page.pageOwner} size={28} className="rounded-lg" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <p className="text-[12px] font-medium text-gray-900 truncate">
                          {page.pageOwner.name || 'Unknown'}
                        </p>
                        <p className="text-[10px] text-gray-400 truncate">
                          @{page.pageOwner.handle} · {page.role.toLowerCase()}
                        </p>
                      </div>
                      {editingUser?.id === page.pageOwner.id && (
                        <HugeiconsIcon
                          icon={CheckmarkCircle02Icon}
                          size={16}
                          strokeWidth={1.5}
                          className="text-blue-500 shrink-0"
                        />
                      )}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <div className={`flex-1 overflow-y-auto py-4 ${isCollapsed ? 'px-2' : 'px-3'}`}>
          <div className="mb-6">
            {!isCollapsed && (
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
                Main
              </p>
            )}
            <nav className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl transition-all duration-200 group ${
                      isCollapsed
                        ? 'p-2.5 justify-center'
                        : 'px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/10'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                    title={isCollapsed ? item.title : undefined}
                  >
                    <HugeiconsIcon
                      icon={item.icon}
                      size={20}
                      strokeWidth={1.5}
                      className={active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}
                    />
                    {!isCollapsed && (
                      <span className="text-[13px] font-medium">{item.title}</span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Admin Section */}
          {isAdmin && (
            <div className="mb-6">
              {!isCollapsed && (
                <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider px-3 mb-2">
                  Admin
                </p>
              )}
              {isCollapsed && <div className="w-8 h-px bg-purple-200 mx-auto mb-3" />}
              <nav className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                {adminNavItems.map((item) => {
                  const active = item.href === '/internal' 
                    ? router.pathname === '/internal'
                    : router.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl transition-all duration-200 group ${
                        isCollapsed
                          ? 'p-2.5 justify-center'
                          : 'px-3 py-2.5'
                      } ${
                        active
                          ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                          : 'text-gray-600 hover:bg-purple-50'
                      }`}
                      title={isCollapsed ? item.title : undefined}
                    >
                      <HugeiconsIcon
                        icon={item.icon}
                        size={20}
                        strokeWidth={1.5}
                        className={
                          active
                            ? 'text-white'
                            : 'text-purple-400 group-hover:text-purple-600'
                        }
                      />
                      {!isCollapsed && (
                        <span className="text-[13px] font-medium">{item.title}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Quick Actions */}
          <div>
            {!isCollapsed && (
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
                Quick Actions
              </p>
            )}
            {isCollapsed && <div className="w-8 h-px bg-gray-200 mx-auto mb-3" />}
            <div className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
              <a
                href={`${baseURL}/${displayUser?.handle || currentUser?.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-all duration-200 group ${
                  isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'
                }`}
                title={isCollapsed ? 'View Profile' : undefined}
              >
                <HugeiconsIcon
                  icon={LinkSquare01Icon}
                  size={20}
                  strokeWidth={1.5}
                  className="text-gray-400 group-hover:text-gray-600"
                />
                {!isCollapsed && (
                  <span className="text-[13px] font-medium">View Profile</span>
                )}
              </a>
              <button
                onClick={() => setIsShareOpen(true)}
                className={`flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-all duration-200 group ${
                  isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5 w-full'
                }`}
                title={isCollapsed ? 'Share' : undefined}
              >
                <HugeiconsIcon
                  icon={Share01Icon}
                  size={20}
                  strokeWidth={1.5}
                  className="text-gray-400 group-hover:text-gray-600"
                />
                {!isCollapsed && (
                  <span className="text-[13px] font-medium">Share</span>
                )}
              </button>
              <Link
                href="/support"
                className={`flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-all duration-200 group ${
                  isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'
                }`}
                title={isCollapsed ? 'Help' : undefined}
              >
                <HugeiconsIcon
                  icon={HelpCircleIcon}
                  size={20}
                  strokeWidth={1.5}
                  className="text-gray-400 group-hover:text-gray-600"
                />
                {!isCollapsed && (
                  <span className="text-[13px] font-medium">Help</span>
                )}
              </Link>
              <button
                onClick={() => setIsShortcutsOpen(true)}
                className={`flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-all duration-200 group ${
                  isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5 w-full'
                }`}
                title={isCollapsed ? 'Shortcuts' : undefined}
              >
                <HugeiconsIcon
                  icon={KeyboardIcon}
                  size={20}
                  strokeWidth={1.5}
                  className="text-gray-400 group-hover:text-gray-600"
                />
                {!isCollapsed && (
                  <span className="text-[13px] font-medium">Shortcuts</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Version & Sign Out */}
        <div className={`p-3 border-t border-gray-100 ${isCollapsed ? 'px-2' : ''}`}>
          {!isCollapsed && (
            <div className="flex justify-center mb-2">
              <VersionBadge className="text-[10px] px-1.5 py-0.5 bg-gray-100/80 text-gray-400" />
            </div>
          )}
          {isCollapsed ? (
            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="flex items-center justify-center p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 w-full"
              title="Sign out"
            >
              <HugeiconsIcon icon={Logout01Icon} size={20} strokeWidth={1.5} />
            </button>
          ) : (
            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="flex items-center justify-center gap-2 w-full h-10 text-[13px] font-medium text-gray-500 rounded-xl hover:bg-red-50 hover:text-red-500 transition-all duration-200"
            >
              <HugeiconsIcon icon={Logout01Icon} size={18} strokeWidth={1.5} />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>

      <ShareModal isOpen={isShareOpen} setIsOpen={setIsShareOpen} />
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />

      <AlertDialog.Root open={isLogoutConfirmOpen} onOpenChange={setIsLogoutConfirmOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] w-full max-w-sm bg-white rounded-xl p-5 shadow-xl border border-gray-200">
            <AlertDialog.Title className="text-base font-semibold text-gray-900">
              Sign out?
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-1.5 text-sm text-gray-500">
              You can sign back in anytime with the same account.
            </AlertDialog.Description>
            <div className="mt-4 flex gap-2 justify-end">
              <AlertDialog.Cancel className="h-9 px-4 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  onClick={handleLogout}
                  className="h-9 px-4 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                >
                  Sign out
                </button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
