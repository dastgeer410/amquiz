import React, { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { geminiService } from '../../../services/geminiService';

const TextToSpeechPage: React.FC = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError('Please enter some text to generate speech.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAudioUrl(null);
    try {
      const result = await geminiService.generateSpeech(text);
      setAudioUrl(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Text-to-Speech</h1>
      <div className="space-y-4">
        <div>
          <label htmlFor="tts-text" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Text</label>
          <textarea
            id="tts-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to convert to speech..."
            className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
            rows={5}
          />
        </div>
        <Button onClick={handleGenerate} isLoading={isLoading} disabled={!text.trim()}>
          Generate Speech
        </Button>
        {error && <p className="text-red-500">{error}</p>}
        {audioUrl && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Generated Audio:</h3>
            <audio controls src={audioUrl} className="w-full">
              Your browser does not support the audio element.
            </audio>
          </div>
        )}
      </div>
    </Card>
  );
};

export default TextToSpeechPage;
