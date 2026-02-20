import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import AdminLayout from '@/components/layout/AdminLayout';
import { ADMIN_EMAILS } from '@/utils/constants';
import {
  Shield,
  UserPlus,
  Search,
  Loader2,
  X,
  Users,
  Crown,
  Eye,
} from 'lucide-react';

const ROLES = ['ADMIN', 'MODERATOR', 'SUPPORT'];

const ROLE_CONFIG = {
  ADMIN: {
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
    label: 'Admin',
  },
  MODERATOR: {
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    label: 'Moderator',
  },
  SUPPORT: {
    color: 'bg-green-100 text-green-700 border-green-200',
    dot: 'bg-green-500',
    label: 'Support',
  },
};

const ROLE_PERMISSIONS = {
  SUPPORT: [
    'View users',
    'View reports',
    'Send email',
    'View notes',
    'Create notes',
  ],
  MODERATOR: [
    'All Support permissions',
    'Edit users',
    'Suspend users',
    'Delete content',
    'Resolve reports',
    'Send alerts',
    'Manage gift codes',
    'Manage broadcast',
  ],
  ADMIN: [
    'All Moderator permissions',
    'Manage staff',
    'Manage roles',
    'Manage changelogs',
    'Manage blog',
    'Manage marketing',
    'View audit log',
  ],
};

function RoleBadge({ role }) {
  if (!role) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
        Legacy
      </span>
    );
  }

  const config = ROLE_CONFIG[role];
  if (!config) return null;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-full ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export default function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('SUPPORT');
  const [adding, setAdding] = useState(false);

  const [showPermissions, setShowPermissions] = useState(null);

  const fetchStaff = useCallback(async () => {
    try {
      const res = await axios.get('/api/internal/staff');
      setStaff(res.data);
    } catch (error) {
      toast.error('Failed to load staff members');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const searchUsers = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await axios.get(`/api/internal/search?q=${encodeURIComponent(searchQuery.trim())}`);
      const results = Array.isArray(res.data) ? res.data : res.data.results || [];
      const staffIds = new Set(staff.map((s) => s.id));
      setSearchResults(results.filter((u) => !staffIds.has(u.id)));
    } catch (error) {
      if (error.response?.status === 404) {
        setSearchResults([]);
      } else {
        toast.error('Search failed');
      }
    } finally {
      setSearching(false);
    }
  };

  const addStaff = async () => {
    if (!selectedUser || !newRole) return;
    setAdding(true);
    try {
      await axios.patch('/api/internal/staff', {
        userId: selectedUser.id,
        staffRole: newRole,
      });
      toast.success(`${selectedUser.handle || selectedUser.name} added as ${newRole}`);
      setSelectedUser(null);
      setSearchQuery('');
      setSearchResults([]);
      setNewRole('SUPPORT');
      await fetchStaff();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add staff member');
    } finally {
      setAdding(false);
    }
  };

  const updateRole = async (userId, role) => {
    setUpdatingId(userId);
    try {
      await axios.patch('/api/internal/staff', {
        userId,
        staffRole: role,
      });
      toast.success('Role updated');
      await fetchStaff();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const removeStaff = async (member) => {
    const confirmed = window.confirm(
      `Remove ${member.handle || member.name} from staff? They will lose all staff permissions.`
    );
    if (!confirmed) return;

    setUpdatingId(member.id);
    try {
      await axios.patch('/api/internal/staff', {
        userId: member.id,
        staffRole: null,
      });
      toast.success(`${member.handle || member.name} removed from staff`);
      await fetchStaff();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to remove staff member');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout title="Staff Management">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-600" />
              Staff Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage staff roles and permissions.
            </p>
          </div>
          <div className="text-sm text-gray-500">
            {staff.length} staff member{staff.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Add Staff Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">Add Staff Member</h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by handle or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchUsers()}
                className="w-full h-10 pl-9 pr-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
              />
            </div>
            <button
              onClick={searchUsers}
              disabled={searching || !searchQuery.trim()}
              className="h-10 px-4 text-sm font-medium text-white bg-gray-900 rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && !selectedUser && (
            <div className="mt-3 border border-gray-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
              {searchResults.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                >
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Users className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user.name || 'Unnamed'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      @{user.handle} · {user.email}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {searchResults.length === 0 && searchQuery && !searching && !selectedUser && (
            <p className="mt-3 text-sm text-gray-500">No users found matching your search.</p>
          )}

          {/* Selected User */}
          {selectedUser && (
            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-purple-50 border border-purple-100 rounded-xl">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-purple-700" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {selectedUser.name || 'Unnamed'}
                  </p>
                  <p className="text-xs text-gray-600 truncate">
                    @{selectedUser.handle} · {selectedUser.email}
                  </p>
                </div>
                <button
                  onClick={() => { setSelectedUser(null); setSearchResults([]); }}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="h-9 px-3 text-sm border border-purple-200 rounded-lg bg-white focus:ring-2 focus:ring-purple-500/20 outline-none"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>{ROLE_CONFIG[role].label}</option>
                  ))}
                </select>
                <button
                  onClick={addStaff}
                  disabled={adding}
                  className="h-9 px-4 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Permissions Reference */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Role Permissions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ROLES.map((role) => {
              const config = ROLE_CONFIG[role];
              return (
                <div key={role} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <RoleBadge role={role} />
                    {role === 'ADMIN' && <Crown className="w-4 h-4 text-amber-500" />}
                  </div>
                  <ul className="space-y-1.5">
                    {ROLE_PERMISSIONS[role].map((perm) => (
                      <li key={perm} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className={`w-1 h-1 rounded-full ${config.dot}`} />
                        {perm}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Staff Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center">
                <Shield className="w-4 h-4 text-purple-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Current Staff</h2>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : staff.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500">
              No staff members found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Handle</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Last Login</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {staff.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-gray-900">
                        {member.name || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        @{member.handle}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {member.email}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <select
                            value={member.staffRole || ''}
                            onChange={(e) => {
                              const val = e.target.value || null;
                              if (val === null) {
                                removeStaff(member);
                              } else {
                                updateRole(member.id, val);
                              }
                            }}
                            disabled={updatingId === member.id}
                            className="h-8 px-2 text-xs border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-purple-500/20 outline-none disabled:opacity-50"
                          >
                            {ROLES.map((role) => (
                              <option key={role} value={role}>{ROLE_CONFIG[role].label}</option>
                            ))}
                            <option value="">Remove role</option>
                          </select>
                          {updatingId === member.id && (
                            <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                          )}
                          <RoleBadge role={member.staffRole} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">
                        {member.lastLoginAt
                          ? new Date(member.lastLoginAt).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setShowPermissions(showPermissions === member.id ? null : member.id)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="View permissions"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeStaff(member)}
                          disabled={updatingId === member.id}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 ml-1"
                          title="Remove from staff"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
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
    select: { email: true, staffRole: true },
  });

  const isAdmin =
    user?.staffRole === 'ADMIN' ||
    (user?.email && ADMIN_EMAILS.includes(user.email));

  if (!isAdmin) {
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
