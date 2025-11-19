import { GoogleGenAI, GenerateContentResponse, Chat, Modality, Type, LiveServerMessage, Blob } from "@google/genai";

// Create a new instance for each call to ensure the latest API key is used,
// especially for features like Veo that use the aistudio.openSelectKey() dialog.
const getAiInstance = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your environment variables.');
  }
  return new GoogleGenAI({ apiKey });
};


// --- Helper Functions ---
const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};


// --- Service Implementation ---

export const geminiService = {
    // --- Chat ---
    createChat: (): Chat => {
        const ai = getAiInstance();
        return ai.chats.create({
            model: 'gemini-2.5-flash',
        });
    },

    // --- Image Playground ---
    generateImage: async (prompt: string, aspectRatio: string): Promise<string | null> => {
        const ai = getAiInstance();
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio as any,
            },
        });
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    },

    analyzeImage: async (prompt: string, imageFile: File): Promise<string> => {
        const ai = getAiInstance();
        const base64Data = await getBase64(imageFile);
        const imagePart = {
            inlineData: {
                mimeType: imageFile.type,
                data: base64Data,
            },
        };
        const textPart = { text: prompt };
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });
        return response.text;
    },

    editImage: async (prompt: string, imageFile: File): Promise<string | null> => {
        const ai = getAiInstance();
        const base64Data = await getBase64(imageFile);
        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: imageFile.type,
            },
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        return null;
    },

    // --- Video Generation ---
    generateVideo: async (prompt: string, imageFile: File | null, aspectRatio: '16:9' | '9:16') => {
        const ai = getAiInstance();
        let operation;
        if (imageFile) {
            const base64Data = await getBase64(imageFile);
            operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: prompt,
                image: {
                    imageBytes: base64Data,
                    mimeType: imageFile.type,
                },
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: aspectRatio,
                }
            });
        } else {
            operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: aspectRatio,
                }
            });
        }
        
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }
        
        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
             const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
             const response = await fetch(`${downloadLink}&key=${apiKey}`);
             const blob = await response.blob();
             return URL.createObjectURL(blob);
        }
        return null;
    },

    // --- Live Conversation ---
    connectLive: (callbacks: any) => {
        const ai = getAiInstance();
        return ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks,
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                },
                outputAudioTranscription: {},
            },
        });
    },

    // --- Admin: Maps Grounding ---
    findNearbyComponents: async (query: string, location: { latitude: number, longitude: number }): Promise<{ text: string, sources: any[] }> => {
        const ai = getAiInstance();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: query,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: location
                    }
                }
            },
        });
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        return { text: response.text, sources };
    },

    // --- Admin: Audio Transcription ---
    transcribeAudio: async (audioFile: File): Promise<string> => {
        const ai = getAiInstance();
        const base64Data = await getBase64(audioFile);
        const audioPart = {
            inlineData: {
                mimeType: audioFile.type,
                data: base64Data,
            },
        };
        const textPart = { text: "Transcribe this audio recording." };
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [audioPart, textPart] },
        });
        return response.text;
    },

    // --- Admin: Content Analyzer (Thinking Mode) ---
    analyzeContent: async (content: string, prompt: string): Promise<string> => {
        const ai = getAiInstance();
        const fullPrompt = `Based on the following content, please respond to the user's request.\n\nContent:\n---\n${content}\n---\n\nUser Request: ${prompt}`;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: fullPrompt,
            config: { thinkingConfig: { thinkingBudget: 32768 } }
        });
        return response.text;
    },

    // --- Admin: Text-to-Speech ---
    generateSpeech: async (text: string): Promise<string | null> => {
        const ai = getAiInstance();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        return base64Audio ? `data:audio/mp3;base64,${base64Audio}` : null;
    }
};