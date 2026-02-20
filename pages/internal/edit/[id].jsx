import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function EditUserRedirect() {
  const router = useRouter();
  const { id } = router.query;
  
  useEffect(() => {
    if (id) {
      router.replace(`/internal/users/${id}`);
    }
  }, [id, router]);

  return null;
}
