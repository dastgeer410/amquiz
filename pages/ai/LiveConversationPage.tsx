import React, { useState, useEffect, useRef } from 'react';
import { LiveServerMessage, Blob } from '@google/genai';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { geminiService } from '../../services/geminiService';

// --- Audio Helper Functions ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}


// --- Component ---
const LiveConversationPage: React.FC = () => {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [transcription, setTranscription] = useState<{ speaker: 'user' | 'model', text: string }[]>([]);
  const [status, setStatus] = useState('Idle. Press Start to begin.');
  
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  
  let nextStartTime = 0;

  const handleStartSession = async () => {
    try {
      setStatus('Requesting microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setStatus('Connecting to Gemini...');

      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      sessionPromiseRef.current = geminiService.connectLive({
        onopen: () => {
          setStatus('Connected. Start speaking.');
          setIsSessionActive(true);
          startMicrophone(stream);
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.outputTranscription) {
            setTranscription(prev => [...prev, { speaker: 'model', text: message.serverContent.outputTranscription.text }]);
          }
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
          if (base64Audio && outputAudioContextRef.current) {
            nextStartTime = Math.max(nextStartTime, outputAudioContextRef.current.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
            const source = outputAudioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputAudioContextRef.current.destination);
            source.start(nextStartTime);
            nextStartTime += audioBuffer.duration;
          }
        },
        onerror: (e: ErrorEvent) => {
          setStatus(`Error: ${(e as any).message || 'Connection failed'}. Please try again.`);
          console.error(e);
          handleStopSession();
        },
        onclose: () => {
          // Check if it was an intentional close
          if (isSessionActive) {
            setStatus('Session closed.');
            handleStopSession();
          }
        },
      });
      
    } catch (error) {
      setStatus('Microphone access denied or error starting session.');
      console.error('Failed to start session:', error);
    }
  };

  const startMicrophone = (stream: MediaStream) => {
    if (!sessionPromiseRef.current) return;

    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    const source = audioContextRef.current.createMediaStreamSource(stream);
    scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
      const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
      const pcmBlob = createBlob(inputData);
      
      // CRITICAL: Use the promise to send data to avoid race conditions
      sessionPromiseRef.current?.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    source.connect(scriptProcessorRef.current);
    scriptProcessorRef.current.connect(audioContextRef.current.destination);
  };
  
  const handleStopSession = () => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => {
        session.close();
      });
      sessionPromiseRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if(outputAudioContextRef.current){
        outputAudioContextRef.current.close();
        outputAudioContextRef.current = null;
    }
    setIsSessionActive(false);
    setStatus('Idle. Press Start to begin.');
    setTranscription([]);
  };
  
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      handleStopSession();
    };
  }, []);

  return (
    <Card className="h-[80vh] flex flex-col">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Live Conversation</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Speak with Gemini in real-time. Your conversation is transcribed below.</p>
      
      <div className="flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded-md mb-4">
        <p className="text-sm font-medium">Status: {status}</p>
        {!isSessionActive ? (
          <Button onClick={handleStartSession}>Start Session</Button>
        ) : (
          <Button onClick={handleStopSession} variant="danger">Stop Session</Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-md">
        {transcription.map((item, index) => (
          <div key={index}>
            <span className={`font-bold ${item.speaker === 'model' ? 'text-primary-600' : 'text-gray-800 dark:text-gray-200'}`}>
              {item.speaker === 'model' ? 'Gemini: ' : 'You: '}
            </span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default LiveConversationPage;