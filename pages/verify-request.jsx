import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Clock, ArrowLeft, Inbox, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import Balancer from 'react-wrap-balancer';

export default function VerifyRequest() {
  const [domain, setDomain] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const router = useRouter();
  const { email } = router.query;
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDomain(window.location.host);
      
      // Get code from query parameters
      const params = new URLSearchParams(window.location.search);
      const codeFromParams = params.get('code');
      if (codeFromParams) {
        setExpectedCode(codeFromParams);
      }
    }
  }, []);

  // Handle input change
  const handleChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digits
    if (!/^\d*$/.test(value)) return; // Only allow numbers
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.querySelector(`input[name="code-${index + 1}"]`);
      if (nextInput) nextInput.focus();
    }

    // If all digits are filled, auto-verify
    if (index === 5 && value) {
      const fullCode = [...newCode.slice(0, 5), value].join('');
      if (fullCode.length === 6) {
        handleVerify(fullCode);
      }
    }
  };

  // Handle keydown for backspace
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.querySelector(`input[name="code-${index - 1}"]`);
      if (prevInput) {
        prevInput.focus();
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
      }
    }
  };

  // Handle paste
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = [...code];
    for (let i = 0; i < pastedData.length; i++) {
      newCode[i] = pastedData[i];
    }
    setCode(newCode);
    
    // If we got a complete code, verify it
    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  };

  // Handle verification
  const handleVerify = async (fullCode = code.join('')) => {
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    // Get the callback URL from the router query
    const callbackUrl = router.query.callbackUrl || '/admin';
    const email = router.query.email;
    
    if (fullCode === expectedCode) {
      try {
        // Verify the token with the API
        const response = await fetch('/api/auth/verify-code', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code: fullCode,
            email,
          }),
        });

        if (response.ok) {
          await router.push(callbackUrl);
        } else {
          const error = await response.json();
          throw new Error(error.message);
        }
      } catch (error) {
        console.error('Verification error:', error);
        setError(error.message || 'Error during verification. Please try again.');
      }
    } else {
      setError('Invalid verification code. Please check your email for the latest code.');
      // Clear the inputs for retry
      setCode(['', '', '', '', '', '']);
      // Focus the first input
      const firstInput = document.querySelector('input[name="code-0"]');
      if (firstInput) firstInput.focus();
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="verify-request"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Head>
          <title>{domain} | Check Your Email</title>
        </Head>
        <div className="absolute inset-0 bg-[url(../public/grid.svg)] bg-center [mask-image:linear-gradient(180deg,rgba(255,255,255,0))] bg-repeat" />
        
        <div className="absolute w-full min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
          <div className="sm:mx-auto sm:w-full sm:max-w-md">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                duration: 0.3,
                type: "spring",
                stiffness: 260,
                damping: 20
              }}
              className="mx-auto h-[50px] w-[50px] bg-slate-900 rounded-xl shadow-lg flex items-center justify-center" 
            >
              <Mail className="h-6 w-6 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="mt-6 text-center"
            >
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                <Balancer>Check your inbox</Balancer>
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                <Balancer>We've sent you a magic link to sign in</Balancer>
              </p>
              {email && (
                <p className="mt-2 text-sm text-gray-500">
                  <Balancer>
                    Sent to: <span className="font-medium text-gray-900">{email}</span>
                  </Balancer>
                </p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                <Balancer>From: <span className="font-medium">support@vibez.lol</span></Balancer>
              </p>
            </motion.div>
          </div>

          <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-8"
            >
              {/* Info Cards */}
              <div className="space-y-3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 }}
                  className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Valid for 24 hours</h3>
                    <p className="text-sm text-gray-500">The magic link will expire in 24 hours.</p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 }}
                  className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                    <Inbox className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Check your spam</h3>
                    <p className="text-sm text-gray-500">If you don't see the email in your inbox, check your spam folder</p>
                  </div>
                </motion.div>
              </div>

              {/* Back to Login Button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
                className="mt-8 flex flex-col items-center space-y-4"
              >
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
} 