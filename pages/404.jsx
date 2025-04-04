import NotFound from '@/components/utils/not-found';
import { useRouter } from 'next/router';

export default function Custom404() {
  const router = useRouter();
  const { handle } = router.query;
  
  return <NotFound handle={handle} />;
}