import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { setEditingContext } from './useEditableUser';

// SSR-safe init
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

  useEffect(() => {
    if (!editingUserId || editingUserId === session?.user?.id) {
      setEditingUser(null);
      return;
    }

    const page = pagesICanEdit.find(p => p.pageOwner.id === editingUserId);
    if (page) {
      setEditingUser(page.pageOwner);
    }
  }, [editingUserId, pagesICanEdit, session?.user?.id]);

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

  const isEditingOwnPage = !editingUserId || editingUserId === session?.user?.id;

  const targetUserId = isEditingOwnPage ? null : editingUserId; // null when editing own page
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



