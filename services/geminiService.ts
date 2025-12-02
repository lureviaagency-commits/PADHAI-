import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { ChatMessage, Language } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Text Generation ---

export const generateTopicExplanation = async (topic: string, grade: string, language: string = "English") => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Explain the topic "${topic}" for a ${grade} student in ${language}. 
      Structure the response with Markdown:
      1. A brief, simple summary.
      2. Key concepts (bullet points).
      3. A real-world example.
      4. A future application of this concept.
      Keep the tone professional, encouraging, and clear. Avoid robotic language.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Explanation Error:", error);
    throw error;
  }
};

export const generateStudyNotes = async (topic: string, language: string = "English") => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create professional study notes for "${topic}" in ${language}.
      Use clean headers, bullet points, and bold text for importance.
      Include a "Key Takeaways" section at the end.
      Format: Markdown.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Notes Error:", error);
    throw error;
  }
};

// --- Real Chat ---

export const getChatResponse = async (history: ChatMessage[], newMessage: string, language: string = "English") => {
  try {
    // Convert app history to API history format
    const chatHistory = history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      history: chatHistory,
      config: {
        systemInstruction: `You are Padh AI, an advanced educational assistant. 
        Your goal is to explain concepts clearly, step-by-step.
        Always respond in ${language} unless asked otherwise.
        Use professional formatting (markdown) for math/code.
        Be encouraging but not childish.
        If the user asks a doubt, provide a structured answer with examples.`
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

// --- Dynamic Visualizer (SVG) ---

export const generateVisualConcept = async (topic: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a clean, educational SVG animation code to visually explain "${topic}".
      It should be a self-contained <svg> string.
      Use standard SVG shapes (rect, circle, path, text).
      Use <animate> or <animateTransform> tags inside the SVG for movement.
      Color palette: cool blues (#0ea5e9), deep slates (#1e293b), white, and emerald for accents.
      Do NOT include markdown backticks. Just return the raw SVG code.
      Keep the viewBox "0 0 500 300".
      Ensure text is legible (white or light grey).`,
    });
    
    let svg = response.text || "";
    svg = svg.replace(/```svg/g, '').replace(/```/g, '').trim();
    return svg;
  } catch (error) {
    console.error("Visualizer Error:", error);
    return null;
  }
};

// --- Live API (Voice Assistant) ---

interface LiveSessionConfig {
  onOpen: () => void;
  onMessage: (message: LiveServerMessage) => void;
  onError: (e: ErrorEvent) => void;
  onClose: (e: CloseEvent) => void;
  language?: string;
  tone?: string;
}

export const connectLiveSession = async (config: LiveSessionConfig) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: config.onOpen,
      onmessage: config.onMessage,
      onerror: config.onError,
      onclose: config.onClose,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: `You are Padh AI, a world-class tutor. 
      Speak in ${config.language || 'English'}.
      Tone: ${config.tone || 'Friendly'}. 
      Speak clearly, with a human-like pace. 
      You are helpful, patient, and knowledgeable.
      Do not be robotic.`,
    },
  });
};

// --- Audio Utils ---

export function createPcmBlob(data: Float32Array): { data: string, mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  
  let binary = '';
  const bytes = new Uint8Array(int16.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  
  return {
    data: btoa(binary),
    mimeType: 'audio/pcm;rate=16000',
  };
}

export function decodeAudioData(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function convertPCMToAudioBuffer(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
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