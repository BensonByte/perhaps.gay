import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  HelpCircleIcon,
  File01Icon,
  ShieldKeyIcon,
  FavouriteIcon,
} from '@hugeicons/core-free-icons';
import VersionBadge from '@/components/shared/VersionBadge';

const footerLinks = [
  { label: 'Support', href: '/support', icon: HelpCircleIcon },
  { label: 'Terms', href: '/terms', icon: File01Icon },
  { label: 'Privacy', href: '/privacy', icon: ShieldKeyIcon },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <div className="border-t border-gray-100 bg-white/60 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Links */}
            <nav className="flex items-center gap-1 order-2 sm:order-1">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all duration-200 group"
                >
                  <HugeiconsIcon
                    icon={link.icon}
                    size={14}
                    strokeWidth={1.5}
                    className="text-gray-300 group-hover:text-gray-500 transition-colors"
                  />
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Branding */}
            <div className="flex items-center gap-2 order-1 sm:order-2">
              <span className="text-[11px] text-gray-300">
                © {currentYear} Vibez
              </span>
              <span className="w-1 h-1 rounded-full bg-gray-200" />
              <span className="flex items-center gap-1 text-[11px] text-gray-400">
                Made with
                <HugeiconsIcon
                  icon={FavouriteIcon}
                  size={13}
                  strokeWidth={1.5}
                  className="text-rose-400"
                />
              </span>
              <VersionBadge />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
