import React, { useState, useEffect, useRef } from 'react';
import { AppScreen, User, ChatMessage, Language, VoiceTone } from './types';
import { VoiceAssistant } from './components/VoiceAssistant';
import { Input, Button, TiltCard, Badge } from './components/Shared';
import { generateTopicExplanation, generateStudyNotes, getChatResponse, generateVisualConcept } from './services/geminiService';
import { 
  BookOpen, Brain, Video, FileText, Settings, ArrowLeft, Search, 
  Plus, Save, GraduationCap, Sparkles, CheckCircle, 
  MessageSquare, Mic, PenTool, Layout, Layers, User as UserIcon, Send,
  Globe, Play, Pause, FastForward, Rewind, Maximize2, X, Share2, MoreHorizontal,
  ArrowRight, ShieldCheck, Zap, SkipForward, ChevronRight, Download
} from 'lucide-react';

// --- SCREENS & SECTIONS ---

// 1. Loading Screen
const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000); 
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-surface-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-900/20 via-surface-950 to-surface-950"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        {/* Animated Logo */}
        <div className="w-16 h-16 relative mb-8">
           <div className="absolute inset-0 border-4 border-brand-500 rounded-full animate-ping opacity-20"></div>
           <div className="absolute inset-0 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
           <div className="absolute inset-2 bg-brand-600 rounded-full flex items-center justify-center font-bold text-white text-xl shadow-[0_0_20px_rgba(14,165,233,0.5)]">P</div>
        </div>
        
        <h1 className="text-4xl font-display font-bold text-white tracking-[0.2em] uppercase animate-fade-in">Padh AI</h1>
        <div className="mt-4 flex gap-1">
           <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse"></div>
           <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse delay-75"></div>
           <div className="w-2 h-2 bg-brand-500 rounded-full animate-pulse delay-150"></div>
        </div>
      </div>
    </div>
  );
};

// 2. Cinematic 3D Intro
const IntroSequence: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  
  const slides = [
    { 
      title: "The Future of Curriculum", 
      subtitle: "AI-first learning that adapts to you.", 
      icon: <Brain size={64}/>,
      color: "text-brand-400" 
    },
    { 
      title: "Multilingual Voice Tutor", 
      subtitle: "Learn in Telugu, Hindi, Tamil & more.", 
      icon: <Mic size={64}/>,
      color: "text-emerald-400"
    },
    { 
      title: "Visual Understanding", 
      subtitle: "Concepts drawn in real-time.", 
      icon: <PenTool size={64}/>,
      color: "text-accent-purple"
    }
  ];

  useEffect(() => {
    if (step < slides.length) {
      const timer = setTimeout(() => setStep(s => s + 1), 2500); 
      return () => clearTimeout(timer);
    } else {
      onComplete();
    }
  }, [step]);

  if (step >= slides.length) return null;

  return (
    <div className="h-screen w-full bg-surface-950 flex flex-col items-center justify-center relative overflow-hidden perspective-container">
       {/* Cinematic Background */}
       <div className="absolute inset-0 bg-surface-950 z-0"></div>
       <div className="absolute w-[800px] h-[800px] bg-brand-900/10 rounded-full blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse-slow"></div>

       {/* 3D Content Card */}
       <div className="relative z-10 text-center px-6 animate-slide-up key={step} max-w-2xl">
          <div className={`mx-auto mb-8 w-32 h-32 rounded-3xl bg-surface-900/50 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-2xl ${slides[step].color} transform rotate-3 hover:rotate-0 transition-transform duration-500`}>
             {slides[step].icon}
          </div>
          <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 tracking-tight leading-tight">
            {slides[step].title}
          </h2>
          <p className="text-xl text-slate-400 font-light tracking-wide">{slides[step].subtitle}</p>
       </div>

       {/* Progress & Skip */}
       <div className="absolute bottom-12 w-full px-12 flex justify-between items-end">
         <div className="flex gap-2">
           {slides.map((_, i) => (
             <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? 'w-12 bg-brand-500' : 'w-3 bg-slate-800'}`}></div>
           ))}
         </div>
         <Button variant="ghost" onClick={onComplete} className="text-xs uppercase tracking-widest hover:text-white group">
           Skip Intro <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
         </Button>
       </div>
    </div>
  );
};

// 3. Landing Page
const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-surface-950 text-slate-200 font-sans overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-surface-950/80 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center font-display font-bold text-white text-lg shadow-lg shadow-brand-500/20">P</div>
             <span className="font-display font-bold text-xl tracking-wide text-white">Padh AI</span>
           </div>
           <div className="hidden md:flex gap-8 text-sm font-medium text-slate-400">
             <a href="#features" className="hover:text-white transition-colors">Features</a>
             <a href="#curriculum" className="hover:text-white transition-colors">Curriculum</a>
             <a href="#comparison" className="hover:text-white transition-colors">Why Us</a>
           </div>
           <Button variant="primary" onClick={onGetStarted} className="px-6">Get Started</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-40 pb-24 px-6 relative">
        <div className="max-w-5xl mx-auto text-center relative z-10">
           <Badge variant="brand" className="mx-auto mb-8 py-1.5 px-4 text-xs">Future of EdTech</Badge>
           <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-8 leading-[1.1]">
             The Intelligent <br/> 
             <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-accent-cyan">Voice Tutor</span> for Everyone.
           </h1>
           <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
             Replace passive videos with active AI conversations. Multilingual, hands-free, and personalized to your curriculum.
           </p>
           <div className="flex flex-col sm:flex-row justify-center gap-4">
             <Button onClick={onGetStarted} className="px-10 py-4 text-base shadow-brand-500/25">Start Learning Now</Button>
             <Button variant="outline" className="px-10 py-4 text-base">Watch Demo</Button>
           </div>
        </div>
        
        {/* Abstract 3D shape */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-20 px-6 bg-surface-900/30 border-y border-white/5">
         <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
               {[
                 { icon: <Mic className="text-brand-400"/>, title: "Voice-First Learning", desc: "Talk naturally to Padh AI in Hindi, Telugu, Tamil, or English." },
                 { icon: <PenTool className="text-accent-purple"/>, title: "Whiteboard Animations", desc: "Watch concepts being drawn out in real-time for better retention." },
                 { icon: <MessageSquare className="text-emerald-400"/>, title: "Instant Doubt Solving", desc: "ChatGPT-style assistance that explains step-by-step." }
               ].map((f, i) => (
                 <div key={i} className="bg-surface-900 border border-white/5 p-8 rounded-3xl hover:border-brand-500/30 transition-colors group">
                    <div className="w-14 h-14 bg-surface-950 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg border border-white/5">
                      {React.cloneElement(f.icon as React.ReactElement, { size: 28 })}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                    <p className="text-slate-400 leading-relaxed">{f.desc}</p>
                 </div>
               ))}
            </div>
         </div>
      </section>
      
      {/* Comparison Section */}
      <section id="comparison" className="py-24 px-6">
         <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-display font-bold text-white text-center mb-16">Why Padh AI?</h2>
            <div className="bg-surface-900 border border-white/10 rounded-3xl overflow-hidden">
               <div className="grid grid-cols-2 p-6 border-b border-white/10 bg-surface-950/50 text-sm font-bold uppercase tracking-wider text-slate-500">
                  <div className="pl-4">Traditional EdTech</div>
                  <div className="pl-4 text-brand-400">Padh AI</div>
               </div>
               {[
                 { old: "Static recorded videos", new: "Real-time interactive voice tutor" },
                 { old: "One-size-fits-all", new: "Adapts to your speed & language" },
                 { old: "Text-based doubts", new: "Hybrid Voice + Chat explanation" },
                 { old: "Passive watching", new: "Active questioning & answering" }
               ].map((row, i) => (
                 <div key={i} className="grid grid-cols-2 p-6 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3 text-slate-400 pl-4"><X size={16} className="text-red-400"/> {row.old}</div>
                    <div className="flex items-center gap-3 text-white font-medium pl-4"><CheckCircle size={16} className="text-brand-400"/> {row.new}</div>
                 </div>
               ))}
            </div>
         </div>
      </section>

      <footer className="py-12 border-t border-white/5 bg-surface-950 text-center">
        <p className="text-slate-500 text-sm">© 2025 Padh AI Systems. Shaping the Future Curriculum.</p>
      </footer>
    </div>
  );
};

// 4. Auth Screen
const AuthScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface-950 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-900/5 skew-x-12"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-12 h-12 bg-surface-900 rounded-xl border border-white/10 mb-6 shadow-lg">
             <span className="font-display font-bold text-white text-xl">P</span>
           </div>
           <h2 className="text-3xl font-display font-bold text-white mb-2">{isLogin ? "Welcome Back" : "Create Account"}</h2>
           <p className="text-slate-400">Access your personalized AI tutor.</p>
        </div>

        <div className="bg-surface-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="space-y-5">
            {!isLogin && <Input placeholder="Full Name" icon={<UserIcon size={18}/>} />}
            <Input placeholder="Email Address" type="email" icon={<MessageSquare size={18}/>} />
            <Input placeholder="Password" type="password" icon={<ShieldCheck size={18}/>} />
            
            <Button onClick={onComplete} className="w-full py-4 text-base shadow-brand-500/20">
              {isLogin ? "Sign In" : "Sign Up"}
            </Button>
            
            <div className="relative py-2">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
               <div className="relative flex justify-center"><span className="bg-surface-900 px-4 text-xs text-slate-500 uppercase">Or continue with</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
               <Button variant="secondary" className="text-xs">Google</Button>
               <Button variant="secondary" className="text-xs">GitHub</Button>
            </div>
            
            <p className="text-center text-slate-500 mt-6 text-xs cursor-pointer hover:text-brand-400 transition-colors" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Don't have an account? Create one" : "Already have an account? Login"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. Questionnaire Screen
const QuestionnaireScreen: React.FC<{ onComplete: (user: User) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Partial<User>>({});

  const handleNext = (update: Partial<User>) => {
    const newData = { ...data, ...update };
    setData(newData);
    if (step < 2) setStep(step + 1);
    else onComplete(newData as User);
  };

  const steps = [
    {
      title: "Select your Grade",
      desc: "We customize the curriculum based on this.",
      options: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Undergrad'],
      key: 'grade',
      icon: <GraduationCap size={32} className="text-brand-400"/>
    },
    {
      title: "Preferred Language",
      desc: "Padh AI will speak and explain in this language.",
      options: ['English', 'Hindi', 'Telugu', 'Tamil', 'Malayalam'],
      key: 'language',
      icon: <Globe size={32} className="text-emerald-400"/>
    },
    {
      title: "Teaching Style",
      desc: "How do you learn best?",
      options: ['Friendly', 'Professional', 'Energetic'],
      key: 'voiceTone',
      icon: <Zap size={32} className="text-amber-400"/>
    }
  ];

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-6">
       <div className="max-w-xl w-full">
         <div className="mb-8 flex justify-between items-end px-2">
            <div>
               <h2 className="text-2xl font-bold text-white mb-1">Setup Profile</h2>
               <p className="text-slate-400 text-sm">Customize your AI experience</p>
            </div>
            <span className="text-brand-500 font-mono text-sm font-bold">Step {step + 1}/3</span>
         </div>
         
         <div className="bg-surface-900 border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            {/* Step Content */}
            <div className="relative z-10 animate-fade-in key={step}">
               <div className="w-16 h-16 bg-surface-950 rounded-2xl border border-white/10 flex items-center justify-center mb-6 shadow-inner">
                  {steps[step].icon}
               </div>
               <h3 className="text-xl font-bold text-white mb-2">{steps[step].title}</h3>
               <p className="text-slate-400 mb-8">{steps[step].desc}</p>
               
               <div className="grid grid-cols-1 gap-3">
                  {steps[step].options.map(opt => (
                    <button 
                      key={opt}
                      onClick={() => handleNext({ [steps[step].key]: opt })}
                      className="group flex items-center justify-between p-4 text-left rounded-xl bg-surface-950 border border-white/5 hover:border-brand-500/50 hover:bg-brand-900/10 transition-all"
                    >
                      <span className="text-slate-300 group-hover:text-white font-medium">{opt}</span>
                      <ChevronRight size={16} className="text-slate-600 group-hover:text-brand-400"/>
                    </button>
                  ))}
               </div>
            </div>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-brand-500 transition-all duration-500" style={{ width: `${((step + 1) / 3) * 100}%` }}></div>
         </div>
       </div>
    </div>
  );
};

// 6. Whiteboard Screen (Advanced Player)
const WhiteboardScreen: React.FC<{ topic: string, onBack: () => void }> = ({ topic, onBack }) => {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showNotes, setShowNotes] = useState(false);

  useEffect(() => {
    generateVisualConcept(topic).then(svg => {
      setSvgContent(svg);
      setLoading(false);
    });
  }, [topic]);

  return (
    <div className="h-screen bg-surface-950 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-surface-900/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft size={18}/>
          </button>
          <div>
             <h1 className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                <Video size={14} className="text-brand-400"/> {topic}
             </h1>
             <p className="text-[10px] text-slate-500 uppercase tracking-wider">Concept Visualization</p>
          </div>
        </div>
        <div className="flex gap-3">
           <Button variant="secondary" className="h-9 px-4 text-xs gap-2" onClick={() => setShowNotes(!showNotes)}>
             <FileText size={14}/> {showNotes ? "Hide Notes" : "Take Notes"}
           </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
         {/* Main Player Area */}
         <div className="flex-1 flex flex-col bg-black/40 relative">
            <div className="flex-1 relative flex items-center justify-center p-8">
               {loading ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-brand-400 uppercase tracking-widest font-bold animate-pulse">Generating Animation...</span>
                  </div>
               ) : (
                  <div className="w-full max-w-5xl aspect-video bg-surface-900 rounded-xl border border-white/10 shadow-2xl relative overflow-hidden group">
                     {/* SVG Content */}
                     <div className="w-full h-full p-12 flex items-center justify-center" dangerouslySetInnerHTML={{ __html: svgContent || '' }} />
                     
                     {/* Overlay Controls */}
                     <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6`}>
                        <div className="flex items-center justify-between text-white">
                           <div className="flex items-center gap-4">
                              <button onClick={() => setIsPlaying(!isPlaying)} className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform">
                                {isPlaying ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor" className="ml-1"/>}
                              </button>
                              <div className="flex gap-2">
                                 <button className="p-2 hover:bg-white/20 rounded-full"><Rewind size={20}/></button>
                                 <button className="p-2 hover:bg-white/20 rounded-full"><FastForward size={20}/></button>
                              </div>
                              <span className="text-xs font-mono text-slate-300">00:42 / 03:15</span>
                           </div>
                           
                           <div className="flex items-center gap-3">
                              <div className="flex bg-black/50 rounded-lg p-1">
                                 {[0.5, 1, 1.5, 2].map(s => (
                                    <button key={s} onClick={() => setSpeed(s)} className={`px-2 py-1 text-xs rounded ${speed === s ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                                       {s}x
                                    </button>
                                 ))}
                              </div>
                              <button className="p-2 hover:bg-white/20 rounded-full"><Maximize2 size={18}/></button>
                           </div>
                        </div>
                     </div>
                  </div>
               )}
            </div>
         </div>

         {/* Side Panel (Notes) */}
         {showNotes && (
            <div className="w-80 bg-surface-900 border-l border-white/5 flex flex-col animate-fade-in">
               <div className="p-4 border-b border-white/5 font-bold text-white text-sm">Smart Notes</div>
               <div className="flex-1 p-4 overflow-y-auto">
                  <div className="bg-surface-950 p-4 rounded-xl border border-white/5 text-slate-300 text-sm leading-relaxed min-h-[300px]">
                     <h3 className="font-bold text-white mb-2">{topic}</h3>
                     <ul className="list-disc list-inside space-y-2 text-slate-400">
                        <li>Key concept definition goes here.</li>
                        <li>Important formula: a² + b² = c²</li>
                        <li>Real world application note.</li>
                     </ul>
                  </div>
               </div>
               <div className="p-4 border-t border-white/5">
                  <Button className="w-full text-xs" variant="secondary"><Download size={14}/> Export PDF</Button>
               </div>
            </div>
         )}
      </div>
    </div>
  );
};

// 7. Chat Screen
const ChatScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hello! I'm Padh AI. Ask me any doubt or upload a problem image.", timestamp: new Date() }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSend = async () => {
    if(!input.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    
    try {
        const responseText = await getChatResponse(messages, input);
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: responseText, timestamp: new Date() }]);
    } catch (e) {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting. Please try again.", timestamp: new Date() }]);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-surface-950">
      <header className="h-16 px-6 border-b border-white/5 bg-surface-900 flex items-center justify-between">
         <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"><ArrowLeft size={18}/></button>
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center font-bold text-white text-xs">AI</div>
               <div>
                  <h2 className="font-bold text-white text-sm">Padh Assistant</h2>
                  <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div><span className="text-[10px] text-slate-400">Online</span></div>
               </div>
            </div>
         </div>
      </header>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-surface-800 text-slate-200 border border-white/5 rounded-tl-none'
            }`}>
               {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-surface-900 border-t border-white/5">
         <div className="max-w-4xl mx-auto flex gap-3">
            <button className="p-3 bg-surface-800 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"><Plus size={20}/></button>
            <Input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              placeholder="Type your doubt here..." 
              className="bg-surface-950 border-transparent focus:bg-surface-950"
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button onClick={handleSend} className="px-5"><Send size={18}/></Button>
         </div>
      </div>
    </div>
  );
};

// 8. Settings Screen
const SettingsScreen: React.FC<{ user: User, onBack: () => void }> = ({ user, onBack }) => {
    return (
        <div className="min-h-screen bg-surface-950 p-6 md:p-12">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-lg text-slate-400"><ArrowLeft size={20}/></button>
                    <h1 className="text-2xl font-display font-bold text-white">Settings</h1>
                </div>
                
                <div className="space-y-6">
                    {/* Profile */}
                    <div className="bg-surface-900 border border-white/5 rounded-2xl p-6">
                        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><UserIcon size={18} className="text-brand-400"/> Profile</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-xs text-slate-500 uppercase">Grade</label><div className="text-slate-200">{user.grade}</div></div>
                            <div><label className="text-xs text-slate-500 uppercase">Language</label><div className="text-slate-200">{user.language}</div></div>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="bg-surface-900 border border-white/5 rounded-2xl p-6">
                        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Settings size={18} className="text-brand-400"/> Preferences</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-slate-300">Voice Tone</span>
                                <Badge variant="outline">{user.voiceTone}</Badge>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-slate-300">Theme</span>
                                <Badge variant="outline">Dark (System)</Badge>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-slate-300">Notifications</span>
                                <div className="w-10 h-5 bg-brand-600 rounded-full relative cursor-pointer"><div className="w-3 h-3 bg-white rounded-full absolute right-1 top-1"></div></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// 9. Dashboard Screen
const DashboardScreen: React.FC<{ user: User, onNavigate: (s: AppScreen) => void }> = ({ user, onNavigate }) => {
  return (
    <div className="min-h-screen bg-surface-950 pb-20 font-sans">
       {/* Header */}
       <header className="sticky top-0 z-30 bg-surface-950/90 backdrop-blur-md border-b border-white/5 px-6 h-16 flex justify-between items-center">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center font-display font-bold text-white text-sm shadow-brand-500/20 shadow-md">P</div>
            <span className="font-display font-bold text-white tracking-wide text-sm">PADH AI</span>
         </div>
         <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-surface-900 px-3 py-1.5 rounded-full border border-white/5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs text-slate-300 font-medium">{user.grade} • {user.language}</span>
            </div>
            <button onClick={() => onNavigate(AppScreen.SETTINGS)} className="w-9 h-9 rounded-full bg-surface-800 flex items-center justify-center text-slate-400 border border-white/10 hover:border-brand-500 hover:text-white transition-all">
                <Settings size={16} />
            </button>
         </div>
       </header>

       <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-12">
          
          {/* 3D Hero Section */}
          <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-r from-surface-900 to-brand-900/30 border border-white/10 p-8 md:p-12 flex items-center justify-between shadow-2xl group">
             <div className="relative z-10 max-w-xl">
                <Badge variant="accent" className="mb-4">AI Tutor Active</Badge>
                <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-6 leading-tight">
                   Ready to learn, <br/><span className="text-brand-400">Future Leader?</span>
                </h1>
                <p className="text-slate-400 mb-8 max-w-md text-sm md:text-base leading-relaxed">
                   Your personalized curriculum for {user.grade} is ready. 
                   Padh AI has prepared new visual lessons for you.
                </p>
                <div className="flex gap-4">
                   <Button onClick={() => onNavigate(AppScreen.CHAT)} className="px-6 py-3 text-sm">Resume Session</Button>
                   <Button variant="secondary" onClick={() => onNavigate(AppScreen.ANIMATION)} className="px-6 py-3 text-sm">Explore Visuals</Button>
                </div>
             </div>
             
             {/* 3D Abstract Element */}
             <div className="hidden md:block absolute right-12 top-1/2 -translate-y-1/2">
                <div className="w-64 h-64 relative preserve-3d animate-float">
                   <div className="absolute inset-0 bg-brand-500/20 rounded-full blur-3xl"></div>
                   <Brain size={200} className="text-brand-500/80 drop-shadow-[0_0_30px_rgba(14,165,233,0.3)]" strokeWidth={0.5}/>
                </div>
             </div>
          </div>

          {/* Tools Grid - Premium 3D Cards */}
          <div>
            <div className="flex justify-between items-end mb-6">
                <h2 className="text-lg font-bold text-white flex items-center gap-2"><Layers size={20} className="text-brand-400"/> Learning Tools</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
               {[
                 { title: "Voice Tutor", icon: <Mic size={24}/>, nav: AppScreen.CHAT, color: "text-brand-400", desc: "Speak naturally" },
                 { title: "Whiteboard", icon: <Video size={24}/>, nav: AppScreen.ANIMATION, color: "text-accent-purple", desc: "Visual concepts" },
                 { title: "Smart Notes", icon: <FileText size={24}/>, nav: AppScreen.NOTES, color: "text-emerald-400", desc: "Auto-generated" },
                 { title: "Doubt Solver", icon: <MessageSquare size={24}/>, nav: AppScreen.CHAT, color: "text-amber-400", desc: "Instant help" }
               ].map((item, i) => (
                 <TiltCard key={i} onClick={() => onNavigate(item.nav)} className="bg-surface-900 border-white/5 p-6 flex flex-col gap-4 group">
                    <div className={`w-12 h-12 rounded-xl bg-surface-950 flex items-center justify-center ${item.color} shadow-inner border border-white/5 group-hover:scale-110 transition-transform`}>
                      {item.icon}
                    </div>
                    <div>
                        <span className="font-bold text-white text-lg block mb-1">{item.title}</span>
                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{item.desc}</span>
                    </div>
                 </TiltCard>
               ))}
            </div>
          </div>

          {/* Recommended Section */}
          <div className="grid md:grid-cols-3 gap-6">
             <div className="md:col-span-2 bg-surface-900/40 border border-white/5 rounded-3xl p-8">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-white">Recommended for {user.grade}</h3>
                    <Button variant="ghost" className="text-xs">View All</Button>
                </div>
                <div className="space-y-3">
                   {['Pythagoras Theorem', 'Laws of Motion', 'Chemical Bonding', 'Indian History 1947'].map((topic, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-surface-950/40 rounded-xl hover:bg-surface-950 border border-transparent hover:border-brand-500/20 transition-all cursor-pointer group">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-surface-900 flex items-center justify-center text-slate-400 group-hover:text-brand-400 transition-colors border border-white/5"><Play size={14} fill="currentColor" className="ml-0.5"/></div>
                            <div>
                                <span className="text-slate-200 text-sm font-bold block group-hover:text-white">{topic}</span>
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Concept • 10m</span>
                            </div>
                         </div>
                         <Button variant="ghost" className="h-8 w-8 p-0 rounded-full"><ChevronRight size={16}/></Button>
                      </div>
                   ))}
                </div>
             </div>
             
             {/* Pro Banner */}
             <div className="bg-gradient-to-br from-brand-900/20 to-accent-purple/10 border border-brand-500/10 rounded-3xl p-8 flex flex-col justify-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-2xl rounded-full"></div>
                <Sparkles size={32} className="text-brand-400 mx-auto mb-4"/>
                <h3 className="text-xl font-display font-bold text-white mb-2">Padh Pro</h3>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">Unlock GPT-4 Turbo, Unlimited Voice Hours, and offline access.</p>
                <Button variant="primary" className="w-full text-xs font-bold uppercase tracking-wider">Upgrade Plan</Button>
             </div>
          </div>
       </div>
    </div>
  );
};

// --- APP ROOT ---

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.LOADING);
  const [user, setUser] = useState<User | null>(null);
  const [currentTopic, setCurrentTopic] = useState("Pythagoras Theorem");

  const handleSetupComplete = (u: User) => { setUser(u); setScreen(AppScreen.HOME); };

  const renderScreen = () => {
    switch (screen) {
      case AppScreen.LOADING: return <LoadingScreen onComplete={() => setScreen(AppScreen.INTRO)} />;
      case AppScreen.INTRO: return <IntroSequence onComplete={() => setScreen(AppScreen.LANDING)} />;
      case AppScreen.LANDING: return <LandingPage onGetStarted={() => setScreen(AppScreen.AUTH)} />;
      case AppScreen.AUTH: return <AuthScreen onComplete={() => setScreen(AppScreen.QUESTIONNAIRE)} />;
      case AppScreen.QUESTIONNAIRE: return <QuestionnaireScreen onComplete={handleSetupComplete} />;
      case AppScreen.HOME: return user ? <DashboardScreen user={user} onNavigate={setScreen} /> : null;
      case AppScreen.CHAT: return <ChatScreen onBack={() => setScreen(AppScreen.HOME)} />;
      case AppScreen.ANIMATION: return <WhiteboardScreen topic={currentTopic} onBack={() => setScreen(AppScreen.HOME)} />;
      case AppScreen.NOTES: return <div className="p-10 text-white bg-surface-950 min-h-screen"><button onClick={() => setScreen(AppScreen.HOME)} className="mb-4 text-slate-400 flex items-center gap-2"><ArrowLeft size={16}/> Back</button><h1 className="text-3xl font-bold font-display">Notes Library</h1><p className="text-slate-500 mt-2">Your saved notes will appear here.</p></div>;
      case AppScreen.SETTINGS: return user ? <SettingsScreen user={user} onBack={() => setScreen(AppScreen.HOME)} /> : null;
      default: return null;
    }
  };

  return (
    <>
      {renderScreen()}
      {/* Voice Assistant available on specific screens */}
      {user && [AppScreen.HOME, AppScreen.CHAT, AppScreen.ANIMATION].includes(screen) && (
        <VoiceAssistant 
            userLanguage={user.language} 
            userTone={user.voiceTone} 
            onNavigateToChat={() => setScreen(AppScreen.CHAT)}
        />
      )}
    </>
  );
};

export default App;