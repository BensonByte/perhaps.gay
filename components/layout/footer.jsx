import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  HelpCircleIcon,
  File01Icon,
  ShieldKeyIcon,
} from '@hugeicons/core-free-icons';
import VersionBadge from '@/components/shared/VersionBadge';

const COMPANY_LEGAL_NAME = 'KiteHouse Labs, LLC';

const footerLinks = [
  { label: 'Support', href: '/support', icon: HelpCircleIcon },
  { label: 'Terms', href: '/terms', icon: File01Icon },
  { label: 'Privacy', href: '/privacy', icon: ShieldKeyIcon },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto">
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-gray-500 order-2 sm:order-1">
              <span>© {currentYear} {COMPANY_LEGAL_NAME}</span>
              <VersionBadge />
            </div>
            <nav className="flex items-center gap-1 order-1 sm:order-2">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <HugeiconsIcon
                    icon={link.icon}
                    size={14}
                    strokeWidth={1.5}
                    className="text-gray-400"
                  />
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
