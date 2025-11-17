import React, { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';

const ContentAnalyzerPage: React.FC = () => {
  const [content, setContent] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!content.trim() || !prompt.trim()) {
      setError('Please provide both content and a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await geminiService.analyzeContent(content, prompt);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Content Analyzer</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Leverage Gemini Pro with Thinking Mode for complex analysis and reasoning tasks.</p>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Content to Analyze</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your text content here..."
            className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
            rows={10}
          />
        </div>
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Your Prompt/Question</label>
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Summarize the key points, find contradictions"
            className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <Button onClick={handleAnalyze} isLoading={isLoading} disabled={!content.trim() || !prompt.trim()}>
          Analyze Content
        </Button>
        {error && <p className="text-red-500">{error}</p>}
        {isLoading && <Spinner />}
        {result && (
          <div className="mt-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-900/50 dark:border-gray-600">
            <h3 className="font-semibold mb-2">Analysis Result:</h3>
            <p className="whitespace-pre-wrap">{result}</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ContentAnalyzerPage;
