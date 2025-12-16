/**
 * @Author: BensonByte
 * @Date:   12/14/25 20:21:31 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 20:21:35 C9T
 */
/**
 * Hook that returns the user currently being edited
 * (either the logged-in user or a collaborator target)
 */
import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Custom event for same-tab updates
const EDITING_CONTEXT_CHANGE = 'editingContextChange';

// Initialize from sessionStorage synchronously (SSR-safe)
const getInitialTargetId = () => {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('editingPageOwnerId') || null;
  }
  return null;
};

export default function useEditableUser() {
  const { data: session } = useSession();
  // Initialize synchronously from sessionStorage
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

    window.addEventListener(EDITING_CONTEXT_CHANGE, handleContextChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener(EDITING_CONTEXT_CHANGE, handleContextChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const isEditingOwnPage = !storedTargetId || storedTargetId === session?.user?.id;
  
  // effectiveUserId is WHO we're editing (either self or target)
  const effectiveUserId = isEditingOwnPage ? session?.user?.id : storedTargetId;
  
  // targetUserId is what we pass to APIs (null if editing own page)
  const targetUserId = isEditingOwnPage ? null : storedTargetId;

  // Fetch current user (self)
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

  // Fetch target user (when editing someone else's page)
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

  // Return the appropriate user based on editing context
  const data = isEditingOwnPage ? currentUserQuery.data : targetUserQuery.data;
  const isLoading = isEditingOwnPage ? currentUserQuery.isLoading : targetUserQuery.isLoading;
  const error = isEditingOwnPage ? currentUserQuery.error : targetUserQuery.error;

  return {
    data,
    isLoading,
    error,
    isEditingOwnPage,
    targetUserId,      // Pass to APIs (null if own page)
    effectiveUserId,   // The actual user ID being edited
    currentUser: currentUserQuery.data,
    refetch: isEditingOwnPage ? currentUserQuery.refetch : targetUserQuery.refetch,
  };
}

// Helper to update editing context and dispatch event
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
