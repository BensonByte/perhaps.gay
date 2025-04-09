import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import Balancer from 'react-wrap-balancer';
import { motion } from 'framer-motion';

// Default theme colors
const defaultTheme = {
  palette: ['#2A303C', '#242933', '#A6ADBB', '#6D68E6'],
};

export async function getServerSideProps({ req }) {
  // Get the protocol and host from the request
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  const host = req.headers.host;
  const baseUrl = `${protocol}://${host}`;

  return {
    props: {
      theme: defaultTheme,
      baseUrl,
      host,
    },
  };
}

const ShoutNotFoundPage = ({ theme = defaultTheme, baseUrl, host }) => {
  // Ensure theme is always available
  const safeTheme = theme || defaultTheme;

  const title = 'Shout Not Found | LibreLinks';
  const description =
    "The shout you're looking for doesn't exist or has been removed.";
  const ogImage = `${baseUrl}/assets/og-image.png`;
  const url = `${baseUrl}/shout`;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content="LibreLinks" />
        <meta property="og:url" content={url} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <meta property="twitter:domain" content={host} />
        <meta property="twitter:url" content={url} />
      </Head>

      <div
        className="min-h-screen w-full relative flex items-center justify-center"
        style={{
          backgroundColor: safeTheme.palette[0],
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-5" />

        <div className="relative z-10 w-full max-w-md px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border shadow-xl"
            style={{
              backgroundColor: safeTheme.palette[1],
              borderColor: `${safeTheme.palette[2]}20`,
            }}
          >
            <div className="flex flex-col items-center justify-center space-y-3 px-4 py-6 pt-8 text-center sm:px-16">
              <h3
                className="text-xl font-semibold"
                style={{ color: safeTheme.palette[2] }}
              >
                <Balancer>Shout Not Found</Balancer>
              </h3>
              <Image
                src="/assets/not-found.png"
                alt="Not found illustration"
                width={200}
                height={200}
                priority
              />
              <p
                className="text-sm"
                style={{ color: `${safeTheme.palette[2]}99` }}
              >
                <Balancer>
                  The shout you're looking for doesn't exist or has been
                  removed.
                </Balancer>
              </p>
              <Link
                href="/"
                className="group relative w-full rounded-lg px-4 py-3 text-center text-sm font-medium text-white shadow-lg transition-all"
                style={{ backgroundColor: safeTheme.palette[3] }}
              >
                <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.15] to-transparent opacity-0 transition-opacity group-hover:opacity-100"></span>
                Return Home ✨
              </Link>
            </div>
            <div
              className="flex flex-col space-y-4 px-4 py-6 text-center sm:px-16"
              style={{ backgroundColor: `${safeTheme.palette[1]}aa` }}
            >
              <p
                className="text-xs leading-relaxed"
                style={{ color: `${safeTheme.palette[2]}99` }}
              >
                Want to create your own profile?{' '}
                <Link
                  href="/register"
                  className="font-medium hover:opacity-80 transition-opacity underline-offset-2 hover:underline"
                  style={{ color: safeTheme.palette[2] }}
                >
                  Get started here
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default ShoutNotFoundPage;
