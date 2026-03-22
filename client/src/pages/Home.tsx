import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import ChatGPTProWindow from '../components/ChatGPTProWindow';
import { useAuth } from '../store/AuthContext';

export default function Home() {
  const [conversations, setConversations] = useState<{ [id: string]: any[] }>({});
  const [currentConversationId, setCurrentConversationId] = useState<string>('');
  const [theme, setTheme] = useState('dark');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProMode, setIsProMode] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      setTheme('light');
    }
    
    // Load conversations from local storage
    const stored = localStorage.getItem("conversations");
    const loadedConversations = stored ? JSON.parse(stored) : {};
    setConversations(loadedConversations);
    
    // Pick the most recent conversation or create one
    const ids = Object.keys(loadedConversations);
    if (ids.length > 0) {
      const latestId = ids.sort().reverse()[0];
      setCurrentConversationId(latestId);
    } else {
      newChat(loadedConversations);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const saveMessage = (id: string, role: string, content: string, trace?: string[]) => {
    setConversations(prev => {
      const updated = { ...prev };
      if (!updated[id]) updated[id] = [];
      updated[id] = [...updated[id], { role, content, trace }];
      localStorage.setItem("conversations", JSON.stringify(updated));
      return updated;
    });
  };

  const newChat = (_existing?: any) => {
    const id = Date.now().toString();
    setCurrentConversationId(id);
    
    setConversations(prev => {
      const base = _existing || prev;
      const updated = { ...base, [id]: [{ role: 'assistant', content: "New chat started 🚀" }] };
      localStorage.setItem("conversations", JSON.stringify(updated));
      return updated;
    });
  };

  const loadConversation = (id: string) => {
    setCurrentConversationId(id);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const currentMessages = conversations[currentConversationId] || [];

  return (
    <div className="flex w-full h-screen overflow-hidden">
      {!isProMode && (
        <Sidebar 
          theme={theme} 
          onNewChat={() => newChat()} 
          onLoadConversation={loadConversation}
          conversations={conversations}
          currentId={currentConversationId}
          onProfileClick={toggleProfile}
        />
      )}
      <div className="flex-1 flex flex-col relative w-full h-full">
        {isProMode ? (
          <ChatGPTProWindow 
            messages={currentMessages} 
            currentConversationId={currentConversationId}
            saveMessage={saveMessage}
            onExitPro={() => setIsProMode(false)}
          />
        ) : (
          <ChatWindow 
            messages={currentMessages} 
            currentConversationId={currentConversationId}
            saveMessage={saveMessage}
            theme={theme}
            toggleTheme={toggleTheme}
            onEnterPro={() => setIsProMode(true)}
          />
        )}
      </div>

      {isProfileOpen && !isProMode && (
        <div id="profileModal" className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 p-4 transition-opacity">
          <div className={`w-full max-w-sm rounded-2xl p-6 shadow-2xl relative ${theme === 'dark' ? 'bg-gray-900 border border-gray-800' : 'bg-white border border-gray-200'}`}>
            <h3 className="text-xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400">User Profile</h3>
            
            <div className="bg-black/20 p-4 rounded-xl mb-6 shadow-inner border border-white/5">
              <div className="mb-2">
                 <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Name</span>
                 <p className="text-sm font-semibold">{user?.name || "ChatBuddy User"}</p>
              </div>
              <div>
                 <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</span>
                 <p className="text-sm font-semibold truncate">{user?.email || "user@chatbuddy.local"}</p>
              </div>
            </div>

            <button 
              onClick={toggleProfile}
              className="w-full bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-400 hover:to-indigo-500 text-white py-2.5 rounded-lg font-bold transition-all shadow-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
