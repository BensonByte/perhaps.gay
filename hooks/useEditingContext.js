/**
 * Hook to manage which page the user is currently editing
 * (their own page or a page they're collaborating on)
 */
import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { setEditingContext } from './useEditableUser';

// Initialize from sessionStorage synchronously (SSR-safe)
const getInitialTargetId = () => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('editingPageOwnerId') || null;
  }
  return null;
};

export default function useEditingContext() {
  const { data: session } = useSession();
  const [editingUserId, setEditingUserId] = useState(getInitialTargetId);
  const [editingUser, setEditingUser] = useState(null);
  const [pagesICanEdit, setPagesICanEdit] = useState([]);
  const [loading, setLoading] = useState(true);

  // Listen for changes
  useEffect(() => {
    const handleContextChange = () => {
      const newId = sessionStorage.getItem('editingPageOwnerId') || null;
      setEditingUserId(newId);
    };

    const handleStorageChange = (e) => {
      if (e.key === 'editingPageOwnerId') {
        setEditingUserId(e.newValue);
      }
    };

    window.addEventListener('editingContextChange', handleContextChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('editingContextChange', handleContextChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Fetch pages user can edit
  useEffect(() => {
    if (!session?.user?.id) return;

    const fetchPages = async () => {
      try {
        const res = await axios.get('/api/collaborators');
        setPagesICanEdit(res.data.pagesICanEdit || []);
      } catch (error) {
        console.error('Error fetching editable pages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPages();
  }, [session?.user?.id]);

  // Fetch editing user details when editingUserId changes
  useEffect(() => {
    if (!editingUserId || editingUserId === session?.user?.id) {
      setEditingUser(null);
      return;
    }

    // Find the user in pagesICanEdit
    const page = pagesICanEdit.find(p => p.pageOwner.id === editingUserId);
    if (page) {
      setEditingUser(page.pageOwner);
    }
  }, [editingUserId, pagesICanEdit, session?.user?.id]);

  // Switch to editing a different page (uses shared helper)
  const switchToPage = useCallback((userId) => {
    if (userId === session?.user?.id || !userId) {
      setEditingContext(null);
      setEditingUserId(null);
      setEditingUser(null);
    } else {
      setEditingContext(userId);
      setEditingUserId(userId);
    }
  }, [session?.user?.id]);

  // Check if currently editing own page
  const isEditingOwnPage = !editingUserId || editingUserId === session?.user?.id;

  // Get the target user ID for API calls (null if editing own page)
  const targetUserId = isEditingOwnPage ? null : editingUserId;
  
  // Effective user ID (who is being edited)
  const effectiveUserId = isEditingOwnPage ? session?.user?.id : editingUserId;

  return {
    editingUserId,
    editingUser,
    isEditingOwnPage,
    targetUserId,
    effectiveUserId,
    pagesICanEdit,
    switchToPage,
    loading,
  };
}



