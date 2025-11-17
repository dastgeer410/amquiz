import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';
import FileUpload from '../../../components/FileUpload';

const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !imageFile) {
      setError('Please enter a prompt and select an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    try {
      const result = await geminiService.editImage(prompt, imageFile);
      setEditedImage(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileUpload onFileSelect={handleFileSelect} acceptedTypes="image/*" maxSizeMB={4} />
      <div>
        <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Editing Instruction</label>
        <input
          id="edit-prompt"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Add a retro filter, make the sky blue"
          className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
        />
      </div>
      <Button onClick={handleEdit} isLoading={isLoading} disabled={!prompt.trim() || !imageFile}>
        Edit Image
      </Button>
      {error && <p className="text-red-500">{error}</p>}
      
      {isLoading && <Spinner />}
      
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {imagePreview && (
          <div>
            <h3 className="font-semibold mb-2">Original</h3>
            <img src={imagePreview} alt="Original" className="w-full h-auto rounded-md border p-1" />
          </div>
        )}
        {editedImage && (
          <div>
            <h3 className="font-semibold mb-2">Edited</h3>
            <img src={editedImage} alt="Edited" className="w-full h-auto rounded-md border p-1" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditor;
