import { motion } from 'framer-motion';
import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';

// Changelog data structure
const CHANGELOGS = [
  {
    version: "1.0.1",
    date: "April 4, 2025",
    changes: [
      {
        type: "feature",
        title: "Embedded Media Players",
        description: "Added support for YouTube, Spotify, Apple Music, SoundCloud, and Twitch embeds in link cards.",
        details: [
          "YouTube videos and shorts are now playable directly in your profile",
          "Spotify tracks, albums, and playlists can be previewed",
          "Apple Music integration for song previews", 
          "SoundCloud tracks with custom player",
          "Twitch channel live streams"
        ]
      }
    ]
  }
];

const getTypeStyles = (type) => {
  switch (type) {
    case 'feature':
      return {
        bg: 'bg-blue-500/10',
        text: 'text-blue-600',
        border: 'border-blue-500/20'
      };
    case 'security':
      return {
        bg: 'bg-red-500/10',
        text: 'text-red-600',
        border: 'border-red-500/20'
      };
    case 'improvement':
      return {
        bg: 'bg-green-500/10',
        text: 'text-green-600',
        border: 'border-green-500/20'
      };
    default:
      return {
        bg: 'bg-gray-500/10',
        text: 'text-gray-600',
        border: 'border-gray-500/20'
      };
  }
};

export default function Changelogs() {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} | Changelogs</title>
        <meta name="description" content="Latest updates and improvements to Perhaps Links" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="mb-12">
            <Link 
              href="/admin/customize"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Changelogs</h1>
            <p className="text-gray-600">Track the latest updates and improvements to Perhaps Links</p>
          </div>

          {/* Changelog List */}
          <div className="space-y-16">
            {CHANGELOGS.map((log, index) => (
              <motion.div
                key={log.version}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {/* Version marker */}
                <div className="flex items-baseline gap-4 mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Version {log.version}</h2>
                  <span className="text-gray-500">{log.date}</span>
                </div>

                {/* Changes */}
                <div className="space-y-8">
                  {log.changes.map((change, changeIndex) => {
                    const styles = getTypeStyles(change.type);
                    return (
                      <motion.div
                        key={`${log.version}-${changeIndex}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (index * 0.1) + (changeIndex * 0.1) }}
                        className="relative"
                      >
                        <div className="flex items-start gap-4">
                          {/* Type Badge */}
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${styles.bg} ${styles.text} ${styles.border} capitalize`}>
                            {change.type}
                          </div>

                          {/* Content */}
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {change.title}
                            </h3>
                            <p className="text-gray-600 mb-4">{change.description}</p>
                            
                            {/* Details */}
                            {change.details && (
                              <ul className="space-y-2">
                                {change.details.map((detail, i) => (
                                  <li key={i} className="flex items-center gap-2 text-gray-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                    {detail}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Timeline connector */}
                {index < CHANGELOGS.length - 1 && (
                  <div className="absolute left-[7.5rem] top-[4rem] bottom-[-4rem] w-px bg-gray-200" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}