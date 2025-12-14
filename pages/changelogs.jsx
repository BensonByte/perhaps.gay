import { motion } from 'framer-motion';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft, Link2 } from 'lucide-react';
import { useState, useEffect } from 'react';

const CHANGELOGS = [
  {
    version: '2.0.0',
    date: 'December 14, 2025',
    changes: [
      {
        type: 'redesign',
        title: 'Complete UI Overhaul',
        description:
          'Redesigned the entire application with a clean, minimal aesthetic inspired by modern design principles.',
        details: [
          'New sleek landing page with white/gray color scheme',
          'Redesigned login and registration with split-screen layout',
          'Updated all onboarding pages with minimal styling',
          'Cleaner admin dashboard and settings pages',
          'New full-frame profile preview instead of phone mockup',
          'Redesigned all modals, alerts, and dialogs',
          'Updated legal pages (Privacy, Terms, Returns, Data Sharing)',
          'New careers, appeals, and support page designs',
        ],
      },
      {
        type: 'improvement',
        title: 'Profile Page Updates',
        description:
          'Cleaner public profile pages that still respect user customizations.',
        details: [
          'More compact link cards with subtle hover effects',
          'Refined social icons with cleaner styling',
          'Updated contact info display',
          'Cleaner shout cards with smaller avatars',
          'Simplified promo banner for non-PRO users',
          'Updated adult content warning modal',
        ],
      },
      {
        type: 'feature',
        title: 'Improved Form Interactions',
        description: 'Better usability across form elements.',
        details: [
          'Clickable checkbox labels in registration',
          'Improved input focus states',
          'Better error messaging',
        ],
      },
      {
        type: 'security',
        title: 'Expanded Restricted Handles',
        description:
          'Added more blocked handles to prevent impersonation and system conflicts.',
        details: [
          'New routes (careers, shout, verify-request, data-sharing)',
          'Common system words (admin, support, help, etc.)',
          'Competitor names protection',
          'Attack vector prevention (test, debug, staging)',
        ],
      },
    ],
  },
  {
    version: '1.0.1',
    date: 'April 4, 2025',
    changes: [
      {
        type: 'feature',
        title: 'Embedded Media Players',
        description:
          'Added support for YouTube, Spotify, Apple Music, SoundCloud, and Twitch embeds in link cards.',
        details: [
          'YouTube videos and shorts are now playable directly in your profile',
          'Spotify tracks, albums, and playlists can be previewed',
          'Apple Music integration for song previews',
          'SoundCloud tracks with custom player',
          'Twitch channel live streams',
        ],
      },
    ],
  },
];

const getTypeStyles = (type) => {
  switch (type) {
    case 'feature':
      return 'bg-blue-50 text-blue-700 border-blue-100';
    case 'security':
      return 'bg-red-50 text-red-700 border-red-100';
    case 'improvement':
      return 'bg-green-50 text-green-700 border-green-100';
    case 'redesign':
      return 'bg-purple-50 text-purple-700 border-purple-100';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-100';
  }
};

export default function Changelogs() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-white"
    >
      <Head>
        <title>{domain} | Changelogs</title>
      </Head>

      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gray-900 rounded-lg flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">{domain}</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Changelogs</h1>
          <p className="text-sm text-gray-500">
            Track the latest updates and improvements
          </p>
        </div>

        <div className="space-y-16">
          {CHANGELOGS.map((log, index) => (
            <motion.div
              key={log.version}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-baseline gap-3 mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  v{log.version}
                </h2>
                <span className="text-sm text-gray-400">{log.date}</span>
              </div>

              <div className="space-y-6">
                {log.changes.map((change, changeIndex) => (
                  <div
                    key={`${log.version}-${changeIndex}`}
                    className="bg-gray-50 rounded-xl p-5 border border-gray-100"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full border ${getTypeStyles(
                          change.type
                        )}`}
                      >
                        {change.type}
                      </span>
                    </div>
                    <h3 className="text-base font-medium text-gray-900 mb-1.5">
                      {change.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      {change.description}
                    </p>

                    {change.details && (
                      <ul className="space-y-1.5">
                        {change.details.map((detail, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-gray-500"
                          >
                            <span className="w-1 h-1 rounded-full bg-gray-300 mt-2 flex-shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </motion.div>
  );
}
