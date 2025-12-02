import React, { useState, useRef, useEffect } from 'react';
import { Mic, X, Maximize2, Minimize2, ChevronDown, Volume2, MessageSquare, StopCircle } from 'lucide-react';
import { connectLiveSession, createPcmBlob, decodeAudioData, convertPCMToAudioBuffer } from '../services/geminiService';
import { LiveServerMessage } from '@google/genai';
import { Language, VoiceTone } from '../types';
import { Badge } from './Shared';

// --- PADH BOT AVATAR (SVG) ---
// Simulates Lottie behavior: Blinks, lip-syncs (basic), looks around
const PadhBot: React.FC<{ state: 'idle' | 'listening' | 'speaking' | 'thinking', size?: number }> = ({ state, size = 120 }) => {
  const [blink, setBlink] = useState(false);
  const [lookDir, setLookDir] = useState({ x: 0, y: 0 });
  
  // Random blink
  useEffect(() => {
    const blinkLoop = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, 4000 + Math.random() * 2000);
    return () => clearInterval(blinkLoop);
  }, []);

  // Subtle head movement
  useEffect(() => {
    if (state !== 'idle') return;
    const lookLoop = setInterval(() => {
        setLookDir({ x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 2 });
    }, 3000);
    return () => clearInterval(lookLoop);
  }, [state]);

  const primaryColor = state === 'listening' ? '#22c55e' : state === 'speaking' ? '#0ea5e9' : state === 'thinking' ? '#f59e0b' : '#38bdf8';

  return (
    <div className="relative transition-all duration-500" style={{ width: size, height: size }}>
       {/* Glow Backing */}
       <div className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-500 ${state === 'speaking' || state === 'thinking' ? 'opacity-60' : 'opacity-20'}`} style={{ backgroundColor: primaryColor }}></div>

       <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl overflow-visible">
          <g transform={`translate(${lookDir.x}, ${lookDir.y}) transition-all duration-1000 ease-in-out`}>
            {/* Head Shape */}
            <defs>
                <linearGradient id="botGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#020617" />
                </linearGradient>
            </defs>
            
            {/* Outer Helmet */}
            <path d="M20 25 C 20 10, 80 10, 80 25 L 80 75 C 80 90, 20 90, 20 75 Z" fill="url(#botGradient)" stroke={primaryColor} strokeWidth="1.5" className="transition-colors duration-300" />
            
            {/* Face Screen Area */}
            <rect x="25" y="30" width="50" height="40" rx="12" fill="#000" fillOpacity="0.9" stroke="#334155" strokeWidth="0.5" />

            {/* Eyes Container */}
            <g className={`transition-transform duration-300 ${state === 'listening' ? 'scale-110 origin-center' : ''}`}>
                {/* Left Eye */}
                <rect 
                    x="35" y="42" width="10" height={blink ? 2 : 10} rx="3" 
                    fill={primaryColor} 
                    className="transition-all duration-150"
                >
                    {!blink && state === 'thinking' && <animate attributeName="opacity" values="1;0.4;1" dur="1s" repeatCount="indefinite" />}
                </rect>
                
                {/* Right Eye */}
                <rect 
                    x="55" y="42" width="10" height={blink ? 2 : 10} rx="3" 
                    fill={primaryColor}
                    className="transition-all duration-150"
                >
                    {!blink && state === 'thinking' && <animate attributeName="opacity" values="1;0.4;1" dur="1s" repeatCount="indefinite" begin="0.1s" />}
                </rect>
            </g>

            {/* Mouth (Dynamic) */}
            <g transform="translate(50, 60)">
                {state === 'speaking' ? (
                    // Animated Waveform Mouth
                    <g>
                        <rect x="-12" y="-1" width="3" height="2" rx="1" fill={primaryColor}><animate attributeName="height" values="2;8;2" dur="0.4s" repeatCount="indefinite" /></rect>
                        <rect x="-6" y="-1" width="3" height="2" rx="1" fill={primaryColor}><animate attributeName="height" values="2;12;2" dur="0.3s" repeatCount="indefinite" /></rect>
                        <rect x="0" y="-1" width="3" height="2" rx="1" fill={primaryColor}><animate attributeName="height" values="2;6;2" dur="0.5s" repeatCount="indefinite" /></rect>
                        <rect x="6" y="-1" width="3" height="2" rx="1" fill={primaryColor}><animate attributeName="height" values="2;10;2" dur="0.35s" repeatCount="indefinite" /></rect>
                        <rect x="12" y="-1" width="3" height="2" rx="1" fill={primaryColor}><animate attributeName="height" values="2;5;2" dur="0.45s" repeatCount="indefinite" /></rect>
                    </g>
                ) : state === 'listening' ? (
                    // Listening Line (Mic active)
                    <rect x="-8" y="0" width="16" height="2" rx="1" fill={primaryColor} opacity="0.8">
                         <animate attributeName="width" values="16;20;16" dur="1s" repeatCount="indefinite" />
                         <animate attributeName="x" values="-8;-10;-8" dur="1s" repeatCount="indefinite" />
                    </rect>
                ) : (
                    // Idle Smile
                    <path d="M -6 0 Q 0 4 6 0" stroke={primaryColor} strokeWidth="2" fill="none" opacity="0.6" strokeLinecap="round"/>
                )}
            </g>
          </g>

          {/* Antennas */}
          <line x1="28" y1="25" x2="22" y2="15" stroke="#334155" strokeWidth="2" />
          <circle cx="22" cy="15" r="3" fill={state === 'thinking' ? '#fbbf24' : '#334155'} />
      </svg>
    </div>
  );
};

interface VoiceAssistantProps {
  userLanguage?: Language;
  userTone?: VoiceTone;
  onNavigateToChat?: () => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ userLanguage = 'English', userTone = 'Friendly', onNavigateToChat }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'processing' | 'speaking'>('idle');
  const [isExpanded, setIsExpanded] = useState(false);
  const [language, setLanguage] = useState<Language>(userLanguage);
  const [tone, setTone] = useState<VoiceTone>(userTone);

  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  const startSession = async () => {
    try {
      setStatus('connecting');
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      
      inputContextRef.current = inputCtx;
      audioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      sessionPromiseRef.current = connectLiveSession({
        language,
        tone,
        onOpen: () => {
          setStatus('listening');
          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          
          processor.onaudioprocess = (e) => {
             const inputData = e.inputBuffer.getChannelData(0);
             const pcmBlob = createPcmBlob(inputData);
             sessionPromiseRef.current?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
             });
          };

          source.connect(processor);
          processor.connect(inputCtx.destination);
          
          sourceRef.current = source;
          processorRef.current = processor;
        },
        onMessage: async (message: LiveServerMessage) => {
          const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          
          if (base64Audio && audioContextRef.current) {
            setStatus('speaking');
            const ctx = audioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            
            const rawBytes = decodeAudioData(base64Audio);
            const buffer = await convertPCMToAudioBuffer(rawBytes, ctx);
            
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            
            source.onended = () => {
               if (ctx.currentTime >= nextStartTimeRef.current - 0.1) {
                   setStatus('listening');
               }
            };
          }
        },
        onError: (e) => {
          console.error("Live API Error", e);
          setStatus('idle');
        },
        onClose: () => {
          setStatus('idle');
        }
      });

    } catch (err) {
      console.error(err);
      setStatus('idle');
    }
  };

  const stopSession = () => {
    if (processorRef.current && sourceRef.current) {
      sourceRef.current.disconnect();
      processorRef.current.disconnect();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (inputContextRef.current) inputContextRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    setStatus('idle');
    setIsOpen(false);
  };

  const toggleAssistant = () => {
    if (isOpen) {
      stopSession();
    } else {
      setIsOpen(true);
      startSession();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={toggleAssistant}
        className={`fixed bottom-8 right-8 z-50 flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 border backdrop-blur-md group ${
          isOpen ? 'bg-surface-900 border-red-500/50 text-red-400 animate-pulse' : 'bg-brand-600 border-white/20 text-white hover:bg-brand-500 hover:shadow-brand-500/50'
        }`}
        aria-label="Toggle Voice Assistant"
      >
        {isOpen ? <X size={28} /> : <Mic size={28} className="group-hover:animate-bounce" />}
      </button>

      {/* Voice Modal Panel - "Command Center" Style */}
      {isOpen && (
        <div className={`fixed z-40 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] overflow-hidden shadow-2xl border border-white/10 ${
          isExpanded 
            ? 'inset-0 bg-surface-950/98 backdrop-blur-xl flex flex-col' 
            : 'bottom-28 right-8 w-[400px] h-[520px] bg-surface-900/95 backdrop-blur-xl rounded-3xl flex flex-col'
        }`}>
          
          {/* Header */}
          <div className="flex justify-between items-center p-5 border-b border-white/5 bg-white/5">
             <div className="flex items-center gap-3">
               <div className={`w-2.5 h-2.5 rounded-full ${status === 'listening' ? 'bg-emerald-500' : status === 'speaking' ? 'bg-brand-400' : 'bg-amber-400'} animate-pulse shadow-[0_0_10px_currentColor]`}></div>
               <span className="font-display font-bold text-white text-xs uppercase tracking-[0.2em]">PadhBot Active</span>
             </div>
             <div className="flex gap-2">
               <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/10">
                 {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
               </button>
               {isExpanded && <button onClick={toggleAssistant} className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-white/10"><X size={16}/></button>}
             </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
             {/* Tech Grid Background */}
             <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'linear-gradient(rgba(14, 165, 233, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(14, 165, 233, 0.2) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
             </div>
             <div className="absolute inset-0 bg-gradient-to-b from-transparent to-surface-900/80 z-0 pointer-events-none"></div>

             <div className="relative z-10 flex flex-col items-center gap-8 w-full">
                <PadhBot state={status} size={isExpanded ? 240 : 160} />
                
                <div className="text-center space-y-3 w-full">
                   <h3 className="text-2xl font-display font-bold text-white tracking-tight animate-fade-in">
                     {status === 'connecting' && "Initializing..."}
                     {status === 'listening' && "Listening..."}
                     {status === 'speaking' && "Speaking..."}
                     {status === 'processing' && "Thinking..."}
                     {status === 'idle' && "Ready"}
                   </h3>
                   
                   <div className="flex justify-center gap-2">
                      <Badge variant="outline">{language}</Badge>
                      <Badge variant="outline">{tone}</Badge>
                   </div>
                </div>
             </div>
          </div>

          {/* Footer Controls */}
          <div className="p-5 bg-surface-950/80 border-t border-white/5 space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                   <select 
                     value={language} 
                     onChange={(e) => setLanguage(e.target.value as Language)}
                     className="w-full bg-surface-800 border border-white/10 rounded-xl py-3 pl-4 pr-8 text-xs font-medium text-white appearance-none outline-none focus:border-brand-500 hover:bg-surface-700 transition-colors"
                   >
                      {['English', 'Hindi', 'Telugu', 'Tamil', 'Malayalam', 'Kannada', 'Marathi'].map(l => <option key={l} value={l}>{l}</option>)}
                   </select>
                   <ChevronDown size={14} className="absolute right-3 top-3.5 text-slate-400 pointer-events-none"/>
                </div>
                <div className="relative">
                   <select
                     value={tone}
                     onChange={(e) => setTone(e.target.value as VoiceTone)}
                     className="w-full bg-surface-800 border border-white/10 rounded-xl py-3 pl-4 pr-8 text-xs font-medium text-white appearance-none outline-none focus:border-brand-500 hover:bg-surface-700 transition-colors"
                   >
                      {['Friendly', 'Professional', 'Energetic', 'Strict'].map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                   <ChevronDown size={14} className="absolute right-3 top-3.5 text-slate-400 pointer-events-none"/>
                </div>
             </div>

             <div className="flex gap-2">
                <button 
                  onClick={onNavigateToChat}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 py-3 rounded-xl border border-white/5 transition-colors text-xs font-bold uppercase tracking-wider"
                >
                  <MessageSquare size={14} /> Switch to Chat
                </button>
                <button 
                  onClick={stopSession}
                  className="flex items-center justify-center w-12 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-colors"
                >
                  <StopCircle size={18} />
                </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};