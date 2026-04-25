import NotFound from '@/components/utils/not-found';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Custom404() {
  const router = useRouter();
  const { handle } = router.query;
  const [domain, setDomain] = useState('');

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);
  
  return (
    <>
      <Head>
        <title>{domain} | Page Not Found</title>
      </Head>
      <NotFound handle={handle} />
    </>
  );
}