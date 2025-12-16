import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import axios from 'axios';
import toast from 'react-hot-toast';
import Layout from '@/components/layout/Layout';
import Head from 'next/head';
import Link from 'next/link';
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
} from 'lucide-react';

const CHANGE_TYPES = [
  { value: 'feature', label: 'Feature', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'improvement', label: 'Improvement', color: 'bg-green-50 text-green-700 border-green-200' },
  { value: 'redesign', label: 'Redesign', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { value: 'security', label: 'Security', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'bugfix', label: 'Bug Fix', color: 'bg-orange-50 text-orange-700 border-orange-200' },
];

const getTypeStyle = (type) => {
  return CHANGE_TYPES.find(t => t.value === type)?.color || 'bg-gray-50 text-gray-700 border-gray-200';
};

const emptyChangelog = {
  version: '',
  date: new Date().toISOString().split('T')[0],
  published: false,
  changes: [],
};

export default function ChangelogsAdmin() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [changelogs, setChangelogs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(null);
  
  // Form state for creating/editing
  const [formData, setFormData] = useState({ ...emptyChangelog });

  // Verify admin status
  useEffect(() => {
    const verifyAdmin = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await axios.get('/api/internal/verify-admin');
        setIsAdmin(response.data.isAdmin);
        if (!response.data.isAdmin) {
          toast.error('Access denied');
          router.push('/admin');
        }
      } catch {
        router.push('/admin');
      }
    };
    if (status !== 'loading') verifyAdmin();
  }, [session, status, router]);

  // Fetch changelogs
  const fetchChangelogs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/internal/changelogs');
      setChangelogs(response.data);
    } catch (error) {
      toast.error('Failed to fetch changelogs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) fetchChangelogs();
  }, [isAdmin, fetchChangelogs]);

  // Start creating new changelog
  const startCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setFormData({ ...emptyChangelog, date: new Date().toISOString().split('T')[0] });
  };

  // Start editing existing changelog
  const startEdit = (log) => {
    setEditingId(log.id);
    setIsCreating(false);
    setExpandedId(log.id);
    setFormData({
      version: log.version,
      date: new Date(log.date).toISOString().split('T')[0],
      published: log.published,
      changes: log.changes.map(c => ({
        type: c.type,
        title: c.title,
        description: c.description,
        details: c.details || [],
        image: c.image || null,
      })),
    });
  };

  // Cancel editing/creating
  const cancelForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setFormData({ ...emptyChangelog });
  };

  // Create changelog
  const handleCreate = async () => {
    if (!formData.version.trim()) {
      toast.error('Version is required');
      return;
    }
    try {
      await axios.post('/api/internal/changelogs', formData);
      toast.success('Changelog created');
      cancelForm();
      fetchChangelogs();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create');
    }
  };

  // Update changelog
  const handleUpdate = async () => {
    if (!formData.version.trim()) {
      toast.error('Version is required');
      return;
    }
    try {
      await axios.patch(`/api/internal/changelogs/${editingId}`, formData);
      toast.success('Changelog updated');
      cancelForm();
      fetchChangelogs();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update');
    }
  };

  // Delete changelog
  const handleDelete = async (id) => {
    if (!confirm('Delete this changelog?')) return;
    try {
      await axios.delete(`/api/internal/changelogs/${id}`);
      toast.success('Deleted');
      if (editingId === id) cancelForm();
      fetchChangelogs();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  // Toggle publish
  const handleTogglePublish = async (id, currentState) => {
    try {
      await axios.patch(`/api/internal/changelogs/${id}`, { published: !currentState });
      toast.success(currentState ? 'Unpublished' : 'Published');
      fetchChangelogs();
    } catch {
      toast.error('Failed to update');
    }
  };

  // Handle image upload
  const handleImageUpload = async (e, changeIndex) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image');
      return;
    }

    setUploadingImage(changeIndex);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const response = await axios.post('/api/upload/changelog', {
            file: reader.result,
            filename: file.name,
            contentType: file.type,
          });

          if (response.data.url) {
            const newChanges = [...formData.changes];
            newChanges[changeIndex].image = response.data.url;
            setFormData({ ...formData, changes: newChanges });
            toast.success('Image uploaded');
          }
        } catch (error) {
          toast.error(error.response?.data?.error || 'Upload failed');
        } finally {
          setUploadingImage(null);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error('Failed to read file');
      setUploadingImage(null);
    }
    e.target.value = '';
  };

  // Add new change entry
  const addChangeEntry = () => {
    setFormData({
      ...formData,
      changes: [
        ...formData.changes,
        { type: 'feature', title: '', description: '', details: [], image: null },
      ],
    });
  };

  // Remove change entry
  const removeChangeEntry = (index) => {
    const newChanges = [...formData.changes];
    newChanges.splice(index, 1);
    setFormData({ ...formData, changes: newChanges });
  };

  // Update change entry
  const updateChangeEntry = (index, field, value) => {
    const newChanges = [...formData.changes];
    newChanges[index][field] = value;
    setFormData({ ...formData, changes: newChanges });
  };

  // Add detail to change entry
  const addDetail = (changeIndex) => {
    const newChanges = [...formData.changes];
    newChanges[changeIndex].details.push('');
    setFormData({ ...formData, changes: newChanges });
  };

  // Update detail
  const updateDetail = (changeIndex, detailIndex, value) => {
    const newChanges = [...formData.changes];
    newChanges[changeIndex].details[detailIndex] = value;
    setFormData({ ...formData, changes: newChanges });
  };

  // Remove detail
  const removeDetail = (changeIndex, detailIndex) => {
    const newChanges = [...formData.changes];
    newChanges[changeIndex].details.splice(detailIndex, 1);
    setFormData({ ...formData, changes: newChanges });
  };

  // Render the changelog form (used for both create and edit)
  const renderForm = () => (
    <div className="mb-6 border border-gray-200 rounded-lg bg-white p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-gray-900">
          {editingId ? `Edit v${formData.version}` : 'New Changelog'}
        </h2>
        <button onClick={cancelForm} className="p-1 text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Version</label>
          <input
            type="text"
            value={formData.version}
            onChange={(e) => setFormData({ ...formData, version: e.target.value })}
            placeholder="e.g., 2.2.0"
            className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full h-9 px-3 text-sm border border-gray-200 rounded-md"
          />
        </div>
      </div>

      {/* Change Entries */}
      <div className="space-y-4 mb-4">
        {formData.changes.map((change, index) => (
          <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-start justify-between gap-2 mb-3">
              <select
                value={change.type}
                onChange={(e) => updateChangeEntry(index, 'type', e.target.value)}
                className="h-8 px-2 text-xs border border-gray-200 rounded-md bg-white"
              >
                {CHANGE_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
              <button
                onClick={() => removeChangeEntry(index)}
                className="p-1 text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <input
              type="text"
              value={change.title}
              onChange={(e) => updateChangeEntry(index, 'title', e.target.value)}
              placeholder="Title"
              className="w-full h-8 px-3 text-sm border border-gray-200 rounded-md mb-2"
            />

            <textarea
              value={change.description}
              onChange={(e) => updateChangeEntry(index, 'description', e.target.value)}
              placeholder="Description"
              rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md mb-2 resize-none"
            />

            {/* Details list */}
            <div className="space-y-1 mb-2">
              {change.details.map((detail, detailIndex) => (
                <div key={detailIndex} className="flex items-center gap-2">
                  <span className="text-gray-400">•</span>
                  <input
                    type="text"
                    value={detail}
                    onChange={(e) => updateDetail(index, detailIndex, e.target.value)}
                    placeholder="Detail"
                    className="flex-1 h-7 px-2 text-xs border border-gray-200 rounded"
                  />
                  <button
                    onClick={() => removeDetail(index, detailIndex)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <button
                onClick={() => addDetail(index)}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                + Add detail
              </button>
            </div>

            {/* Image upload */}
            <div className="flex items-center gap-2">
              <label className={`flex items-center gap-1 px-2 py-1 text-xs text-gray-600 bg-white border border-gray-200 rounded cursor-pointer hover:bg-gray-50 ${uploadingImage === index ? 'opacity-50' : ''}`}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, index)}
                  disabled={uploadingImage === index}
                  className="hidden"
                />
                {uploadingImage === index ? (
                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ImageIcon className="w-3 h-3" />
                )}
                <span>Image</span>
              </label>
              {change.image && (
                <div className="flex items-center gap-2">
                  <img src={change.image} alt="" className="h-6 w-auto rounded" />
                  <button
                    onClick={() => updateChangeEntry(index, 'image', null)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addChangeEntry}
        className="w-full py-2 text-xs text-gray-600 border border-dashed border-gray-300 rounded-md hover:border-gray-400 hover:text-gray-900 mb-4"
      >
        + Add Change Entry
      </button>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={formData.published}
            onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
            className="rounded border-gray-300"
          />
          {editingId ? 'Published' : 'Publish immediately'}
        </label>
        <div className="flex gap-2">
          <button
            onClick={cancelForm}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            onClick={editingId ? handleUpdate : handleCreate}
            className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {editingId ? 'Save Changes' : 'Create Changelog'}
          </button>
        </div>
      </div>
    </div>
  );

  if (status === 'loading' || loading) {
    return (
      <Layout hidePreview>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-900 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Layout hidePreview>
      <Head>
        <title>Changelogs Admin</title>
      </Head>

      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link
              href="/internal"
              className="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Changelogs</h1>
              <p className="text-sm text-gray-500">Manage app changelog entries</p>
            </div>
          </div>
          {!isCreating && !editingId && (
            <button
              onClick={startCreate}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800"
            >
              <Plus className="w-4 h-4" />
              New Version
            </button>
          )}
        </div>

        {/* Create/Edit Form */}
        {(isCreating || editingId) && renderForm()}

        {/* Changelogs List */}
        <div className="space-y-4">
          {changelogs.map((log) => (
            <div
              key={log.id}
              className={`border rounded-lg bg-white overflow-hidden ${
                log.published ? 'border-gray-200' : 'border-dashed border-gray-300'
              } ${editingId === log.id ? 'ring-2 ring-blue-500' : ''}`}
            >
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-900">v{log.version}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(log.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                  {!log.published && (
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-yellow-50 text-yellow-700 rounded-full">
                      Draft
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    {log.changes.length} {log.changes.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(log);
                    }}
                    className="p-1.5 text-gray-500 hover:bg-gray-100 rounded"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePublish(log.id, log.published);
                    }}
                    className={`p-1.5 rounded ${
                      log.published
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-gray-400 hover:bg-gray-100'
                    }`}
                    title={log.published ? 'Unpublish' : 'Publish'}
                  >
                    {log.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(log.id);
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {expandedId === log.id ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Expanded content (view mode) */}
              {expandedId === log.id && editingId !== log.id && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <div className="pt-4 space-y-3">
                    {log.changes.map((change, index) => (
                      <div key={change.id || index} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-start gap-2 mb-2">
                          <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full border ${getTypeStyle(change.type)}`}>
                            {change.type}
                          </span>
                          <span className="text-sm font-medium text-gray-900">{change.title}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{change.description}</p>
                        {change.details?.length > 0 && (
                          <ul className="space-y-1">
                            {change.details.map((detail, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-gray-500">
                                <span className="w-1 h-1 rounded-full bg-gray-300 mt-1.5" />
                                {detail}
                              </li>
                            ))}
                          </ul>
                        )}
                        {change.image && (
                          <div className="mt-3">
                            <img
                              src={change.image}
                              alt={change.title}
                              className="rounded-lg border border-gray-200 max-h-48 object-cover"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {changelogs.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-sm">No changelogs yet</p>
              <p className="text-xs mt-1">Create your first changelog above</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
