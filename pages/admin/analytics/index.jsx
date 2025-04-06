import { AnalyticsDashboard } from '@/components/core/profile-analytics/dashboard';
import Layout from '@/components/layout/Layout';
import Footer from '@/components/layout/footer/footer';
import Head from 'next/head';
import { useState, useEffect } from 'react';

const Analytics = () => {
  const [domain, setDomain] = useState('');

  useEffect(() => {
    // Get the current domain
    setDomain(window.location.host);
  }, []);

  return (
    <>
      <Head>
        <title>{domain} | Analytics</title>
      </Head>
      <Layout>
        <div className="w-full lg:w-[100vw] pl-4 pr-4 overflow-auto">
          <div className="max-w-[700px] mx-auto my-10">
            {/* <AnalyticsDashboard /> */}
            <div className="flex flex-col items-center justify-center text-center p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Analytics Coming Soon!</h2>
              <p className="text-gray-600">
                We're working hard to bring you detailed analytics for your links.
                Check back soon for insights into your link performance.
              </p>
            </div>
          </div>
          <Footer />
        </div>
      </Layout>
    </>
  );
};

export default Analytics;
