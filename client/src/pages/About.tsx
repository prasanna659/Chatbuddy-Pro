import { motion } from 'framer-motion';
import { Bot, Users, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="min-h-screen premium-bg text-white font-sans overflow-x-hidden selection:bg-indigo-500/30 selection:text-white">
      {/* Header */}
      <header className="absolute top-0 w-full z-50 px-6 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 relative group cursor-pointer z-50">
            <Link to="/" className="flex items-center gap-2 hover:bg-white/5 px-3 py-2 rounded-xl transition-colors">
              <ArrowLeft size={20} className="text-gray-400 group-hover:text-white transition-colors" />
              <div className="font-black text-xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 group-hover:from-blue-300 group-hover:to-indigo-300 transition-all">
                CHATBUDDY
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center">
        
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center w-full max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-premium text-indigo-300 font-bold text-sm tracking-widest mb-8 border border-indigo-500/30">
            <Bot size={16} className="text-indigo-400" />
            ABOUT THE PROJECT
          </div>
          
          <h1 className="text-5xl sm:text-7xl font-black mb-8 leading-tight tracking-tighter">
            Visionary Intelligence, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 drop-shadow-lg">
              Crafted with Purpose.
            </span>
          </h1>
          
          <img 
            src="/about-hero.png" 
            alt="Futuristic AI glowing core" 
            className="w-full h-[400px] object-cover rounded-[32px] glass-premium neon-glow mb-16 border-2 border-indigo-500/20 shadow-2xl shadow-indigo-500/20"
          />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 w-full max-w-5xl">
          
          {/* About ChatBuddy */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="glass-premium p-8 sm:p-10 rounded-[32px] w-full"
          >
            <div className="bg-indigo-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <Bot size={32} className="text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold mb-6">About ChatBuddy Pro</h2>
            <div className="text-gray-300 space-y-4 leading-relaxed font-medium">
              <p>
                ChatBuddy Pro is an advanced, ultra-premium AI wrapper designed to push the boundaries of conversational interfaces. By integrating state-of-the-art models like Gemini, ChatBuddy delivers a truly immersive experience.
              </p>
              <p>
                It comes equipped with dual operational cores:
              </p>
              <ul className="list-disc list-inside space-y-2 text-indigo-200">
                <li><strong className="text-white">Special Agent Mode:</strong> A highly strict JSON-enforced backend architecture capable of deterministic tool usage.</li>
                <li><strong className="text-white">ChatBuddy Pro Mode:</strong> A highly conversational mode loaded with presets (Study, Creator, Productivity).</li>
              </ul>
              <p>
                Featuring enterprise-grade UI styling with custom glassmorphism, fluid animations, and a secure SQLite backend, ChatBuddy Pro stands at the frontier of developer-centric AI products.
              </p>
            </div>
          </motion.div>

          {/* Founder Metadata */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="glass-premium p-8 sm:p-10 rounded-[32px] w-full border border-purple-500/20"
          >
            <div className="bg-purple-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <Users size={32} className="text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold mb-8">The Team & Family</h2>
            
            <div className="space-y-6">
              <div className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold tracking-widest text-gray-500 uppercase">Founder & Developer</span>
                <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-indigo-300 mt-1">
                  Talluri Karthik
                </p>
              </div>

              <div className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold tracking-widest text-gray-500 uppercase">Father</span>
                <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 mt-1">
                  Talluri Venu
                </p>
              </div>

              <div className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold tracking-widest text-gray-500 uppercase">Mother</span>
                <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-rose-300 mt-1">
                  Talluri Dhanalakshmi
                </p>
              </div>
            </div>
          </motion.div>

        </div>
      </main>
    </div>
  );
}
