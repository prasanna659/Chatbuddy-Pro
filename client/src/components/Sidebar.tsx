import { useAuth } from '../store/AuthContext';
import { LogOut, Plus, MessageSquare, Trash2, User, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Sidebar({ theme, onNewChat, onLoadConversation, conversations, currentId, onProfileClick }: any) {
  const { user, logout } = useAuth();
  
  const handleClear = () => {
    if (confirm("Are you sure you want to completely clear local chat history?")) {
      localStorage.removeItem("conversations");
      onNewChat();
    }
  };

  const ids = Object.keys(conversations || {});

  return (
    <div className={`w-64 h-full flex flex-col transition-colors border-r ${theme === 'dark' ? 'bg-gray-950 border-gray-800 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}`}>
      
      {/* New Chat Button */}
      <div className="p-4">
        <button 
          onClick={onNewChat}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800 text-white shadow-sm' : 'border-gray-300 hover:bg-gray-50 shadow-sm text-gray-900 font-medium'}`}
        >
          <div className="bg-gradient-to-tr from-primary-600 to-purple-600 text-white rounded-full p-1">
             <Plus size={18} />
          </div>
          New Chat
        </button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
        <p className={`text-xs font-semibold px-2 mb-3 uppercase tracking-wider ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>Recent Chats</p>
        
        {ids.length === 0 ? (
          <div className="px-2 text-sm text-gray-500 italic">No history yet.</div>
        ) : (
          ids.sort().reverse().map(id => {
            const msgs = conversations[id];
            const title = msgs?.[1]?.content?.substring(0, 20) || 'New Conversation';
            return (
              <div 
                key={id}
                onClick={() => onLoadConversation(id)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${currentId === id ? (theme === 'dark' ? 'bg-gray-800 text-white font-medium' : 'bg-gray-200 text-black font-medium') : (theme === 'dark' ? 'hover:bg-gray-900 bg-gray-900/50' : 'hover:bg-gray-100 bg-gray-50')}`}
              >
                <MessageSquare size={16} className={currentId === id ? 'text-primary-500' : 'text-gray-400'} />
                <span className="text-sm truncate">{title}</span>
              </div>
            );
          })
        )}
      </div>

      {/* User Area */}
      <div className={`mt-auto p-4 border-t ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-inner">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate">{user?.name}</h4>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        
        <div className="space-y-1">
          <button 
            id="profileBtn"
            onClick={onProfileClick}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-gray-900 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <User size={16} /> User Profile
          </button>
          
          <Link 
            to="/about"
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-gray-900 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <Info size={16} /> About Chatbuddy
          </Link>
          
          <button 
            onClick={handleClear}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-gray-900 text-red-400' : 'hover:bg-red-50 text-red-500'}`}
          >
            <Trash2 size={16} /> Clear History
          </button>
          
          <button 
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-gray-900 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>

    </div>
  );
}
