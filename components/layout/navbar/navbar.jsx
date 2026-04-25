import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Link2,
  BarChart3,
  Palette,
  Settings,
  Share2,
  ExternalLink,
  Sparkles,
  Menu,
  X,
  ChevronDown,
  Users,
  Check,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import UserAccountNavDesktop from '@/components/utils/usernavbutton-desktop';
import ShareModal from '@/components/shared/modals/share-modal';
import { useState, useEffect, useRef } from 'react';
import useCurrentUser from '@/hooks/useCurrentUser';
import useEditingContext from '@/hooks/useEditingContext';
import { getCurrentBaseURL } from '@/utils/helpers';

const navItems = [
  { title: 'Links', href: '/admin', icon: Link2 },
  { title: 'Appearance', href: '/admin/customize', icon: Palette },
  { title: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { title: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function Navbar() {
  const { status } = useSession();
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPageSwitcherOpen, setIsPageSwitcherOpen] = useState(false);
  const pageSwitcherRef = useRef(null);
  const baseURL = getCurrentBaseURL();

  const { 
    editingUser, 
    isEditingOwnPage, 
    pagesICanEdit, 
    switchToPage 
  } = useEditingContext();

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === '/admin';
    return router.pathname.startsWith(href);
  };

  const isAuthenticated = status === 'authenticated';

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [router.pathname]);

  // Close page switcher when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pageSwitcherRef.current && !pageSwitcherRef.current.contains(event.target)) {
        setIsPageSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get display name for current editing context
  const currentEditingName = isEditingOwnPage 
    ? (currentUser?.handle ? `@${currentUser.handle}` : 'My Page')
    : (editingUser?.handle ? `@${editingUser.handle}` : 'Page');

  const currentEditingHandle = isEditingOwnPage ? currentUser?.handle : editingUser?.handle;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200/50">
        <div className="flex items-center justify-between h-14 px-4 max-w-screen-xl mx-auto">
          {/* Logo & Brand with Page Switcher */}
          <div className="flex items-center gap-6">
            <div className="relative" ref={pageSwitcherRef}>
              <button 
                onClick={() => pagesICanEdit.length > 0 ? setIsPageSwitcherOpen(!isPageSwitcherOpen) : null}
                className="flex items-center gap-2 group"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow ${
                  isEditingOwnPage 
                    ? 'bg-gradient-to-br from-gray-900 to-gray-700' 
                    : 'bg-gradient-to-br from-blue-600 to-blue-500'
                }`}>
                  {isEditingOwnPage ? (
                    <Sparkles className="w-4 h-4 text-white" />
                  ) : (
                    <Users className="w-4 h-4 text-white" />
                  )}
                </div>
                <span className="font-semibold text-gray-900 hidden sm:block">
                  {currentEditingName}
                </span>
                {pagesICanEdit.length > 0 && (
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform hidden sm:block ${isPageSwitcherOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {/* Page Switcher Dropdown */}
              {isPageSwitcherOpen && pagesICanEdit.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Switch page</p>
                  </div>
                  
                  {/* My Page */}
                  <button
                    onClick={() => { switchToPage(null); setIsPageSwitcherOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                  >
                    <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                      {currentUser?.image ? (
                        <img src={currentUser.image} alt="" className="w-7 h-7 rounded-full" />
                      ) : (
                        <span className="text-xs font-medium text-gray-600">{currentUser?.name?.[0] || '?'}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">My Page</p>
                      <p className="text-xs text-gray-500 truncate">@{currentUser?.handle}</p>
                    </div>
                    {isEditingOwnPage && <Check className="w-4 h-4 text-green-500" />}
                  </button>

                  {pagesICanEdit.length > 0 && (
                    <>
                      <div className="h-px bg-gray-100 my-1" />
                      <div className="px-3 py-1">
                        <p className="text-xs text-gray-400">Collaborating on</p>
                      </div>
                      {pagesICanEdit.map((page) => (
                        <button
                          key={page.id}
                          onClick={() => { switchToPage(page.pageOwner.id); setIsPageSwitcherOpen(false); }}
                          className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                        >
                          <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                            {page.pageOwner.image ? (
                              <img src={page.pageOwner.image} alt="" className="w-7 h-7 rounded-full" />
                            ) : (
                              <span className="text-xs font-medium text-gray-600">{page.pageOwner.name?.[0] || '?'}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{page.pageOwner.name || page.pageOwner.handle}</p>
                            <p className="text-xs text-gray-500 truncate">@{page.pageOwner.handle} • {page.role}</p>
                          </div>
                          {!isEditingOwnPage && editingUser?.id === page.pageOwner.id && (
                            <Check className="w-4 h-4 text-green-500" />
                          )}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center">
              <div className="flex items-center bg-gray-100/80 rounded-lg p-1">
                {isAuthenticated &&
                  navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-all ${
                          active
                            ? 'bg-white text-gray-900 font-medium shadow-sm'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.title}</span>
                      </Link>
                    );
                  })}
              </div>
            </nav>
          </div>

          {/* Right Actions */}
          {isAuthenticated && (
            <div className="flex items-center gap-2">
              {/* View Profile Button */}
              <a
                href={`${baseURL}/${currentEditingHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View</span>
              </a>

              {/* Share Button */}
              <button
                onClick={() => setIsShareOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition-colors shadow-sm"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>

              {/* User Avatar */}
              <div className="ml-1">
                <UserAccountNavDesktop />
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && isAuthenticated && (
          <div className="md:hidden border-t border-gray-100 bg-white">
            <nav className="p-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition-colors ${
                      active
                        ? 'bg-gray-100 text-gray-900 font-medium'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
              <div className="h-px bg-gray-100 my-2" />
              <a
                href={`${baseURL}/${currentEditingHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg"
              >
                <ExternalLink className="w-5 h-5" />
                <span>View Profile</span>
              </a>
            </nav>
          </div>
        )}
      </header>

      <ShareModal isOpen={isShareOpen} setIsOpen={setIsShareOpen} />
    </>
  );
}
