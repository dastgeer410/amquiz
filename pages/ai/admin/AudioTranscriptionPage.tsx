import React, { useState, useRef } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';
import FileUpload from '../../../components/FileUpload';

const AudioTranscriptionPage: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleFileSelect = (file: File) => {
    setAudioFile(file);
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], "recording.webm", { type: 'audio/webm' });
        setAudioFile(file);
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      setError("Microphone access denied. Please enable it in your browser settings.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const handleTranscribe = async () => {
    if (!audioFile) {
      setError('Please record or upload an audio file first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setTranscription(null);
    try {
      const result = await geminiService.transcribeAudio(audioFile);
      setTranscription(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Audio Transcription</h1>
      <div className="space-y-4">
        <div className="p-4 border rounded-md dark:border-gray-600">
            <h3 className="font-semibold mb-2">Option 1: Record Audio</h3>
            {!isRecording ? (
                <Button onClick={handleStartRecording}>Start Recording</Button>
            ) : (
                <Button onClick={handleStopRecording} variant="danger">Stop Recording</Button>
            )}
        </div>

        <div className="p-4 border rounded-md dark:border-gray-600">
             <h3 className="font-semibold mb-2">Option 2: Upload Audio File</h3>
             <FileUpload onFileSelect={handleFileSelect} acceptedTypes="audio/*" maxSizeMB={10} />
        </div>
        
        {audioFile && <p className="text-green-600">Audio ready: {audioFile.name}</p>}

        <Button onClick={handleTranscribe} isLoading={isLoading} disabled={!audioFile}>
          Transcribe Audio
        </Button>

        {error && <p className="text-red-500">{error}</p>}
        {isLoading && <Spinner />}
        {transcription && (
          <div className="mt-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-900/50 dark:border-gray-600">
            <h3 className="font-semibold mb-2">Transcription Result:</h3>
            <p className="whitespace-pre-wrap">{transcription}</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AudioTranscriptionPage;
