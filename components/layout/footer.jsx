import Link from 'next/link';
import { Heart } from 'lucide-react';

const footerLinks = [
  { label: 'Support', href: '/support' },
  { label: 'Terms', href: '/terms' },
  { label: 'Privacy', href: '/privacy' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200/50 bg-white/30 mt-auto">
      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Links */}
          <nav className="flex items-center gap-4 order-2 sm:order-1">
            {footerLinks.map((link, idx) => (
              <span key={link.href} className="flex items-center gap-4">
                <Link
                  href={link.href}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {link.label}
                </Link>
                {idx < footerLinks.length - 1 && (
                  <span className="text-gray-200 hidden sm:inline">·</span>
                )}
              </span>
            ))}
          </nav>

          {/* Copyright */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 order-1 sm:order-2">
            <span>© {currentYear}</span>
            <span className="text-gray-200">·</span>
            <span className="flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}



