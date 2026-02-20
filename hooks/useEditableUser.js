import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const EDITING_CONTEXT_CHANGE = 'editingContextChange';

// SSR-safe init
const getInitialTargetId = () => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('editingPageOwnerId') || null;
  }
  return null;
};

export default function useEditableUser() {
  const { data: session } = useSession();
  const [storedTargetId, setStoredTargetId] = useState(getInitialTargetId);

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

    window.addEventListener(EDITING_CONTEXT_CHANGE, handleContextChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener(EDITING_CONTEXT_CHANGE, handleContextChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const isEditingOwnPage = !storedTargetId || storedTargetId === session?.user?.id;
  
  const effectiveUserId = isEditingOwnPage ? session?.user?.id : storedTargetId;
  const targetUserId = isEditingOwnPage ? null : storedTargetId;

  const currentUserQuery = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await axios.get('/api/current');
      return response.data;
    },
    enabled: !!session?.user?.id,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    staleTime: 30000,
  });

  const targetUserQuery = useQuery({
    queryKey: ['targetUser', storedTargetId],
    queryFn: async () => {
      const response = await axios.get(`/api/collaborators/target-user?userId=${storedTargetId}`);
      return response.data;
    },
    enabled: !isEditingOwnPage && !!storedTargetId,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    staleTime: 30000,
  });

  const data = isEditingOwnPage ? currentUserQuery.data : targetUserQuery.data;
  const isLoading = isEditingOwnPage ? currentUserQuery.isLoading : targetUserQuery.isLoading;
  const error = isEditingOwnPage ? currentUserQuery.error : targetUserQuery.error;

  return {
    data,
    isLoading,
    error,
    isEditingOwnPage,
    targetUserId, // null when editing own page
    effectiveUserId,
    currentUser: currentUserQuery.data,
    refetch: isEditingOwnPage ? currentUserQuery.refetch : targetUserQuery.refetch,
  };
}

export function setEditingContext(userId) {
  if (typeof window !== 'undefined') {
    if (userId) {
      sessionStorage.setItem('editingPageOwnerId', userId);
    } else {
      sessionStorage.removeItem('editingPageOwnerId');
    }
    window.dispatchEvent(new Event('editingContextChange'));
  }
}
