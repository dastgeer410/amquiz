import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const image = await geminiService.generateImage(prompt, aspectRatio);
      setGeneratedImage(image);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Prompt</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A futuristic cityscape at sunset, neon lights"
          className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
          rows={3}
        />
      </div>
      <div>
        <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Aspect Ratio</label>
        <select
          id="aspectRatio"
          value={aspectRatio}
          onChange={(e) => setAspectRatio(e.target.value)}
          className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
        >
          <option value="1:1">Square (1:1)</option>
          <option value="16:9">Landscape (16:9)</option>
          <option value="9:16">Portrait (9:16)</option>
          <option value="4:3">Standard (4:3)</option>
          <option value="3:4">Tall (3:4)</option>
        </select>
      </div>
      <Button onClick={handleGenerate} isLoading={isLoading} disabled={!prompt.trim()}>
        Generate Image
      </Button>
      {error && <p className="text-red-500">{error}</p>}
      {isLoading && <Spinner />}
      {generatedImage && (
        <div className="mt-4 p-2 border rounded-md dark:border-gray-600 inline-block">
          <img src={generatedImage} alt="Generated" className="max-w-full h-auto rounded-md" />
        </div>
      )}
    </div>
  );
};

export default ImageGenerator;
