import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  DashboardSquare01Icon,
  UserMultipleIcon,
  GiftIcon,
  Mail01Icon,
  SidebarLeft01Icon,
  SidebarRight01Icon,
  ArrowLeft02Icon,
  Search01Icon,
  SecurityCheckIcon,
} from '@hugeicons/core-free-icons';
import VersionBadge from '@/components/shared/VersionBadge';

const navSections = [
  {
    label: 'Overview',
    items: [
      { title: 'Dashboard', href: '/internal', icon: DashboardSquare01Icon },
    ],
  },
  {
    label: 'Users',
    items: [
      { title: 'Users', href: '/internal/users', icon: UserMultipleIcon },
      { title: 'Moderation', href: '/internal/moderation', icon: SecurityCheckIcon },
      { title: 'Staff', href: '/internal/staff', icon: SecurityCheckIcon, requiredRole: 'ADMIN' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { title: 'Gift Codes', href: '/internal/tools/gift-codes', icon: GiftIcon },
      { title: 'Broadcast', href: '/internal/tools/broadcast', icon: Mail01Icon },
      { title: 'Email Change', href: '/internal/tools/email-change', icon: Mail01Icon },
      { title: 'Send Email', href: '/internal/tools/direct-email', icon: Mail01Icon },
    ],
  },
  {
    label: 'Content',
    items: [
      { title: 'Changelogs', href: '/internal/changelogs', icon: SidebarLeft01Icon },
      { title: 'Blog', href: '/internal/blog', icon: SidebarRight01Icon },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { title: 'Marketing', href: '/internal/marketing', icon: Mail01Icon },
      { title: 'Email Templates', href: '/internal/emails', icon: GiftIcon },
    ],
  },
];

const breadcrumbMap = {
  '/internal': 'Dashboard',
  '/internal/users': 'Users',
  '/internal/moderation': 'Moderation',
  '/internal/staff': 'Staff',
  '/internal/tools/gift-codes': 'Gift Codes',
  '/internal/tools/broadcast': 'Broadcast',
  '/internal/tools/email-change': 'Email Change',
  '/internal/tools/direct-email': 'Send Email',
  '/internal/changelogs': 'Changelogs',
  '/internal/blog': 'Blog',
  '/internal/marketing': 'Marketing',
  '/internal/emails': 'Email Templates',
};

function buildBreadcrumbs(pathname) {
  const crumbs = [{ label: 'Admin', href: '/internal' }];
  const mapped = breadcrumbMap[pathname];
  if (mapped && pathname !== '/internal') {
    const segments = pathname.replace('/internal/', '').split('/');
    if (segments.length > 1) {
      crumbs.push({ label: segments[0].charAt(0).toUpperCase() + segments[0].slice(1), href: null });
    }
    crumbs.push({ label: mapped, href: pathname });
  }
  return crumbs;
}

export default function AdminLayout({ children, title = 'Admin' }) {
  const router = useRouter();
  const { status } = useSession();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [staffRole, setStaffRole] = useState(null);
  const [adminVerified, setAdminVerified] = useState(false);
  const [domain, setDomain] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('adminSidebarCollapsed');
    if (saved !== null) {
      setIsCollapsed(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('adminSidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await axios.get('/api/internal/verify-admin');
        setIsAdmin(response.data.isAdmin === true);
        setStaffRole(response.data.staffRole || null);
      } catch {
        setIsAdmin(false);
        setStaffRole(null);
      } finally {
        setAdminVerified(true);
      }
    };

    if (status === 'authenticated') {
      verifyAdmin();
    } else if (status === 'unauthenticated') {
      setAdminVerified(true);
      setIsAdmin(false);
    }
  }, [status]);

  useEffect(() => {
    if (!isAdmin || !adminVerified) return;
    const fetchDomain = async () => {
      try {
        const response = await axios.get('/api/internal/domain');
        setDomain(response.data.domain);
      } catch {
        // silently fail
      }
    };
    fetchDomain();
  }, [isAdmin, adminVerified]);

  const isActive = (href) => {
    if (href === '/internal') return router.pathname === '/internal';
    return router.pathname.startsWith(href);
  };

  const breadcrumbs = buildBreadcrumbs(router.pathname);

  if (status === 'loading' || !adminVerified) {
    return (
      <>
        <Head>
          <title>{title} | Admin</title>
        </Head>
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-600 border-t-transparent" />
        </div>
      </>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <Head>
          <title>Access Denied | Admin</title>
        </Head>
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center max-w-sm">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HugeiconsIcon icon={SecurityCheckIcon} size={28} strokeWidth={1.5} className="text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-1">Access Denied</h1>
            <p className="text-sm text-gray-500 mb-6">
              You don&apos;t have permission to view this page.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <HugeiconsIcon icon={ArrowLeft02Icon} size={16} strokeWidth={1.5} />
              Back to App
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{title} | Admin</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <aside
          className={`fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200/80 flex flex-col z-40 transition-all duration-300 ${
            isCollapsed ? 'w-[72px]' : 'w-[260px]'
          }`}
        >
          {/* Header */}
          <div className={`p-3 border-b border-gray-100 ${isCollapsed ? 'px-3' : 'px-4'}`}>
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
              {!isCollapsed && (
                <div className="flex items-center gap-3 min-w-0 flex-1 p-1.5 -m-1.5">
                  <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg shadow-purple-600/20 shrink-0">
                    <HugeiconsIcon icon={SecurityCheckIcon} size={18} strokeWidth={1.5} className="text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-gray-900 truncate">Admin Panel</p>
                    <p className="text-[11px] text-gray-400 truncate">{domain || 'Loading...'}</p>
                  </div>
                </div>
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
          </div>

          {/* Navigation */}
          <div className={`flex-1 overflow-y-auto py-4 ${isCollapsed ? 'px-2' : 'px-3'}`}>
            {navSections.map((section, sectionIdx) => (
              <div key={section.label} className={sectionIdx > 0 ? 'mt-5' : ''}>
                {!isCollapsed && (
                  <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider px-3 mb-2">
                    {section.label}
                  </p>
                )}
                {isCollapsed && sectionIdx > 0 && (
                  <div className="w-8 h-px bg-purple-200 mx-auto mb-3" />
                )}
                <nav className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                  {section.items
                    .filter((item) => !item.requiredRole || item.requiredRole === staffRole)
                    .map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-xl transition-all duration-200 group ${
                          isCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5'
                        } ${
                          active
                            ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/10'
                            : 'text-gray-600 hover:bg-purple-50'
                        }`}
                        title={isCollapsed ? item.title : undefined}
                      >
                        <HugeiconsIcon
                          icon={item.icon}
                          size={20}
                          strokeWidth={1.5}
                          className={active ? 'text-white' : 'text-purple-400 group-hover:text-purple-600'}
                        />
                        {!isCollapsed && (
                          <span className="text-[13px] font-medium">{item.title}</span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className={`p-3 border-t border-gray-100 ${isCollapsed ? 'px-2' : ''}`}>
            {!isCollapsed && (
              <div className="flex justify-center mb-2">
                <VersionBadge className="text-[10px] px-1.5 py-0.5 bg-gray-100/80 text-gray-400" />
              </div>
            )}
            <Link
              href="/admin"
              className={`flex items-center gap-2 rounded-xl transition-all duration-200 group ${
                isCollapsed
                  ? 'p-2.5 justify-center'
                  : 'px-3 py-2.5 w-full'
              } text-gray-500 hover:bg-gray-100 hover:text-gray-700`}
              title={isCollapsed ? 'Back to App' : undefined}
            >
              <HugeiconsIcon
                icon={ArrowLeft02Icon}
                size={isCollapsed ? 20 : 18}
                strokeWidth={1.5}
                className="text-gray-400 group-hover:text-gray-600"
              />
              {!isCollapsed && (
                <span className="text-[13px] font-medium">Back to App</span>
              )}
            </Link>
          </div>
        </aside>

        {/* Main Area */}
        <div
          className={`min-h-screen transition-all duration-300 ${
            isCollapsed ? 'ml-[72px]' : 'ml-[260px]'
          }`}
        >
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/60">
            <div className="flex items-center justify-between px-6 h-14">
              {/* Breadcrumbs */}
              <nav className="flex items-center gap-1.5 text-sm">
                {breadcrumbs.map((crumb, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-gray-300">/</span>}
                    {crumb.href && i < breadcrumbs.length - 1 ? (
                      <Link href={crumb.href} className="text-gray-400 hover:text-gray-600 transition-colors">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className={i === breadcrumbs.length - 1 ? 'font-semibold text-gray-900' : 'text-gray-400'}>
                        {crumb.label}
                      </span>
                    )}
                  </span>
                ))}
              </nav>

              {/* Search */}
              <div className="relative">
                <HugeiconsIcon
                  icon={Search01Icon}
                  size={16}
                  strokeWidth={1.5}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Search..."
                  className="h-9 w-56 pl-9 pr-3 text-sm bg-gray-100/80 border border-transparent rounded-lg focus:bg-white focus:border-gray-200 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all placeholder:text-gray-400"
                  readOnly
                />
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="p-6">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
