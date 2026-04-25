/* eslint-disable @next/next/no-img-element */
import * as Dialog from '@radix-ui/react-dialog';
import { useState, useCallback, useEffect } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { useQueryClient } from '@tanstack/react-query';
import useCurrentUser from '@/hooks/useCurrentUser';
import toast from 'react-hot-toast';
import axios from 'axios';
import { processImage } from '@/utils/image-processing';

/**
 * UploadModal - Handles image uploads with optional R2 storage
 * @param {string} uploadType - 'avatar' | 'background' | 'shout' | null (null = legacy base64 mode)
 * @param {string} targetUserId - Optional user ID for collaborator uploads
 */
const UploadModal = ({ onChange, value, submit, isOpen, setIsOpen, uploadType = null, targetUserId = null }) => {
  const [base64, setBase64] = useState(value || '');
  const [filename, setFilename] = useState('');
  const [contentType, setContentType] = useState('');
  const { data: currentUser } = useCurrentUser();
  const [disableUpload, setDisableUpload] = useState(!value);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    setBase64(value || '');
    setDisableUpload(!value);
  }, [value]);

  const handleChange = useCallback(
    async (base64Data, file) => {
      try {
        setIsProcessing(true);
        const processedImage = await processImage(base64Data);
        if (typeof onChange === 'function') onChange(processedImage);
        setBase64(processedImage);
        setFilename(file?.name || 'image.png');
        
        // Detect content type from the processed image data URL
        const detectedType = processedImage.match(/^data:(image\/[^;]+);base64,/)?.[1];
        setContentType(detectedType || file?.type || 'image/png');
        
        setDisableUpload(false);
      } catch {
        toast.error('Failed to process');
      } finally {
        setIsProcessing(false);
      }
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (files) => {
      const file = files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Max 10MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target.result === 'string') handleChange(e.target.result, file);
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
      'image/webp': [],
    },
  });

  const handleUploadPfp = async (e) => {
    e.preventDefault();
    if (!base64 || isProcessing || isUploading) return;
    
    try {
      setIsUploading(true);
      
      // If uploadType is specified, use R2 upload
      if (uploadType) {
        const response = await axios.post(`/api/upload/${uploadType}`, {
          file: base64,
          filename: filename || 'image.png',
          contentType: contentType || 'image/png',
          targetUserId,
        });
        
        if (response.data.url) {
          // Call onChange with the new URL
          if (typeof onChange === 'function') onChange(response.data.url);
        }
      } else {
        // Legacy mode - use the submit callback
        await submit();
      }
      
      setBase64('');
      setFilename('');
      setContentType('');
      setDisableUpload(true);
      setIsOpen(false);
      
      setTimeout(() => {
        queryClient.invalidateQueries(['users', currentUser?.handle]);
        queryClient.invalidateQueries(['currentUser']);
        queryClient.invalidateQueries(['targetUser', targetUserId]);
        toast.success('Uploaded');
      }, 100);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              Upload Image
            </Dialog.Title>
            <Dialog.Close className="p-1 text-gray-400 hover:text-gray-600 rounded">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>

          <div className="p-4">
            <div
              {...getRootProps({
                className: `flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-md cursor-pointer transition-colors ${
                  base64
                    ? 'border-gray-300 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`,
              })}
            >
              <input {...getInputProps()} />
              {base64 ? (
                <div className="flex flex-col items-center">
                  <img
                    alt="preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                    src={base64}
                  />
                  <span className="text-xs text-gray-500 mt-2">
                    Click to change
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mb-2">
                    <Upload className="w-5 h-5 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Drop image or click to browse
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Max 10MB</p>
                </div>
              )}
            </div>

            <button
              onClick={handleUploadPfp}
              disabled={disableUpload || isProcessing || isUploading}
              className="w-full h-9 mt-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : isUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default UploadModal;
