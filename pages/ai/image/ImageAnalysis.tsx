import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';
import FileUpload from '../../../components/FileUpload';

const ImageAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!prompt.trim() || !imageFile) {
      setError('Please enter a prompt and select an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    try {
      const result = await geminiService.analyzeImage(prompt, imageFile);
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileUpload onFileSelect={handleFileSelect} acceptedTypes="image/*" maxSizeMB={4} />
      {imagePreview && (
        <div className="mt-4">
          <img src={imagePreview} alt="Preview" className="max-w-xs h-auto rounded-md border p-1" />
        </div>
      )}
      <div>
        <label htmlFor="analysis-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Question about the image</label>
        <input
          id="analysis-prompt"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., What is the main subject of this photo?"
          className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
        />
      </div>
      <Button onClick={handleAnalyze} isLoading={isLoading} disabled={!prompt.trim() || !imageFile}>
        Analyze Image
      </Button>
      {error && <p className="text-red-500">{error}</p>}
      {isLoading && <Spinner />}
      {analysisResult && (
        <div className="mt-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-900/50 dark:border-gray-600">
          <h3 className="font-semibold mb-2">Analysis Result:</h3>
          <p className="whitespace-pre-wrap">{analysisResult}</p>
        </div>
      )}
    </div>
  );
};

export default ImageAnalysis;
