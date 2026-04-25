import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '@/components/layout/Layout';
import {
  Users,
  UserPlus,
  Mail,
  Trash2,
  Clock,
  X,
  Loader2,
  ExternalLink,
  Crown,
  Edit3,
  Shield,
  ChevronDown,
  Pencil,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Head from 'next/head';

export default function CollaboratorsSettings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [collaboratorsOnMyPage, setCollaboratorsOnMyPage] = useState([]);
  const [pagesICanEdit, setPagesICanEdit] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  
  // Invite form
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchCollaborators();
    }
  }, [session]);

  const fetchCollaborators = async () => {
    try {
      const res = await axios.get('/api/collaborators');
      setCollaboratorsOnMyPage(res.data.collaboratorsOnMyPage || []);
      setPagesICanEdit(res.data.pagesICanEdit || []);
      setPendingInvites(res.data.pendingInvites || []);
    } catch (error) {
      console.error('Error fetching collaborators:', error);
      toast.error('Failed to load collaborators');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setInviting(true);
    try {
      await axios.post('/api/collaborators/invite', {
        email: inviteEmail,
        role: inviteRole,
      });
      toast.success('Invitation sent!');
      setInviteEmail('');
      setShowInviteForm(false);
      fetchCollaborators();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveCollaborator = async (id) => {
    if (!confirm('Are you sure you want to remove this collaborator?')) return;

    try {
      await axios.delete(`/api/collaborators/${id}`);
      toast.success('Collaborator removed');
      fetchCollaborators();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to remove collaborator');
    }
  };

  const handleCancelInvite = async (id) => {
    try {
      await axios.delete(`/api/collaborators/invites/${id}`);
      toast.success('Invitation cancelled');
      fetchCollaborators();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel invitation');
    }
  };

  const handleLeavePage = async (id) => {
    if (!confirm('Are you sure you want to leave this page?')) return;

    try {
      await axios.delete(`/api/collaborators/${id}`);
      toast.success('You have left the page');
      fetchCollaborators();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to leave page');
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await axios.patch(`/api/collaborators/${id}`, { role: newRole });
      toast.success('Role updated');
      fetchCollaborators();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update role');
    }
  };

  const handleEditPage = (pageOwnerId) => {
    // Store the target user ID in sessionStorage for the admin pages to use
    sessionStorage.setItem('editingPageOwnerId', pageOwnerId);
    toast.success('Switched to editing their page');
    router.push('/admin');
  };

  const handleEditMyPage = () => {
    sessionStorage.removeItem('editingPageOwnerId');
    toast.success('Switched to your page');
    router.push('/admin');
  };

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Head>
        <title>Collaborators – Vibez</title>
      </Head>

      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Collaborators</h1>
          <p className="text-sm text-gray-500 mt-1">
            Invite people to help manage your page
          </p>
        </div>

        {/* Collaborators on My Page */}
        <div className="bg-white rounded-xl border border-gray-200 mb-6">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" />
              <h2 className="font-medium text-gray-900">People with access to my page</h2>
            </div>
            <button
              onClick={() => setShowInviteForm(true)}
              className="flex items-center gap-1.5 h-8 px-3 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Invite
            </button>
          </div>

          {/* Invite Form */}
          {showInviteForm && (
            <div className="p-4 bg-gray-50 border-b border-gray-100">
              <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Enter email address"
                    className="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400"
                    required
                  />
                </div>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="h-9 px-3 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400"
                >
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={inviting}
                    className="h-9 px-4 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
                  >
                    {inviting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInviteForm(false)}
                    className="h-9 px-3 text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </form>
              <p className="mt-2 text-xs text-gray-500">
                <strong>Editor:</strong> Can edit links, bio, and theme. <strong>Admin:</strong> Same as editor + can invite others.
              </p>
            </div>
          )}

          {/* Pending Invites */}
          {pendingInvites.length > 0 && (
            <div className="border-b border-gray-100">
              {pendingInvites.map((invite) => (
                <div key={invite.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{invite.email}</p>
                      <p className="text-xs text-amber-600">Pending invitation • {invite.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCancelInvite(invite.id)}
                    className="p-2 text-gray-400 hover:text-red-500"
                    title="Cancel invitation"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Current Collaborators */}
          {collaboratorsOnMyPage.length > 0 ? (
            <div>
              {collaboratorsOnMyPage.map((collab) => (
                <div key={collab.id} className="p-4 flex items-center justify-between hover:bg-gray-50 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center gap-3">
                    {collab.user.image ? (
                      <img src={collab.user.image} alt="" className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {collab.user.name?.[0] || collab.user.email?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {collab.user.name || collab.user.email}
                      </p>
                      {collab.user.handle && (
                        <span className="text-xs text-gray-400">@{collab.user.handle}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={collab.role}
                      onChange={(e) => handleRoleChange(collab.id, e.target.value)}
                      className="h-8 px-2 text-xs border border-gray-200 rounded-md bg-white focus:outline-none focus:border-gray-400"
                    >
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      onClick={() => handleRemoveCollaborator(collab.id)}
                      className="p-2 text-gray-400 hover:text-red-500"
                      title="Remove collaborator"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : pendingInvites.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No collaborators yet</p>
              <p className="text-xs text-gray-400 mt-1">Invite someone to help manage your page</p>
            </div>
          ) : null}
        </div>

        {/* Pages I Can Edit */}
        {pagesICanEdit.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-gray-500" />
                <h2 className="font-medium text-gray-900">Pages I can edit</h2>
              </div>
            </div>
            <div>
              {pagesICanEdit.map((page) => (
                <div key={page.id} className="p-4 flex items-center justify-between hover:bg-gray-50 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center gap-3">
                    {page.pageOwner.image ? (
                      <img src={page.pageOwner.image} alt="" className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {page.pageOwner.name?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {page.pageOwner.name || page.pageOwner.handle}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 capitalize flex items-center gap-1">
                          {page.role === 'admin' ? <Shield className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                          {page.role}
                        </span>
                        <span className="text-xs text-gray-400">@{page.pageOwner.handle}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditPage(page.pageOwner.id)}
                      className="flex items-center gap-1.5 h-8 px-3 bg-gray-900 text-white text-xs font-medium rounded-md hover:bg-gray-800"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleLeavePage(page.id)}
                      className="h-8 px-3 text-xs text-gray-500 hover:text-red-500 border border-gray-200 rounded-md hover:border-red-200"
                    >
                      Leave
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
