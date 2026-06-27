import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Download, Binary, BarChart3 } from 'lucide-react';
import Detector from './components/Detector';
import Stats from './components/Stats';
import Education from './components/Education';

export default function App() {
  const [activeTab, setActiveTab] = useState<'detector' | 'stats' | 'education'>('detector');

  const containerVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-[#E1E2E4] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Shield size={22} fill="currentColor" />
            </div>
            <div>
              <h1 className="font-black text-xl leading-none tracking-tight">JobGuard AI</h1>
              <p className="text-[10px] text-[#5E6267] font-mono uppercase tracking-[0.2em] font-bold mt-1">Linguistic Fraud Detection</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-2 p-1 bg-[#F1F3F5] rounded-xl border border-[#E1E2E4]">
            <button 
              onClick={() => setActiveTab('detector')}
              className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'detector' ? 'bg-white text-blue-600 shadow-sm' : 'text-[#5E6267] hover:text-[#1A1C1E]'}`}
            >
              Scanner
            </button>
            <button 
              onClick={() => setActiveTab('stats')}
              className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'stats' ? 'bg-white text-blue-600 shadow-sm' : 'text-[#5E6267] hover:text-[#1A1C1E]'}`}
            >
              Performance
            </button>
            <button 
              onClick={() => setActiveTab('education')}
              className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'education' ? 'bg-white text-blue-600 shadow-sm' : 'text-[#5E6267] hover:text-[#1A1C1E]'}`}
            >
              Learn
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <a 
              href="#readme" 
              className="hidden sm:flex items-center gap-2 px-4 py-2 border border-[#1A1C1E] rounded-lg text-[10px] font-black uppercase tracking-widest text-[#1A1C1E] hover:bg-[#1A1C1E] hover:text-white transition-all transform active:scale-95"
            >
              <Download size={14} /> Project Source
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'detector' && (
            <motion.div 
              key="detector"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <Detector />
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div 
              key="stats"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <Stats />
            </motion.div>
          )}

          {activeTab === 'education' && (
            <motion.div 
              key="education"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <Education />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 py-12 border-t border-[#E1E2E4] bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-left">
              <h2 className="font-bold flex items-center gap-2 mb-2">
                <Shield size={18} className="text-blue-600" />
                JobGuard AI
              </h2>
              <p className="text-xs text-[#5E6267] max-w-sm leading-relaxed">
                A complete end-to-end Machine Learning project designed to detect fraudulent job postings 
                using Natural Language Processing and Ensemble Learning.
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#8E9196]">Technology</p>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Binary size={14} className="text-blue-500" /> Python / NLTK
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <BarChart3 size={14} className="text-emerald-500" /> Scikit-Learn
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#8E9196]">Architecture</p>
                <p className="text-xs font-semibold">Random Forest</p>
                <p className="text-xs font-semibold">TF-IDF Vectorization</p>
              </div>
              <div className="hidden sm:block space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#8E9196]">Status</p>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Production Ready
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-[#F1F3F5] text-center">
            <p className="text-[10px] text-[#8E9196] font-medium tracking-wide">
              &copy; 2024 AI Fake Job Detector &bull; Final Year Engineering Project Reference
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
