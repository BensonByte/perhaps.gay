import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { Mail, Clock, ArrowLeft, Inbox, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function VerifyRequest() {
  const [domain, setDomain] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const router = useRouter();
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDomain(window.location.host);
      
      // Get code from query parameters
      const params = new URLSearchParams(window.location.search);
      const codeFromParams = params.get('code');
      if (codeFromParams) {
       //  console.log('Setting code from params:', codeFromParams);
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
    // console.log('Verifying code:', fullCode);
   //  console.log('Expected code:', expectedCode);
    
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    // Get the callback URL from the router query
    const callbackUrl = router.query.callbackUrl || '/admin';
    const email = router.query.email;
    
    if (fullCode === expectedCode) {
     //  console.log('Code matched! Redirecting to:', callbackUrl);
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
     //  console.log('Code mismatch!');
     //  console.log('Entered:', fullCode);
     //  console.log('Expected:', expectedCode);
      setError('Invalid verification code. Please check your email for the latest code.');
      // Clear the inputs for retry
      setCode(['', '', '', '', '', '']);
      // Focus the first input
      const firstInput = document.querySelector('input[name="code-0"]');
      if (firstInput) firstInput.focus();
    }
  };

  return (
    <>
      <Head>
        <title>{domain} | Check Your Email</title>
      </Head>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="mx-auto h-16 w-16 bg-black rounded-full flex items-center justify-center"
            >
              <Mail className="h-8 w-8 text-white" />
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                Check your inbox
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600">
                We've sent you a magic link to sign in
              </p>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-8 space-y-6"
          >
            {/* Info Cards */}
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border shadow-sm">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-gray-900">Valid for 24 hours</h3>
                    <p className="text-sm text-gray-500">The magic link will expire in 24 hours for security</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border shadow-sm">
                <div className="flex items-start gap-3">
                  <Inbox className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-gray-900">Check your spam</h3>
                    <p className="text-sm text-gray-500">If you don't see the email in your inbox, check your spam folder</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-amber-900">Having trouble?</h3>
                    <p className="text-sm text-amber-700">
                      Try signing in with Google instead, or contact support if you need help
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to login
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
} 