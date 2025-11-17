import React, { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { geminiService } from '../../services/geminiService';
import FileUpload from '../../components/FileUpload';

// FIX: Defined a named interface `AIStudio` for `window.aistudio` to resolve a TypeScript error about subsequent property declarations needing the same type.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

const VideoGenerationPage: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [isKeySelected, setIsKeySelected] = useState(false);
  const [isCheckingKey, setIsCheckingKey] = useState(true);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsKeySelected(hasKey);
      }
      setIsCheckingKey(false);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success after dialog opens to avoid race conditions
      setIsKeySelected(true);
    }
  };

  const handleFileSelect = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedVideo(null);
    try {
      const videoUrl = await geminiService.generateVideo(prompt, imageFile, aspectRatio);
      setGeneratedVideo(videoUrl);
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during video generation.';
      setError(errorMessage);
       if (errorMessage.includes('Requested entity was not found.')) {
        setError('API Key error. Please select a valid API key.');
        setIsKeySelected(false);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderContent = () => {
    if (isCheckingKey) {
        return <Spinner />;
    }

    if (!isKeySelected) {
        return (
            <div className="text-center">
                <p className="mb-4 text-gray-700 dark:text-gray-300">
                    To use the video generation feature, you need to select a Gemini API key. Please ensure your project is set up with billing.
                </p>
                <Button onClick={handleSelectKey}>Select API Key</Button>
                <p className="mt-2 text-sm text-gray-500">
                    For more information, see the{' '}
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                        billing documentation
                    </a>.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Starting Image (Optional)</label>
                <FileUpload onFileSelect={handleFileSelect} acceptedTypes="image/*" maxSizeMB={4} />
                {imagePreview && (
                    <div className="mt-2">
                        <img src={imagePreview} alt="Preview" className="max-w-xs h-auto rounded-md border p-1" />
                    </div>
                )}
            </div>
            <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Prompt</label>
                <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., A majestic eagle soaring through the mountains"
                    className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                    rows={3}
                />
            </div>
            <div>
                <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Aspect Ratio</label>
                <select
                    id="aspectRatio"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as '16:9' | '9:16')}
                    className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                >
                    <option value="16:9">Landscape (16:9)</option>
                    <option value="9:16">Portrait (9:16)</option>
                </select>
            </div>
            <Button onClick={handleGenerate} isLoading={isLoading} disabled={!prompt.trim()}>
                Generate Video
            </Button>
            {error && <p className="text-red-500">{error}</p>}
            {isLoading && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-md text-center">
                    <Spinner size="sm" />
                    <p className="mt-2 text-blue-800 dark:text-blue-200">Video generation can take a few minutes. Please be patient...</p>
                </div>
            )}
            {generatedVideo && (
                <div className="mt-4 p-2 border rounded-md dark:border-gray-600">
                    <video src={generatedVideo} controls className="w-full h-auto rounded-md" />
                </div>
            )}
        </div>
    );
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Video Generation</h1>
      {renderContent()}
    </Card>
  );
};

export default VideoGenerationPage;