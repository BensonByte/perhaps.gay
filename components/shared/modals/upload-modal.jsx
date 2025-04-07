/* eslint-disable @next/next/no-img-element */
import * as Dialog from '@radix-ui/react-dialog';
import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import closeSVG from '@/public/close_button.svg';
import { Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { processImage } from '@/utils/image-processing';

const UploadModal = ({ onChange, value, submit, isOpen, setIsOpen }) => {
  const [base64, setBase64] = useState(value || '');
  const { data: currentUser } = useCurrentUser();
  const [disableUpload, setDisableUpload] = useState(!value);
  const [isProcessing, setIsProcessing] = useState(false);
  const queryClient = useQueryClient();

  // Update base64 when value prop changes
  useEffect(() => {
    setBase64(value || '');
    setDisableUpload(!value);
  }, [value]);

  const handleChange = useCallback(
    async (base64) => {
      try {
        setIsProcessing(true);
        // Process and compress the image
        const processedImage = await processImage(base64);
        
        if (typeof onChange === 'function') {
          onChange(processedImage);
        }
        setBase64(processedImage);
        setDisableUpload(false);
      } catch (error) {
        console.error('Error processing image:', error);
        toast.error('Failed to process image');
      } finally {
        setIsProcessing(false);
      }
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (files) => {
      const file = files[0];
      if (!file) {
        toast.error('No file selected');
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }

      const maxSize = 10 * 1024 * 1024; // 10MB initial limit before processing
      if (file.size > maxSize) {
        toast.error('File size too large. Please select an image under 10MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target.result;
        if (typeof result === 'string') {
          handleChange(result);
        } else {
          toast.error('Failed to read image file');
        }
      };
      reader.onerror = () => {
        toast.error('Failed to read image file');
      };
      reader.readAsDataURL(file);
    },
    [handleChange]
  );

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    onDrop: handleDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/gif': [],
      'image/webp': []
    },
  });

  const handleUploadPfp = async (e) => {
    e.preventDefault();
    if (!base64) {
      toast.error('No image selected');
      return;
    }

    if (isProcessing) {
      toast.error('Please wait while the image is being processed');
      return;
    }

    try {
      await submit();
      // Reset state and close modal
      setBase64('');
      setDisableUpload(true);
      // Force close the modal
      setIsOpen(false);
      // Update queries and show success message after modal is closed
      setTimeout(() => {
        queryClient.invalidateQueries(['users', currentUser?.handle]);
        queryClient.invalidateQueries(['currentUser']);
        toast.success('Profile picture updated successfully');
      }, 100);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.error || 'Failed to update profile picture');
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 backdrop-blur-sm bg-gray-800 bg-opacity-50 z-50"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ 
                    duration: 0.15,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className="bg-white w-full max-w-[440px] rounded-2xl shadow-xl overflow-hidden"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-6 pb-4">
                    <Dialog.Title className="text-xl font-semibold text-gray-900">
                      Upload Image
                    </Dialog.Title>
                    <Dialog.Close 
                      onClick={() => setIsOpen(false)}
                      className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                    >
                      <Image priority src={closeSVG} alt="close" />
                    </Dialog.Close>
                  </div>

                  {/* Content */}
                  <div className="p-6 pt-2">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.05 }}
                    >
                      <div
                        {...getRootProps({
                          className:
                            'w-full h-[200px] flex justify-center items-center border-2 border-dashed rounded-xl p-10 my-4 transition-all hover:border-gray-400 hover:bg-gray-50/50',
                        })}
                      >
                        <input {...getInputProps()} />
                        {base64 ? (
                          <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex flex-col items-center"
                          >
                            <div className="relative w-[100px] h-[100px]">
                              <img
                                alt="uploaded-image"
                                loading="lazy"
                                className="overflow-hidden border-2 border-blue-500 object-cover w-full h-full rounded-full shadow-sm"
                                src={base64}
                              />
                            </div>
                            <button
                              className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Change photo
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="relative flex flex-col items-center justify-center w-full h-full"
                          >
                            <div className="mb-4 text-center">
                              <h3 className="text-gray-700 text-md font-medium mb-2 sm:text-lg">
                                Choose files or drag and drop
                              </h3>
                              <p className="text-gray-500 text-sm">
                                (Max file size 10MB)
                              </p>
                            </div>
                            <Upload size={40} className="text-gray-400" />
                          </motion.div>
                        )}
                      </div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <button
                          onClick={handleUploadPfp}
                          disabled={disableUpload}
                          className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl 
                                   font-medium text-[15px] transition-all
                                   hover:bg-slate-800 disabled:opacity-70
                                   focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                        >
                          Upload image{' '}
                          <span role="img" aria-label="rocket">
                            🚀
                          </span>
                        </button>
                      </motion.div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};

export default UploadModal;
