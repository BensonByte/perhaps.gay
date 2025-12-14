import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Link2,
  BarChart3,
  Palette,
  Settings,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import UserAccountNavDesktop from '@/components/utils/usernavbutton-desktop';
import ShareModal from '@/components/shared/modals/share-modal';
import { useState, useEffect } from 'react';
import useCurrentUser from '@/hooks/useCurrentUser';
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
  const baseURL = getCurrentBaseURL();

  const isActive = (href) => {
    if (href === '/admin') return router.pathname === '/admin';
    return router.pathname.startsWith(href);
  };

  const isAuthenticated = status === 'authenticated';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between h-12 px-4 max-w-screen-xl mx-auto">
          {/* Nav Links */}
          <nav className="flex items-center gap-1">
            {isAuthenticated &&
              navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md transition-colors ${
                      active
                        ? 'text-gray-900 font-medium'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.title}</span>
                  </Link>
                );
              })}
          </nav>

          {/* Right Actions */}
          {isAuthenticated && (
            <div className="flex items-center gap-1">
              <a
                href={`${baseURL}/${currentUser?.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-900 rounded-md"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="hidden sm:inline">View</span>
              </a>
              <button
                onClick={() => setIsShareOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-900 rounded-md"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>
              <UserAccountNavDesktop />
            </div>
          )}
        </div>
      </header>

      <ShareModal isOpen={isShareOpen} setIsOpen={setIsShareOpen} />
    </>
  );
}
