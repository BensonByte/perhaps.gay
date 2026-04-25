import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  User,
  Mail,
  AlertTriangle,
  Ban,
  Crown,
  BadgeCheck,
  Trash2,
  Save,
  Shield,
  Copy,
  ExternalLink,
  Link2,
  MessageSquare,
  Settings,
  Eye,
  Calendar,
  Clock,
  Check,
  X,
  Loader2,
  Star,
  Building2,
  Heart,
  HandMetal,
  ShieldAlert,
  RefreshCw,
  MousePointerClick,
  FileText,
  Send,
  History,
  Plus,
} from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'links', label: 'Links', icon: Link2 },
  { id: 'shouts', label: 'Shouts', icon: MessageSquare },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'actions', label: 'Actions', icon: Settings },
];

function getInitials(name, handle) {
  if (name) {
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  if (handle) return handle.slice(0, 2).toUpperCase();
  return '??';
}

function getAvatarColor(id) {
  if (!id) return 'bg-gray-400';
  const colors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-emerald-500',
    'bg-rose-500',
    'bg-amber-500',
    'bg-cyan-500',
    'bg-indigo-500',
    'bg-pink-500',
    'bg-teal-500',
    'bg-orange-500',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function generateTicketId() {
  const randomChars = Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase();
  return `VIB-${randomChars}`;
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function StatusBadge({ show, icon: Icon, label, colorClasses }) {
  if (!show) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${colorClasses}`}
    >
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

// ─── User Header Card ──────────────────────────────────────────────────────────

function UserHeader({ userData }) {
  const [copied, setCopied] = useState(false);

  const copyId = () => {
    navigator.clipboard.writeText(userData.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
      <div className="flex flex-col sm:flex-row gap-5">
        {/* Avatar */}
        <div
          className={`w-16 h-16 rounded-full ${getAvatarColor(userData.id)} flex items-center justify-center text-white text-xl font-bold shrink-0`}
        >
          {getInitials(userData.name, userData.handle)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {userData.name || 'No name'}
              </h2>
              <p className="text-sm text-gray-500">
                @{userData.handle || 'unknown'}
              </p>
              <p className="text-sm text-gray-400 mt-0.5">{userData.email}</p>
            </div>
            <Link
              href={`/${userData.handle}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs text-purple-600 hover:text-purple-800 font-medium shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View public profile
            </Link>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <StatusBadge
              show={userData.isPro}
              icon={Crown}
              label="PRO"
              colorClasses="bg-amber-100 text-amber-700"
            />
            <StatusBadge
              show={userData.hasLifetimeAccess}
              icon={Star}
              label="Lifetime"
              colorClasses="bg-yellow-100 text-yellow-700"
            />
            <StatusBadge
              show={userData.isVerified}
              icon={BadgeCheck}
              label="Verified"
              colorClasses="bg-blue-100 text-blue-700"
            />
            <StatusBadge
              show={userData.isStaff}
              icon={Shield}
              label="Staff"
              colorClasses="bg-purple-100 text-purple-700"
            />
            <StatusBadge
              show={userData.isPartner}
              icon={HandMetal}
              label="Partner"
              colorClasses="bg-green-100 text-green-700"
            />
            <StatusBadge
              show={userData.isEarlySupporter}
              icon={Heart}
              label="Early Supporter"
              colorClasses="bg-pink-100 text-pink-700"
            />
            <StatusBadge
              show={userData.isCompany}
              icon={Building2}
              label="Company"
              colorClasses="bg-slate-100 text-slate-700"
            />
            <StatusBadge
              show={userData.isAdultContent}
              icon={ShieldAlert}
              label="Adult Content"
              colorClasses="bg-orange-100 text-orange-700"
            />
            <StatusBadge
              show={userData.isSuspended}
              icon={Ban}
              label="Suspended"
              colorClasses="bg-red-100 text-red-700"
            />
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3 text-xs text-gray-400">
            <button
              onClick={copyId}
              className="inline-flex items-center gap-1 hover:text-gray-600 transition-colors font-mono"
            >
              {copied ? (
                <Check className="w-3 h-3 text-green-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              ID: {userData.id}
            </button>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Created {formatDate(userData.createdAt)}
            </span>
            {userData.lastLogin && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Last login {formatDate(userData.lastLogin)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Overview Tab ───────────────────────────────────────────────────────────────

function OverviewTab({
  userData,
  setUserData,
  handleInputChange,
  handleCheckboxChange,
  handleSubmit,
  saving,
}) {
  const checkboxGroups = [
    {
      title: 'Pro Status',
      color: 'amber',
      items: [
        {
          field: 'isPro',
          label: 'Pro User (Current Pro Status)',
        },
        {
          field: 'hasLifetimeAccess',
          label: 'Has Purchased Pro (Lifetime Access)',
        },
      ],
    },
    {
      title: 'Verification & Special Status',
      color: 'blue',
      items: [
        { field: 'isVerified', label: 'Verified User' },
        { field: 'isStaff', label: 'Staff Member' },
        { field: 'isPartner', label: 'Partner Status' },
        { field: 'isEarlySupporter', label: 'Early Supporter Badge' },
      ],
    },
    {
      title: 'Profile Type',
      color: 'gray',
      items: [
        { field: 'isCompany', label: 'Company Profile' },
        { field: 'isAdultContent', label: 'Adult Content' },
      ],
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
          Basic Information
        </h3>
        <div className="grid gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={userData?.name || ''}
              onChange={handleInputChange('name')}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Handle
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                @
              </span>
              <input
                type="text"
                value={userData?.handle || ''}
                onChange={handleInputChange('handle')}
                className="w-full pl-7 pr-3 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio
            </label>
            <textarea
              value={userData?.bio || ''}
              onChange={handleInputChange('bio')}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm resize-none"
            />
          </div>
        </div>
      </div>

      {/* Account Status Toggles */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
          Account Status
        </h3>
        <div className="space-y-5">
          {checkboxGroups.map((group) => (
            <div key={group.title}>
              <p className="text-xs font-medium text-gray-500 mb-2">
                {group.title}
              </p>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <label
                    key={item.field}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={userData[item.field] || false}
                      onChange={handleCheckboxChange(item.field)}
                      className={`h-4 w-4 rounded border-gray-300 text-${group.color}-600 focus:ring-${group.color}-500`}
                    />
                    <span className="text-sm text-gray-700">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

// ─── Links Tab ──────────────────────────────────────────────────────────────────

function LinksTab({ userId, deleteLink }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLinks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/internal/users/${userId}/links`);
      setLinks(response.data.links || response.data || []);
    } catch (err) {
      setError('Failed to load links');
      console.error('Failed to fetch links:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleDelete = async (linkId) => {
    if (!confirm('Are you sure you want to delete this link?')) return;
    try {
      await deleteLink(linkId);
      setLinks((prev) => prev.filter((l) => l.id !== linkId));
      toast.success('Link deleted');
    } catch {
      toast.error('Failed to delete link');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center">
        <p className="text-sm text-red-500 mb-3">{error}</p>
        <button
          onClick={fetchLinks}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
        <Link2 className="w-8 h-8 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-500">No links found for this user.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">
          {links.length} link{links.length !== 1 ? 's' : ''}
        </p>
        <button
          onClick={fetchLinks}
          className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-left">
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Title
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                URL
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider text-center">
                Clicks
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider text-center">
                Status
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Created
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wider text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {links.map((link) => (
              <tr key={link.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                  {link.title || 'Untitled'}
                </td>
                <td className="px-5 py-3 text-gray-500 max-w-[250px] truncate">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-purple-600 transition-colors"
                  >
                    {link.url}
                  </a>
                </td>
                <td className="px-5 py-3 text-center">
                  <span className="inline-flex items-center gap-1 text-gray-600">
                    <MousePointerClick className="w-3.5 h-3.5 text-gray-400" />
                    {link.clicks ?? 0}
                  </span>
                </td>
                <td className="px-5 py-3 text-center">
                  {link.archived ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                      Archived
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded-full">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-gray-400 text-xs whitespace-nowrap">
                  {formatDate(link.createdAt)}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Shouts Tab ─────────────────────────────────────────────────────────────────

function ShoutsTab({ userId, deleteShout }) {
  const [shouts, setShouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchShouts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/internal/users/${userId}/shouts`);
      setShouts(response.data.shouts || response.data || []);
    } catch (err) {
      setError('Failed to load shouts');
      console.error('Failed to fetch shouts:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchShouts();
  }, [fetchShouts]);

  const handleDelete = async (shoutId) => {
    if (!confirm('Are you sure you want to delete this shout?')) return;
    try {
      await deleteShout(shoutId);
      setShouts((prev) => prev.filter((s) => s.id !== shoutId));
      toast.success('Shout deleted');
    } catch {
      toast.error('Failed to delete shout');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center">
        <p className="text-sm text-red-500 mb-3">{error}</p>
        <button
          onClick={fetchShouts}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  if (shouts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
        <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-3" />
        <p className="text-sm text-gray-500">No shouts found for this user.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-sm font-medium text-gray-700">
          {shouts.length} shout{shouts.length !== 1 ? 's' : ''}
        </p>
        <button
          onClick={fetchShouts}
          className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      {shouts.map((shout) => (
        <div
          key={shout.id}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 whitespace-pre-wrap break-words">
                {shout.content || shout.message || shout.text || 'No content'}
              </p>
              <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                <span>{formatDate(shout.createdAt)}</span>
                {shout.likes !== undefined && (
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    {shout.likes}
                  </span>
                )}
                {shout.comments !== undefined && (
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {shout.comments}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => handleDelete(shout.id)}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
              title="Delete shout"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Notes Tab ──────────────────────────────────────────────────────────────────

function NotesTab({ userId }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await axios.get(`/api/internal/notes?userId=${userId}`);
      setNotes(res.data);
    } catch {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSubmitting(true);
    try {
      await axios.post('/api/internal/notes', { userId, content: newNote.trim() });
      setNewNote('');
      toast.success('Note added');
      fetchNotes();
    } catch {
      toast.error('Failed to add note');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('Delete this note?')) return;
    try {
      await axios.delete(`/api/internal/notes/${noteId}`);
      toast.success('Note deleted');
      fetchNotes();
    } catch {
      toast.error('Failed to delete note');
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Note */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Plus className="w-4 h-4 text-indigo-600" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">Add Internal Note</h3>
        </div>
        <form onSubmit={handleAddNote} className="space-y-3">
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add a staff-only note about this user..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/20 outline-none text-sm min-h-[100px] resize-y transition-all"
            maxLength={2000}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">{newNote.length}/2000</span>
            <button
              type="submit"
              disabled={submitting || !newNote.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Add Note
            </button>
          </div>
        </form>
      </div>

      {/* Notes List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
              <FileText className="w-4 h-4 text-gray-600" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900">Staff Notes ({notes.length})</h3>
          </div>
          <button onClick={fetchNotes} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        ) : notes.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">No internal notes yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notes.map((note) => (
              <div key={note.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-medium text-gray-900">{note.author?.name || 'Staff'}</span>
                      <span className="text-xs text-gray-400">@{note.author?.handle || 'unknown'}</span>
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-400">
                        {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                    title="Delete note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Actions Tab ────────────────────────────────────────────────────────────────

function ActionsTab({
  userData,
  setUserData,
  userId,
  handleEmailChange,
  handleAlert,
  handleSuspension,
  handleSuspend,
  handleRemoveLinks,
  handleDeleteShout,
  newEmail,
  setNewEmail,
  isChangingEmail,
  alertType,
  setAlertType,
  alertMessage,
  setAlertMessage,
  isSendingAlert,
  suspensionReason,
  setSuspensionReason,
  isSuspending,
  showSuspensionInput,
  setShowSuspensionInput,
  handleCheckboxChange,
}) {
  return (
    <div className="space-y-6">
      {/* Email Change */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Mail className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Change Email Address
            </h3>
            <p className="text-xs text-gray-400">
              Update the user&apos;s login email. A notification is sent to both
              addresses.
            </p>
          </div>
        </div>
        <form onSubmit={handleEmailChange} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Current Email
            </label>
            <input
              type="text"
              value={userData.email || 'Not set'}
              disabled
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              New Email
            </label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              placeholder="Enter new email address"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isChangingEmail}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            {isChangingEmail ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
            {isChangingEmail ? 'Changing...' : 'Change Email'}
          </button>
        </form>
      </div>

      {/* Send Alert */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Send Alert to User
            </h3>
            <p className="text-xs text-gray-400">
              The user will see this alert in-app and receive an email
              notification.
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Alert Type
            </label>
            <select
              value={alertType}
              onChange={(e) => setAlertType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
            >
              <option value="warning">Warning</option>
              <option value="info">Information</option>
              <option value="violation">Policy Violation</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Alert Message
            </label>
            <textarea
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              placeholder="Enter the alert message that the user will see..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm resize-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAlert}
            disabled={isSendingAlert}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {isSendingAlert ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            {isSendingAlert ? 'Sending...' : 'Send Alert'}
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-red-900">Danger Zone</h3>
            <p className="text-xs text-red-400">
              These actions are destructive and may be irreversible.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Suspension */}
          <div className="border border-red-100 rounded-xl p-4 bg-red-50/50">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Account Suspension
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Suspended accounts cannot be accessed and redirect to a
                  suspension page.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={userData.isSuspended || showSuspensionInput}
                  onChange={handleCheckboxChange('isSuspended')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600" />
              </label>
            </div>

            {showSuspensionInput && (
              <div className="mt-3 space-y-3">
                <textarea
                  value={suspensionReason}
                  onChange={(e) => setSuspensionReason(e.target.value)}
                  placeholder="Enter the reason for suspension (shown to the user)..."
                  rows={3}
                  className="w-full px-3 py-2 border border-red-200 rounded-lg bg-white text-sm resize-none focus:border-red-300 focus:ring-2 focus:ring-red-500/20 outline-none transition-all"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSuspensionInput(false);
                      setSuspensionReason('');
                      setUserData((prev) => ({
                        ...prev,
                        isSuspended: false,
                      }));
                    }}
                    className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSuspend}
                    className="px-3 py-1.5 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Suspend Account
                  </button>
                </div>
              </div>
            )}

            {/* Alternate suspension form (with reason) */}
            {!showSuspensionInput && !userData.isSuspended && (
              <form onSubmit={handleSuspension} className="mt-3 space-y-3">
                <textarea
                  value={suspensionReason}
                  onChange={(e) => setSuspensionReason(e.target.value)}
                  placeholder="Enter the reason for suspension..."
                  rows={3}
                  className="w-full px-3 py-2 border border-red-200 rounded-lg bg-white text-sm resize-none focus:border-red-300 focus:ring-2 focus:ring-red-500/20 outline-none transition-all"
                  required
                />
                <button
                  type="submit"
                  disabled={isSuspending}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                >
                  {isSuspending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Ban className="w-4 h-4" />
                  )}
                  {isSuspending ? 'Suspending...' : 'Suspend User'}
                </button>
              </form>
            )}
          </div>

          {/* Content Moderation */}
          <div className="border border-red-100 rounded-xl p-4 bg-red-50/50">
            <p className="text-sm font-medium text-gray-900 mb-1">
              Content Moderation
            </p>
            <p className="text-xs text-gray-500 mb-3">
              Remove user-generated content. These actions cannot be undone.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRemoveLinks}
                className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 text-red-700 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Remove All Links
              </button>
              <button
                type="button"
                onClick={handleDeleteShout}
                className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 text-red-700 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Delete Shout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────────────

export default function UserDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const [showSuspensionInput, setShowSuspensionInput] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [isSendingAlert, setIsSendingAlert] = useState(false);
  const [alertType, setAlertType] = useState('warning');
  const [alertMessage, setAlertMessage] = useState('');
  const [isSuspending, setIsSuspending] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;
      try {
        const response = await axios.get(`/api/internal/users/${id}`);
        setUserData(response.data);
      } catch (error) {
        toast.error('Failed to fetch user data');
        router.push('/internal/users');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, router]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleInputChange = (field) => (e) => {
    setUserData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleCheckboxChange = (field) => async (e) => {
    const checked = e.target.checked;
    const updates = { ...userData };
    updates[field] = checked;

    if (field === 'isSuspended') {
      if (checked) {
        setShowSuspensionInput(true);
        return;
      } else {
        try {
          await axios.post(`/api/internal/suspend/${userData.id}`, {
            suspended: false,
          });
          toast.success('User has been unsuspended');
          setUserData((prev) => ({ ...prev, isSuspended: false }));
          return;
        } catch {
          toast.error('Failed to update suspension status');
          return;
        }
      }
    }

    if (field === 'isPro' || field === 'hasLifetimeAccess') {
      try {
        const response = await axios.patch(`/api/internal/users/${id}`, {
          ...updates,
          isPro: field === 'hasLifetimeAccess' ? true : checked,
          hasLifetimeAccess:
            field === 'hasLifetimeAccess' ? checked : updates.hasLifetimeAccess,
        });
        setUserData(response.data);
        toast.success('Changes saved successfully');
        return;
      } catch {
        toast.error('Failed to update pro status');
        return;
      }
    }

    try {
      setUserData(updates);
      await axios.patch(`/api/internal/users/${id}`, updates);
      toast.success('Changes saved successfully');
    } catch {
      toast.error('Failed to save changes');
      setUserData((prev) => ({ ...prev, [field]: !checked }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.patch(`/api/internal/users/${id}`, userData);
      toast.success('User updated successfully');
    } catch {
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!newEmail.trim()) {
      toast.error('Please enter a new email address');
      return;
    }

    setIsChangingEmail(true);
    try {
      const response = await axios.post('/api/internal/change-email', {
        userId: id,
        newEmail: newEmail.trim(),
      });

      if (response.data.success) {
        const shortTicketId = generateTicketId();
        await axios.post('/api/internal/send-email-change-notification', {
          email: userData.email,
          userName: userData.name || 'User',
          newEmail: newEmail.trim(),
          shortTicketId,
        });
        setUserData((prev) => ({ ...prev, email: newEmail.trim() }));
        setNewEmail('');
        toast.success('Email changed successfully');
      } else {
        throw new Error(response.data.error || 'Failed to change email');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.error || error.message || 'Failed to change email'
      );
    } finally {
      setIsChangingEmail(false);
    }
  };

  const handleAlert = async (e) => {
    if (e) e.preventDefault();
    if (!alertMessage.trim()) {
      toast.error('Please enter an alert message');
      return;
    }

    setIsSendingAlert(true);
    try {
      const response = await axios.post(`/api/internal/alerts/${id}`, {
        type: alertType,
        message: alertMessage.trim(),
      });

      if (response.data.success) {
        const shortTicketId = generateTicketId();
        await axios.post('/api/internal/send-user-notification', {
          email: userData.email,
          userName: userData.name || 'User',
          type: 'alert',
          message: alertMessage.trim(),
          shortTicketId,
        });
        toast.success('Alert sent successfully');
        setAlertMessage('');
        setAlertType('warning');
      } else {
        throw new Error(response.data.error || 'Failed to send alert');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.error || error.message || 'Failed to send alert'
      );
    } finally {
      setIsSendingAlert(false);
    }
  };

  const handleSuspension = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!suspensionReason.trim()) {
      toast.error('Please enter a suspension reason');
      return;
    }

    setIsSuspending(true);
    try {
      const response = await axios.post(`/api/internal/suspend/${id}`, {
        suspended: true,
        reason: suspensionReason.trim(),
      });

      if (response.data.success) {
        toast.success('User suspended successfully');
        setSuspensionReason('');
        setUserData((prev) => ({ ...prev, isSuspended: true }));
      } else {
        throw new Error(response.data.error || 'Failed to suspend user');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          error.message ||
          'Failed to suspend user'
      );
    } finally {
      setIsSuspending(false);
    }
  };

  const handleSuspend = async () => {
    if (!suspensionReason.trim()) {
      toast.error('Please provide a reason for suspension');
      return;
    }

    try {
      await axios.post(`/api/internal/suspend/${userData.id}`, {
        suspended: true,
        reason: suspensionReason,
      });
      toast.success('User has been suspended');
      setShowSuspensionInput(false);
      setSuspensionReason('');
      setUserData((prev) => ({ ...prev, isSuspended: true }));
    } catch {
      toast.error('Failed to suspend user');
    }
  };

  const handleRemoveLinks = async () => {
    if (
      !confirm(
        "Are you sure you want to remove all links from this user's bio? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await axios.post(`/api/internal/moderate/${userData.id}/remove-links`);
      toast.success('Links removed from bio');
      const response = await axios.get(`/api/internal/users/${id}`);
      setUserData(response.data);
    } catch {
      toast.error('Failed to remove links');
    }
  };

  const handleDeleteShout = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this user's shout? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await axios.post(`/api/internal/moderate/${userData.id}/shout`);
      toast.success('Shout deleted successfully');
      const response = await axios.get(`/api/internal/users/${id}`);
      setUserData(response.data);
    } catch {
      toast.error('Failed to delete shout');
    }
  };

  const deleteLink = async (linkId) => {
    await axios.delete(`/api/internal/moderate/links/${linkId}`);
  };

  const deleteShout = async (shoutId) => {
    await axios.delete(`/api/internal/moderate/shouts/${shoutId}`);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  if (loading || !userData) {
    return (
      <AdminLayout title="User">
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </AdminLayout>
    );
  }

  const pageTitle = userData.name
    ? `${userData.name} (@${userData.handle})`
    : `@${userData.handle || 'User'}`;

  return (
    <AdminLayout title={pageTitle}>
      {/* Back to users */}
      <div className="mb-4">
        <Link
          href="/internal/users"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <Eye className="w-4 h-4" />
          Back to Users
        </Link>
      </div>

      {/* User Header Card */}
      <UserHeader userData={userData} />

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-0 -mb-px" aria-label="Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-gray-900 text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <OverviewTab
          userData={userData}
          setUserData={setUserData}
          handleInputChange={handleInputChange}
          handleCheckboxChange={handleCheckboxChange}
          handleSubmit={handleSubmit}
          saving={saving}
        />
      )}

      {activeTab === 'links' && (
        <LinksTab userId={id} deleteLink={deleteLink} />
      )}

      {activeTab === 'shouts' && (
        <ShoutsTab userId={id} deleteShout={deleteShout} />
      )}

      {activeTab === 'notes' && (
        <NotesTab userId={id} />
      )}

      {activeTab === 'actions' && (
        <ActionsTab
          userData={userData}
          setUserData={setUserData}
          userId={id}
          handleEmailChange={handleEmailChange}
          handleAlert={handleAlert}
          handleSuspension={handleSuspension}
          handleSuspend={handleSuspend}
          handleRemoveLinks={handleRemoveLinks}
          handleDeleteShout={handleDeleteShout}
          newEmail={newEmail}
          setNewEmail={setNewEmail}
          isChangingEmail={isChangingEmail}
          alertType={alertType}
          setAlertType={setAlertType}
          alertMessage={alertMessage}
          setAlertMessage={setAlertMessage}
          isSendingAlert={isSendingAlert}
          suspensionReason={suspensionReason}
          setSuspensionReason={setSuspensionReason}
          isSuspending={isSuspending}
          showSuspensionInput={showSuspensionInput}
          setShowSuspensionInput={setShowSuspensionInput}
          handleCheckboxChange={handleCheckboxChange}
        />
      )}
    </AdminLayout>
  );
}

export async function getServerSideProps(context) {
  const { getServerSession } = await import('next-auth');
  const { authOptions } = await import('@/pages/api/auth/[...nextauth]');

  const session = await getServerSession(context.req, context.res, authOptions);

  if (!session?.user?.id) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }

  const { db } = await import('@/lib/db');

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { email: true },
  });

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return {
      redirect: {
        destination: '/admin',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}
