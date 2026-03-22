import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Copy, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../api';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatGPTProWindow({ messages, currentConversationId, saveMessage, onExitPro }: any) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<string>('Production Mode');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Time tracking
  const [timeSpent, setTimeSpent] = useState(0);
  const TIME_LIMIT = 60 * 60; // 60 minutes in seconds
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const min = Math.floor(totalSeconds / 60);
    const sec = totalSeconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && !loading) return;
    
    const userText = input;
    setInput('');
    setLoading(true);
    
    saveMessage(currentConversationId, 'user', userText); 

    try {
      const { data } = await api.post('/chat', { 
        messages: [...messages, { role: 'user', content: userText }], 
        agentMode: true,
        isProMode: true,
        secretMode: activeMode
      });
      
      // Parse JSON if agent returns it, or use raw
      let replyContent = data.reply.content;
      try {
         let clean = replyContent.trim();
         if (clean.startsWith('```json')) clean = clean.replace(/^```json/, '').replace(/```$/, '').trim();
         else if (clean.startsWith('```')) clean = clean.replace(/^```/, '').replace(/```$/, '').trim();
         const parsed = JSON.parse(clean);
         replyContent = parsed.message || JSON.stringify(parsed, null, 2);
      } catch (e) {
         // Keep raw
      }
      
      saveMessage(currentConversationId, 'assistant', replyContent);
    } catch (error) {
      saveMessage(currentConversationId, 'assistant', 'Error communicating with AI endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col h-full w-full font-sans bg-[#343541] text-gray-100 relative">
      <header className="h-14 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
        <h2 className="text-lg font-semibold tracking-wide text-gray-200">
          ChatGPT Plus <span className="text-xs px-2 rounded-md bg-yellow-500/20 text-yellow-300 ml-2">PRO</span>
        </h2>
        <div className="flex items-center gap-4">
           {/* Time tracking button & Warning */}
           <div className={`text-xs px-3 py-1 rounded-md flex items-center gap-2 font-mono ${timeSpent > TIME_LIMIT ? 'bg-red-500/20 text-red-400 font-bold animate-pulse' : 'bg-white/5 text-gray-400'}`}>
              {timeSpent > TIME_LIMIT ? <AlertTriangle size={14}/> : <Clock size={14}/>}
              {formatTime(timeSpent)} / 60:00
           </div>
           
           <button onClick={onExitPro} className="text-xs bg-white/10 hover:bg-white/20 transition-colors px-3 py-1.5 rounded text-white">
             Return to Special Agent
           </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto w-full flex justify-center pb-4">
        <div className="w-full max-w-3xl flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center opacity-70 mt-32">
              <div className="p-3 bg-[#19C37D] rounded-full mb-4">
                <Bot size={40} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-2">How can I help you today?</h3>
            </div>
          ) : (
            messages.map((msg: Message, i: number) => {
               // Initial raw parse fallback for ChatGPT view
               let displayContent = msg.content;
               if (msg.role === 'assistant') {
                  try {
                     let clean = msg.content.trim();
                     if (clean.startsWith('```json')) clean = clean.replace(/^```json/, '').replace(/```$/, '').trim();
                     else if (clean.startsWith('```')) clean = clean.replace(/^```/, '').replace(/```$/, '').trim();
                     const parsed = JSON.parse(clean);
                     if (parsed.message) displayContent = parsed.message;
                     else displayContent = "```json\n" + JSON.stringify(parsed, null, 2) + "\n```";
                  } catch (e) {
                     // Keep raw display
                  }
               }
               
               return (
                 <div key={i} className={`w-full py-6 md:px-0 px-4 flex justify-center ${msg.role === 'assistant' ? 'bg-[#444654]' : ''}`}>
                   <div className="w-full max-w-3xl flex gap-4 md:gap-6 relative group">
                     <div className="shrink-0 flex items-start">
                       {msg.role === 'user' ? (
                         <div className="w-8 h-8 flex items-center justify-center rounded-sm bg-indigo-600 text-white">U</div>
                       ) : (
                         <div className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#19C37D] text-white">
                           <Bot size={20} />
                         </div>
                       )}
                     </div>
                     
                     <div className="flex-1 flex flex-col min-w-0">
                       <div className="prose prose-sm sm:prose-base prose-invert max-w-none text-gray-200 leading-normal">
                         <ReactMarkdown>{displayContent}</ReactMarkdown>
                       </div>
   
                       {msg.role === 'assistant' && (
                         <button 
                           onClick={() => copyToClipboard(displayContent)}
                           className="absolute top-0 right-0 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity rounded hover:bg-white/10 text-gray-400"
                           title="Copy"
                         >
                           <Copy size={16} />
                         </button>
                       )}
                     </div>
                   </div>
                 </div>
               );
            })
          )}
          
          {loading && (
            <div className="w-full py-6 md:px-0 px-4 flex justify-center bg-[#444654]">
              <div className="w-full max-w-3xl flex gap-4 md:gap-6">
                 <div className="shrink-0 flex items-start">
                    <div className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#19C37D] text-white">
                      <Bot size={20} className="animate-pulse" />
                    </div>
                 </div>
                 <div className="flex items-center gap-1.5 h-8">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      <div className="w-full pt-2 pb-6 px-4 shrink-0 flex flex-col items-center bg-gradient-to-t from-[#343541] via-[#343541] to-transparent">
        
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3 max-w-3xl w-full">
           {['📚 Study Mode', '🎬 Creator Mode', '💼 Productivity Mode', '🚀 Production Mode'].map(mode => (
             <button
               key={mode}
               onClick={() => setActiveMode(mode)}
               className={`text-xs px-3 py-1.5 rounded-full transition-colors border ${
                 activeMode === mode 
                   ? 'bg-[#19C37D]/20 text-[#19C37D] border-[#19C37D]/50' 
                   : 'bg-transparent text-gray-400 border-white/10 hover:bg-white/5 hover:text-gray-200'
               }`}
             >
               {mode}
             </button>
           ))}
        </div>

        <form onSubmit={handleSend} className="w-full max-w-3xl relative">
          <div className="relative flex items-end w-full rounded-xl border border-white/20 bg-[#40414F] shadow-md focus-within:ring-1 focus-within:ring-gray-300 transition-shadow">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Send a message to ChatGPT Plus..."
              className="flex-1 max-h-[200px] min-h-[52px] bg-transparent border-none focus:ring-0 resize-none py-3.5 pl-4 pr-12 outline-none text-[15px] text-white placeholder-gray-400"
              rows={1}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="absolute bottom-2 right-2 p-1.5 rounded-md transition-colors disabled:opacity-30 bg-[#19C37D] text-white hover:bg-[#1A9F68]"
            >
              <Send size={16} />
            </button>
          </div>
          <div className="text-center mt-3 text-xs text-gray-400">
             ChatGPT Pro Agent Module. Powered by Gemini.
          </div>
        </form>
      </div>

    </div>
  );
}
