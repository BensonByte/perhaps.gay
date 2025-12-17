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
  Menu01Icon,
  Cancel01Icon,
  DashboardSquare01Icon,
  UserMultipleIcon,
  GiftIcon,
  Mail01Icon,
  UserCircleIcon,
  Layout01Icon,
} from '@hugeicons/core-free-icons';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';
import useCurrentUser from '@/hooks/useCurrentUser';
import { getCurrentBaseURL } from '@/utils/helpers';
import { UserAvatar } from '@/components/utils/avatar';
import ShareModal from '@/components/shared/modals/share-modal';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const navItems = [
  { title: 'Links', href: '/admin', icon: Link01Icon },
  { title: 'Appearance', href: '/admin/customize', icon: PaintBrushIcon },
  { title: 'Analytics', href: '/admin/analytics', icon: ChartHistogramIcon },
  { title: 'Settings', href: '/admin/settings', icon: Settings01Icon },
];

const adminNavItems = [
  { title: 'Dashboard', href: '/internal', icon: DashboardSquare01Icon },
  { title: 'Users', href: '/internal', icon: UserMultipleIcon },
  { title: 'Gift Codes', href: '/internal', icon: GiftIcon },
  { title: 'Emails', href: '/internal/emails', icon: Mail01Icon },
];

export default function MobileNav() {
  const { status } = useSession();
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const baseURL = getCurrentBaseURL();

  // Check if user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      if (currentUser?.isStaff) {
        try {
          const response = await axios.get('/api/internal/verify-admin');
          setIsAdmin(response.data.isAdmin);
        } catch {
          setIsAdmin(false);
        }
      }
    };
    checkAdmin();
  }, [currentUser?.isStaff]);

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === '/admin';
    if (href === '/internal') return router.pathname.startsWith('/internal');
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
      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white/80 backdrop-blur-xl border-b border-gray-100 z-40 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UserAvatar size={32} className="rounded-lg" />
          <div>
            <p className="text-[13px] font-semibold text-gray-900">
              @{currentUser?.handle || 'user'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsShareOpen(true)}
            className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <HugeiconsIcon icon={Share01Icon} size={20} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setIsMenuOpen(true)}
            className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-40 pb-safe">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.title}
                href={item.href}
                className="flex flex-col items-center justify-center gap-1 py-2 px-3"
              >
                <div
                  className={`p-2 rounded-xl transition-all duration-200 ${
                    active
                      ? 'bg-gray-900 shadow-lg shadow-gray-900/20'
                      : ''
                  }`}
                >
                  <HugeiconsIcon
                    icon={item.icon}
                    size={20}
                    strokeWidth={1.5}
                    className={active ? 'text-white' : 'text-gray-400'}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    active ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  {item.title}
                </span>
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/internal"
              className="flex flex-col items-center justify-center gap-1 py-2 px-3"
            >
              <div
                className={`p-2 rounded-xl transition-all duration-200 ${
                  router.pathname.startsWith('/internal')
                    ? 'bg-purple-600 shadow-lg shadow-purple-600/20'
                    : ''
                }`}
              >
                <HugeiconsIcon
                  icon={DashboardSquare01Icon}
                  size={20}
                  strokeWidth={1.5}
                  className={
                    router.pathname.startsWith('/internal')
                      ? 'text-white'
                      : 'text-purple-400'
                  }
                />
              </div>
              <span
                className={`text-[10px] font-medium ${
                  router.pathname.startsWith('/internal')
                    ? 'text-purple-600'
                    : 'text-purple-400'
                }`}
              >
                Admin
              </span>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Slide-out Menu */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Menu Panel */}
          <div className="md:hidden fixed top-0 right-0 bottom-0 w-[280px] bg-[#fafafa] z-50 flex flex-col animate-slide-in-right">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100">
              <span className="text-[13px] font-semibold text-gray-900">Menu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* User Card */}
            <div className="p-4">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <UserAvatar size={44} className="rounded-xl" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-gray-900 truncate">
                    {currentUser?.name || 'User'}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">
                    {currentUser?.email || ''}
                  </p>
                </div>
                {currentUser?.hasPurchasedPro && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-full">
                    PRO
                  </span>
                )}
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 px-4 overflow-y-auto">
              {/* Quick Actions */}
              <div className="mb-6">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
                  Quick Actions
                </p>
                <div className="space-y-1">
                  <a
                    href={`${baseURL}/${currentUser?.handle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                  >
                    <HugeiconsIcon
                      icon={LinkSquare01Icon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">View Profile</span>
                  </a>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsShareOpen(true);
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 w-full group"
                  >
                    <HugeiconsIcon
                      icon={Share01Icon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">Share</span>
                  </button>
                  <Link
                    href="/support"
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <HugeiconsIcon
                      icon={HelpCircleIcon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">Help & Support</span>
                  </Link>
                  <Link
                    href="/admin/layout"
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <HugeiconsIcon
                      icon={Layout01Icon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">Layout</span>
                  </Link>
                  <Link
                    href="/admin/account"
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <HugeiconsIcon
                      icon={UserCircleIcon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">Account Settings</span>
                  </Link>
                  <Link
                    href="/admin/settings/collaborators"
                    className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <HugeiconsIcon
                      icon={UserMultipleIcon}
                      size={20}
                      strokeWidth={1.5}
                      className="text-gray-400 group-hover:text-gray-600"
                    />
                    <span className="text-[13px] font-medium">Team</span>
                  </Link>
                </div>
              </div>

              {/* Admin Section */}
              {isAdmin && (
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
                    Admin
                  </p>
                  <div className="space-y-1">
                    {adminNavItems.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        className="flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 group"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <HugeiconsIcon
                          icon={item.icon}
                          size={20}
                          strokeWidth={1.5}
                          className="text-purple-400 group-hover:text-purple-600"
                        />
                        <span className="text-[13px] font-medium">{item.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sign Out */}
            <div className="p-4">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full h-11 bg-white border border-gray-100 text-[13px] font-medium text-gray-500 rounded-xl hover:bg-gray-50 hover:text-gray-700 hover:border-gray-200 transition-all duration-200 shadow-sm"
              >
                <HugeiconsIcon icon={Logout01Icon} size={18} strokeWidth={1.5} />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </>
      )}

      <ShareModal isOpen={isShareOpen} setIsOpen={setIsShareOpen} />
    </>
  );
}

