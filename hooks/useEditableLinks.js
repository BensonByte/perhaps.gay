/**
 * Hook that returns links for the user currently being edited
 * (either the logged-in user or a collaborator target)
 */
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Initialize from sessionStorage synchronously (SSR-safe)
const getInitialTargetId = () => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('editingPageOwnerId') || null;
  }
  return null;
};

export default function useEditableLinks() {
  const { data: session } = useSession();
  const [storedTargetId, setStoredTargetId] = useState(getInitialTargetId);

  // Listen for changes
  useEffect(() => {
    const handleContextChange = () => {
      const newId = sessionStorage.getItem('editingPageOwnerId') || null;
      setStoredTargetId(newId);
    };

    const handleStorageChange = (e) => {
      if (e.key === 'editingPageOwnerId') {
        setStoredTargetId(e.newValue);
      }
    };

    window.addEventListener('editingContextChange', handleContextChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('editingContextChange', handleContextChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const isEditingOwnPage = !storedTargetId || storedTargetId === session?.user?.id;
  const effectiveUserId = isEditingOwnPage ? session?.user?.id : storedTargetId;
  const targetUserId = isEditingOwnPage ? null : storedTargetId;

  const query = useQuery({
    queryKey: ['editableLinks', effectiveUserId],
    queryFn: async () => {
      const response = await axios.get(`/api/links?userId=${effectiveUserId}`);
      return response.data;
    },
    enabled: !!effectiveUserId,
  });

  return {
    ...query,
    isEditingOwnPage,
    targetUserId,
    effectiveUserId,
  };
}



