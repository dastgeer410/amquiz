import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ImageUploadProps {
  onImageUrlChange: (url: string) => void;
  initialImageUrl?: string;
  label: string;
}

// In a Vite project, client-side environment variables are accessed via `import.meta.env`
// and must be prefixed with VITE_.
// FIX: Use optional chaining to prevent crash if import.meta.env is undefined.
const CLOUD_NAME = (import.meta as any).env?.VITE_CLOUDINARY_CLOUD_NAME;
// FIX: Use optional chaining to prevent crash if import.meta.env is undefined.
const UPLOAD_PRESET = (import.meta as any).env?.VITE_CLOUDINARY_UPLOAD_PRESET;

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUrlChange, initialImageUrl, label }) => {
  const [imageUrl, setImageUrl] = useState(initialImageUrl || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialImageUrl) {
      setImageUrl(initialImageUrl);
    }
  }, [initialImageUrl]);

  const handleUrlPaste = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setImageUrl(url);
    onImageUrlChange(url);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!CLOUD_NAME || !UPLOAD_PRESET) {
        setError('Cloudinary environment variables not set. Please configure VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your deployment environment.');
        return;
      }

      setUploading(true);
      setError('');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);

      try {
        const response = await axios.post(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, formData);
        const secureUrl = response.data.secure_url;
        setImageUrl(secureUrl);
        onImageUrlChange(secureUrl);
      } catch (err) {
        setError('Image upload failed.');
        console.error(err);
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="mt-1 flex items-center space-x-4">
        <div className="flex-shrink-0 h-16 w-16 rounded-md bg-gray-100 dark:bg-gray-700 overflow-hidden flex items-center justify-center">
          {imageUrl ? (
            <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-gray-400">No Image</span>
          )}
        </div>
        <div className="flex-grow space-y-2">
          <input
            type="text"
            placeholder="Paste image URL here"
            value={imageUrl}
            onChange={handleUrlPaste}
            className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
          />
          <label htmlFor={`file-upload-${label}`} className="w-full text-center cursor-pointer bg-white dark:bg-gray-800 py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 block">
            <span>{uploading ? 'Uploading...' : 'Or Upload File'}</span>
            <input id={`file-upload-${label}`} name={`file-upload-${label}`} type="file" className="sr-only" onChange={handleFileSelect} accept="image/*" disabled={uploading} />
          </label>
          {(error || (!CLOUD_NAME || !UPLOAD_PRESET)) && (
            <p className="text-red-500 text-sm mt-1">
                {error || "Image hosting is not configured."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;