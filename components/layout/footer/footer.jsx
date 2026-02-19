import Link from 'next/link';
import { Link2, Twitter, Github, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';
import VersionBadge from '@/components/shared/VersionBadge';

const Footer = ({ variant = 'minimal' }) => {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  // Minimal footer for admin/dashboard pages
  if (variant === 'minimal') {
    return (
      <footer className="mt-auto py-6 px-4 sm:px-6">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-neutral-400">
            <div className="flex items-center gap-3">
              <p>© {new Date().getFullYear()} {domain}</p>
              <VersionBadge className="text-neutral-400 bg-neutral-100/80" />
            </div>
            <div className="flex items-center gap-6">
              <Link
                href="/support"
                className="hover:text-neutral-600 transition-colors"
              >
                Support
              </Link>
              <Link
                href="/privacy"
                className="hover:text-neutral-600 transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="hover:text-neutral-600 transition-colors"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // Full footer for marketing pages
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Main Footer */}
        <div className="py-16 grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-neutral-900 rounded-md flex items-center justify-center">
                <Link2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-[15px] text-neutral-900 tracking-tight">
                {domain}
              </span>
            </Link>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">
              The link in bio platform for creators. Simple, beautiful, and
              free.
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Product
            </p>
            <ul className="space-y-3">
              {[
                { name: 'Features', href: '/admin' },
                { name: 'Pricing', href: '/onboarding/upgrade' },
                { name: 'Changelog', href: '/changelogs' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Company
            </p>
            <ul className="space-y-3">
              {[
                { name: 'Support', href: '/support' },
                { name: 'Appeals', href: '/appeals' },
                { name: 'Careers', href: '/careers' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-4">
              Legal
            </p>
            <ul className="space-y-3">
              {[
                { name: 'Privacy', href: '/privacy' },
                { name: 'Terms', href: '/terms' },
                { name: 'Refunds', href: '/returns' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-neutral-200 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <p className="text-sm text-neutral-400">
              © {new Date().getFullYear()} {domain}
            </p>
            <VersionBadge className="text-neutral-400 bg-neutral-100/80" />
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://x.com/InactiveBen"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/BensonByte"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Website"
              className="text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
