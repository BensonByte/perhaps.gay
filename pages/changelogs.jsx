import { motion } from 'framer-motion';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Link2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

// Fallback changelogs for when database is empty
const FALLBACK_CHANGELOGS = [
  {
    version: '2.1.0',
    date: '2025-12-15',
    changes: [
      {
        type: 'feature',
        title: 'Team Collaboration',
        description:
          'Invite team members to manage your page. Perfect for brands, agencies, and creators with managers.',
        details: [
          'Invite collaborators via email with role-based permissions',
          'Editor role: edit profile, links, and themes',
          'Admin role: all editor permissions plus invite/remove collaborators',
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
    case 'bugfix':
      return 'bg-orange-50 text-orange-700 border-orange-100';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-100';
  }
};

export default function Changelogs() {
  const [domain, setDomain] = useState('');
  const [changelogs, setChangelogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setDomain(window.location.host);
  }, []);

  // Fetch changelogs from API
  useEffect(() => {
    const fetchChangelogs = async () => {
      try {
        const response = await axios.get('/api/internal/changelogs');
        if (response.data?.length > 0) {
          setChangelogs(response.data);
        } else {
          setChangelogs(FALLBACK_CHANGELOGS);
        }
      } catch {
        // Use fallback if API fails
        setChangelogs(FALLBACK_CHANGELOGS);
      } finally {
        setLoading(false);
      }
    };
    fetchChangelogs();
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

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-900 border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-16">
            {changelogs.map((log, index) => (
              <motion.div
                key={log.id || log.version}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-baseline gap-3 mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    v{log.version}
                  </h2>
                  <span className="text-sm text-gray-400">
                    {new Date(log.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <div className="space-y-6">
                  {log.changes.map((change, changeIndex) => (
                    <div
                      key={change.id || `${log.version}-${changeIndex}`}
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

                      {/* Changelog image */}
                      {change.image && (
                        <div className="mb-4 rounded-lg overflow-hidden border border-gray-200">
                          <Image
                            src={change.image}
                            alt={change.title}
                            width={800}
                            height={400}
                            className="w-full h-auto"
                          />
                        </div>
                      )}

                      {change.details && change.details.length > 0 && (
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
        )}
      </main>
    </motion.div>
  );
}
