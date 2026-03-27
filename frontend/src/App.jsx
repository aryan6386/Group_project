import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Activity, Upload, Shield, History, PieChart, AlertCircle } from 'lucide-react';
import axios from 'axios';
import ScanUpload from './components/ScanUpload';
import ResultDisplay from './components/ResultDisplay';
import ScanHistory from './components/ScanHistory';
import Analytics from './components/Analytics';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [currentResult, setCurrentResult] = useState(null);
  const [stats, setStats] = useState({ todayScans: '--', highRisk: '--', totalScans: '--' });

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/scans/stats');
      setStats(res.data);
    } catch (e) {
      console.error('Could not fetch stats', e.message);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleResult = (res) => {
    setCurrentResult(res);
    fetchStats(); // Refresh stats after each new scan
  };

  return (
    <div className="h-screen bg-premium-dark text-slate-100 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass border-r border-slate-700/50 flex flex-col p-6 z-10">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2 bg-premium-blue/20 rounded-lg">
            <Activity className="text-premium-blue" size={24} />
          </div>
          <h1 className="font-bold text-xl tracking-tight">LungAI Pro</h1>
        </div>

        <nav className="space-y-4 flex-1">
          <button 
            onClick={() => setActiveTab('upload')}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${activeTab === 'upload' ? 'bg-premium-blue text-slate-900 font-semibold' : 'hover:bg-slate-800'}`}
          >
            <Upload size={20} /> New Scan
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-premium-blue text-slate-900 font-semibold' : 'hover:bg-slate-800'}`}
          >
            <History size={20} /> Scan History
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${activeTab === 'analytics' ? 'bg-premium-blue text-slate-900 font-semibold' : 'hover:bg-slate-800'}`}
          >
            <PieChart size={20} /> Analytics
          </button>
        </nav>

        <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
            <Shield size={12} className="text-premium-blue" /> Secure
          </div>
          <p className="text-[10px] text-slate-500">HIPAA Compliant AI Diagnostic Tool v1.0.4</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative p-8 custom-scrollbar scroll-smooth">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="sticky top-0 z-20 pb-4 mb-12 bg-premium-dark/60 backdrop-blur-xl border-b border-white/5 pt-4">
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-bold mb-2">Welcome, Dr. Avinash</h2>
                <p className="text-slate-400">Evaluate patient scans with precision using our state-of-the-art AI model.</p>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">System Status</p>
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> AI Engine Online
                  </div>
                </div>
              </div>
            </header>
          </div>

          <div className="grid grid-cols-4 gap-6 mb-12">
            {[
              { label: "Today's Scans", value: stats.todayScans ?? '--', icon: Activity },
              { label: "High Risk", value: stats.highRisk ?? '--', icon: AlertCircle, color: "text-red-400" },
              { label: "Total Scans", value: stats.totalScans ?? '--', icon: Shield },
              { label: "Model Version", value: "D-121 v2", icon: Layout }
            ].map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-4 border border-slate-700/30">
                <div className="flex items-center gap-3 mb-2">
                  <stat.icon size={14} className={stat.color || "text-premium-blue"} />
                  <span className="text-[10px] text-slate-500 uppercase font-bold">{stat.label}</span>
                </div>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'upload' && (
              <motion.div 
                key="upload"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10"
              >
                <div className="lg:col-span-5 space-y-8">
                  <ScanUpload onResult={handleResult} result={currentResult} />
                </div>
                <div className="lg:col-span-7">
                  <ResultDisplay result={currentResult} />
                </div>
              </motion.div>
            )}
            
            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <ScanHistory />
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Analytics />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;
