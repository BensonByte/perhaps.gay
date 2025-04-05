import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { LifeBuoy } from 'lucide-react';
import Head from 'next/head';
import Balancer from 'react-wrap-balancer';

const SupportPage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    // Handle form submission
    setIsLoading(false);
  };

  return (
    <>
      <Head>
        <title>Contact Support - LibreLinks</title>
        <meta name="description" content="Get help with your LibreLinks account" />
      </Head>

      <div className="relative min-h-screen">
        <div
          className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center 
                [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat"
        />

        <div className="absolute inset-0 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <motion.div 
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="mx-auto flex justify-center"
              >
                <LifeBuoy className="w-8 h-8 text-slate-900" />
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-4 text-2xl font-bold leading-9 tracking-tight text-gray-900"
              >
                <Balancer>Contact Support ✨</Balancer>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-2 text-gray-600"
              >
                <Balancer>Need help with your account? Fill out this form and we'll get back to you as soon as possible.</Balancer>
              </motion.p>
            </motion.div>

            <div className="mt-8">
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium leading-6 text-gray-700"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      required
                      placeholder="Enter your email address"
                      className="mt-2 block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium leading-6 text-gray-700"
                    >
                      Subject
                    </label>
                    <input
                      id="subject"
                      type="text"
                      name="subject"
                      required
                      placeholder="What's your inquiry about?"
                      className="mt-2 block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium leading-6 text-gray-700"
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      placeholder="Describe your issue or question in detail"
                      className="mt-2 block w-full rounded-md border border-gray-400 px-3 py-2 ring-offset-gray-200 focus-visible:ring-1 sm:text-sm focus:outline-none focus-visible:ring-offset-2 sm:leading-6 transition-all duration-200 hover:border-gray-500"
                    />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6"
                >
                  <motion.button
                    disabled={isLoading}
                    type="submit"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full justify-center rounded-md bg-slate-900 px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 transition-colors duration-200"
                  >
                    <span className="text-md">Send Message 🚀</span>
                  </motion.button>
                </motion.div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupportPage;