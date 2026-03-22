import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Paperclip, Copy, Bot, User as UserIcon, Terminal, X, Rocket, Mail, MessageCircle, AlertCircle, BrainCircuit, Phone, Info, Sparkles } from 'lucide-react';
import { api } from '../api';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  trace?: string[];
  image?: { data: string; mimeType: string };
}

export default function ChatWindow({ messages, currentConversationId, saveMessage, theme, toggleTheme, onEnterPro }: any) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTraceIndex, setActiveTraceIndex] = useState<number | null>(null);
  
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadingMessages = [
    "Establishing Encryption Matrix...",
    "Searching Web Browser...",
    "Crawling Data Points...",
    "Calling Gemini / OpenRouter API...",
    "Formatting JSON Output..."
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, activeTraceIndex, selectedImage, loadingStep]);

  useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
      }, 1500); // cycle text every 1.5 seconds playfully
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage({ data: reader.result as string, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async (e?: React.FormEvent, forceInput?: string) => {
    e?.preventDefault();
    const txt = forceInput !== undefined ? forceInput : input;
    if (!txt.trim() && !loading && !selectedImage) return;
    
    setInput('');
    setSelectedImage(null);
    setLoading(true);
    
    saveMessage(currentConversationId, 'user', txt); 

    try {
      const { data } = await api.post('/chat', { 
        messages: [...messages, { role: 'user', content: txt, image: selectedImage }], 
        agentMode: true
      });
      saveMessage(currentConversationId, 'assistant', data.reply.content, data.reply.trace);
    } catch (error) {
      console.error("Chat Error", error);
      saveMessage(currentConversationId, 'assistant', '```json\n{\n  "action": "error",\n  "message": "Execution failed API Error."\n}\n```');
    } finally {
      setLoading(false);
    }
  };

  const handleMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in your browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => (prev ? prev + ' ' : '') + transcript);
    };
    recognition.start();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const parseJSON = (str: string) => {
    try {
      let clean = str.trim();
      if (clean.startsWith('```json')) {
        clean = clean.replace(/^```json/, '').replace(/```$/, '').trim();
      } else if (clean.startsWith('```')) {
        clean = clean.replace(/^```/, '').replace(/```$/, '').trim();
      }
      return JSON.parse(clean);
    } catch {
      return null;
    }
  };

  const premiumStickers = ["🔥", "🚀", "💡", "💰", "💎", "💻", "🤖", "⚡", "✨", "🧠"];

  return (
    <div className="flex flex-col h-full w-full font-sans premium-bg text-white">
      
      {/* Background Stylings */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />

      {/* Extreme Header with Chat Buddy Pro Button and Support Status */}
      <header className="h-[76px] flex items-center justify-between px-6 border-b border-white/5 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
            <Rocket size={22} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
              SPECIAL AGENT
            </h2>
            <div className="text-[10px] sm:text-xs font-bold text-indigo-300 uppercase tracking-widest mt-0.5">
               Task Execution Engine
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           {/* Support Contact Info */}
           <div className="hidden lg:flex flex-col items-end text-xs font-medium text-gray-400 leading-snug border-r border-white/10 pr-4">
              <span className="flex items-center gap-1.5"><Mail size={12}/> chatbuddy@gmail.com</span>
              <span className="flex items-center gap-1.5"><Phone size={12}/> 8780321556</span>
           </div>
           
           {/* Chat Buddy Pro Button Indicator */}
           <button onClick={onEnterPro} className="relative group overflow-hidden rounded-full p-[1px]">
             <span className="absolute inset-0 bg-gradient-to-r from-teal-400 via-blue-500 to-purple-500 rounded-full animate-[spin_3s_linear_infinite]" />
             <div className="relative bg-[#0F172A] px-4 py-1.5 rounded-full flex items-center gap-2 transition-colors group-hover:bg-white/5">
                <Sparkles size={14} className="text-teal-400 group-hover:animate-pulse" />
                <span className="text-xs sm:text-sm font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-400">CHAT BUDDY PRO</span>
             </div>
           </button>
        </div>
      </header>
      
      {/* Mobile Support Bar Display (Hidden on Desktop) */}
      <div className="lg:hidden w-full bg-white/5 border-b border-white/5 flex items-center justify-center gap-6 py-1.5 text-[10px] text-gray-400 tracking-wider">
         <span className="flex items-center gap-1"><Mail size={10}/> chatbuddy@gmail.com</span>
         <span className="flex items-center gap-1"><Phone size={10}/> +91 8780321556</span>
      </div>

      {/* Main Chat Display */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 z-10 w-full flex flex-col items-center">
        <div className="w-full max-w-4xl flex flex-col space-y-6">
        
          {messages.length === 0 ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="h-full mt-[10vh] flex flex-col items-center text-center">
              <div className="relative mb-6">
                 <div className="absolute inset-0 bg-indigo-500/50 blur-[50px] rounded-full animate-pulse" />
                 <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-6 rounded-3xl shadow-2xl relative z-10">
                   <Rocket size={64} className="text-white drop-shadow-lg" />
                 </div>
              </div>
              <h3 className="text-4xl font-extrabold mb-4 tracking-tight">I am ready for commands.</h3>
              <p className="text-lg max-w-lg text-indigo-200/80 mb-10 leading-relaxed font-medium">
                Issue a directive. I will parse it accurately, execute the web search, and return keypoints or structured JSON.
              </p>
            </motion.div>
          ) : (
            messages.map((msg: Message, i: number) => {
              const jsonObj = msg.role === 'assistant' ? parseJSON(msg.content) : null;
              
              return (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[90%] sm:max-w-[80%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-2`}>
                    
                    {msg.role === 'user' ? (
                      <div className="msg-bubble-user p-5 flex flex-col">
                        <div className="flex gap-4 items-center">
                          {msg.image && (
                            <img src={msg.image.data} className="h-16 w-16 object-cover rounded-xl border border-white/10" alt="uploaded prep" />
                          )}
                          <p className="text-[16px] leading-relaxed font-medium max-w-full overflow-x-hidden text-wrap break-words">{msg.content}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full flex flex-col gap-2">
                        {jsonObj ? (
                          jsonObj.action === 'normal_reply' ? (
                            <div className="msg-bubble-bot p-5 sm:p-7 flex flex-col items-start min-w-[300px]">
                              
                              <div className="flex items-center gap-3 mb-5 w-full border-b border-white/5 pb-3">
                                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 neon-glow">
                                   <Bot size={20} className="text-white drop-shadow" />
                                </div>
                                <div>
                                   <div className="font-black tracking-widest text-[11px] text-indigo-400 uppercase">Analysis Complete</div>
                                   <div className="text-xs font-bold text-gray-400">Keypoints Extracted</div>
                                </div>
                              </div>
                              
                              <div className="prose prose-sm sm:prose-[16px] prose-invert max-w-none leading-relaxed w-full">
                                <ReactMarkdown>{jsonObj.message || ""}</ReactMarkdown>
                              </div>

                              <button onClick={() => copyToClipboard(msg.content)} className="mt-4 flex items-center gap-2 text-[11px] font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest">
                                <Copy size={12} /> Copy Output
                              </button>
                            </div>
                          ) : (
                            <div className="bg-gradient-to-br from-[#0B1120] to-[#13112E] border border-indigo-500/30 rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/20 max-w-full">
                               <div className="bg-indigo-600/20 border-b border-indigo-500/20 px-5 py-3 flex items-center justify-between">
                                  <div className="flex items-center gap-2.5">
                                     <Terminal size={14} className="text-indigo-400" />
                                     <span className="text-xs font-black font-mono text-indigo-300 uppercase tracking-widest">
                                       Action Compiled: {jsonObj.action}
                                     </span>
                                  </div>
                                  <button className="hover:text-white text-gray-400 p-1.5 transition-colors hover:scale-110 bg-white/5 rounded-md" onClick={() => copyToClipboard(msg.content)}><Copy size={14} /></button>
                               </div>
                               <div className="p-5 overflow-x-auto min-h-[100px]">
                                 <pre className="text-sm font-mono text-blue-300 font-medium">
                                   {JSON.stringify(jsonObj, null, 2)}
                                 </pre>
                               </div>
                               <div className="bg-white/[0.03] border-t border-white/10 px-5 py-3 flex justify-between items-center text-sm">
                                 {jsonObj.action === 'send_email' || jsonObj.action === 'send_whatsapp' || jsonObj.action === 'send_telegram' ? (
                                    <div className="text-emerald-400 flex items-center gap-2 font-bold"><Bot size={16}/> API Sequence Prepared</div>
                                 ) : jsonObj.action === 'error' ? (
                                    <div className="text-red-400 flex items-center gap-2 font-bold"><AlertCircle size={16}/> Exception Terminated Process</div>
                                 ) : (
                                    <div className="text-blue-300 flex items-center gap-2 font-bold"><UserIcon size={16}/> Standard Flag</div>
                                 )}
                               </div>
                            </div>
                          )
                        ) : (
                          <div className="msg-bubble-bot p-5 sm:p-7 flex flex-col items-start min-w-[300px]">
                              {msg.content === "New chat started 🚀" ? (
                                <div className="flex items-center gap-3 w-full border-b border-white/5 pb-3 mb-5">
                                  <div className="p-2 rounded-xl bg-gradient-to-br from-teal-400 to-blue-500">
                                     <Rocket size={20} className="text-white drop-shadow" />
                                  </div>
                                  <div className="font-black tracking-widest text-[11px] text-teal-400 uppercase">System Initialized</div>
                                </div>
                              ) : (
                                <div className="flex items-center gap-3 w-full border-b border-rose-500/20 pb-3 mb-5">
                                  <div className="p-2 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500">
                                     <AlertCircle size={20} className="text-white drop-shadow" />
                                  </div>
                                  <div>
                                     <div className="font-black tracking-widest text-[11px] text-rose-400 uppercase">Non-Standard Output</div>
                                     <div className="text-xs font-bold text-gray-400">Rendering Raw Text</div>
                                  </div>
                                </div>
                              )}
                              <div className="prose prose-sm sm:prose-[16px] prose-invert max-w-none leading-relaxed w-full">
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                              </div>
                          </div>
                        )}
                        
                        {msg.trace && msg.trace.length > 0 && (
                          <div className="w-full mt-1">
                            <button 
                              onClick={() => setActiveTraceIndex(activeTraceIndex === i ? null : i)}
                              className="text-[11px] font-black text-gray-500 hover:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 transition-colors pl-2"
                            >
                              <BrainCircuit size={12} />
                              {activeTraceIndex === i ? 'Hide Execution Logic' : 'Audit Trace Metrics'}
                            </button>
                            <AnimatePresence>
                              {activeTraceIndex === i && (
                                <motion.div 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="mt-3 p-4 bg-black/60 rounded-[16px] border border-white/10 shadow-inner"
                                >
                                  {msg.trace.map((t, idx) => (
                                    <div key={idx} className="font-mono text-[13px] text-indigo-400/80 my-1.5 flex gap-3">
                                      <span className="opacity-50 select-none">[v1.0.4]</span> <span>{t}</span>
                                    </div>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                </motion.div>
              );
            })
          )}
          
          {loading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start w-full">
              <div className="bg-[#1E293B] border border-indigo-500/30 rounded-[24px] rounded-tl-md px-6 py-4 flex flex-col gap-3 shadow-2xl min-w-[320px]">
                
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-indigo-500/20">
                         <Rocket size={16} className="text-indigo-400 animate-pulse" />
                      </div>
                      <span className="text-[13px] font-black text-indigo-300 tracking-[0.15em] uppercase animate-pulse shrink-0">
                        {loadingMessages[loadingStep]}
                      </span>
                   </div>
                   <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{animationDelay: "0ms"}}></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{animationDelay: "150ms"}}></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce" style={{animationDelay: "300ms"}}></div>
                   </div>
                </div>

                <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mt-1 relative">
                   <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-500 w-1/2 animate-[progress_1.5s_ease-in-out_infinite]" style={{ transformOrigin: '0% 50%' }} />
                </div>
                
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Center Input Form Area */}
      <div className="w-full px-4 sm:px-6 pb-6 pt-4 flex flex-col items-center input-premium-container z-20 shrink-0">
        
        <div className="w-full max-w-4xl">
           <form onSubmit={handleSend} className="relative group">
              
              <div className="relative flex flex-col input-premium p-2">
                
                {/* Image Indicator Overlay */}
                {selectedImage && (
                  <div className="px-4 pt-4 pb-2 border-b border-white/5 mb-2">
                    <div className="relative inline-block group">
                      <img src={selectedImage.data} alt="Upload preview" className="h-[80px] w-[80px] object-cover rounded-2xl border-[3px] border-indigo-500/50 shadow-lg" />
                      <button type="button" onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-red-600 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-white shadow-xl hover:scale-110"><X size={14} strokeWidth={3} /></button>
                    </div>
                  </div>
                )}

                <div className="flex items-center w-full gap-2 p-1.5">
                  
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3.5 sm:p-4 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    title="Attach Target Document/Image"
                  >
                    <Paperclip size={22} />
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={handleMic}
                    className={`p-3.5 sm:p-4 rounded-xl transition-all ${isRecording ? 'text-red-400 bg-red-500/20 animate-pulse ring-2 ring-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'hover:bg-white/10 text-gray-400 hover:text-white'}`}
                    title="Voice Dictation"
                  >
                    <Mic size={22} />
                  </button>

                  <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Write your prompt here..."
                    className="flex-1 bg-transparent border-none focus:ring-0 px-2 sm:px-4 py-4 text-white placeholder-gray-500/80 font-semibold text-[15px] sm:text-[17px] outline-none"
                  />
                  
                  <button 
                    type="submit" 
                    disabled={(!input.trim() && !selectedImage) || loading}
                    className="ml-2 px-5 sm:px-8 py-4 sm:py-5 rounded-[20px] btn-premium uppercase text-[11px] sm:text-[13px] flex items-center justify-center gap-2 group/btn disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                  >
                    <Rocket size={18} className={!loading ? "group-hover/btn:animate-[bounce_2s_infinite]" : ""} /> 
                    <span className="hidden sm:inline">SPECIAL AGENT</span>
                    <span className="sm:hidden">START</span>
                  </button>

                </div>
              </div>
           </form>
           
           <div className="text-center mt-4 text-[11px] text-gray-500 font-bold uppercase tracking-widest hidden sm:block">
              Task Engine Protected • Ver 1.4
           </div>
        </div>
      </div>
      
      {/* Required for the progress animation */}
      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%) }
          100% { transform: translateX(200%) }
        }
      `}</style>
    </div>
  );
}
