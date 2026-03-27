import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { History, Calendar, User, FileText, CheckCircle, AlertCircle, Loader2, X, Activity, Info, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ReportModal = ({ scan, onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  if (!scan) return null;
  const isCancer = scan.prediction === 'Cancer Detected';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-4xl glass rounded-[32px] overflow-hidden border border-slate-700/50 shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${isCancer ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Diagnostic Report</h2>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Case ID: {scan._id.slice(-8).toUpperCase()}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {/* Left: Scan Image */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} className="text-premium-blue" /> Actual Scan Image
            </h3>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-black border border-slate-700 p-2 group">
              <img 
                src={`http://localhost:5000/${scan.imageUrl}`} 
                alt="Lung Scan" 
                className="w-full h-full object-contain rounded-xl"
              />
              <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-white/80 border border-white/10">
                LUNG_VIEW_PA
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-1 bg-slate-900/50 p-4 rounded-xl border border-slate-800/50">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Patient Name</p>
                <p className="text-sm font-bold text-slate-200">{scan.patientName}</p>
              </div>
              <div className="flex-1 bg-slate-900/50 p-4 rounded-xl border border-slate-800/50">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Upload Date</p>
                <p className="text-sm font-bold text-slate-200">{new Date(scan.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Right: Diagnosis Details */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Info size={14} className="text-premium-blue" /> AI Analysis Breakdown
            </h3>

            {/* Result Card */}
            <div className={`p-6 rounded-2xl border ${isCancer ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-xl ${isCancer ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {isCancer ? <AlertCircle size={28} /> : <CheckCircle size={28} />}
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Inference Result</p>
                  <h4 className={`text-2xl font-bold ${isCancer ? 'text-red-400' : 'text-emerald-400'}`}>{scan.prediction}</h4>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-500">
                  <span>Confidence Level</span>
                  <span className="text-premium-blue">{scan.confidence}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${scan.confidence}%` }}
                    className={`h-full ${isCancer ? 'bg-red-400' : 'bg-emerald-400'}`}
                  />
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-6">
              <h5 className="text-[10px] text-slate-500 uppercase font-bold mb-3 flex items-center gap-2">
                <CheckCircle size={12} className="text-premium-blue" /> AI Recommendation
              </h5>
              <p className="text-sm text-slate-300 leading-relaxed italic">
                {isCancer 
                  ? "Anomalies detected in the pulmonary field suggest high risk of malignancy. Recommend immediate consultation with an oncologist and further clinical investigation (CT/PET-CT)."
                  : "No significant diagnostic anomalies found in this scan. The pulmonary structure appears consistent with clinical norms. Routine checkup recommended."}
              </p>
            </div>

            {/* Technical Meta */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/20 p-4 rounded-xl border border-slate-800/30">
                <p className="text-[9px] text-slate-500 uppercase mb-1">Analysis Model</p>
                <p className="text-xs font-bold text-premium-blue">DoG-v2-Stable</p>
              </div>
              <div className="bg-slate-800/20 p-4 rounded-xl border border-slate-800/30">
                <p className="text-[9px] text-slate-500 uppercase mb-1">Scan Quality</p>
                <p className="text-xs font-bold text-emerald-400 tracking-tighter">Verified High</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-900/50 border-t border-white/5 flex justify-end gap-3">
          <button 
            onClick={() => window.print()}
            className="px-6 py-2.5 rounded-xl border border-slate-700 text-xs font-bold text-slate-300 hover:bg-white/5 transition-all flex items-center gap-2"
          >
            <Download size={14} /> Print PDF
          </button>
          <button 
            onClick={onClose}
            className="px-8 py-2.5 bg-premium-blue hover:bg-premium-blue-hover text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-premium-blue/20"
          >
            Close Report
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const ScanHistory = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedScan, setSelectedScan] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openReport = (scan) => {
    setSelectedScan(scan);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/scans/list');
        setScans(response.data);
      } catch (err) {
        setError("Failed to load scan history.");
      } finally {
        setLoading(false);
      }
    };
    fetchScans();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="text-premium-blue animate-spin mb-4" size={48} />
        <p className="text-slate-400 animate-pulse uppercase tracking-widest text-xs font-bold">Retrieving Database Records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-red-400 bg-red-400/5 rounded-3xl border border-red-400/20 p-8">
        <AlertCircle size={48} className="mb-4" />
        <p className="font-semibold">{error}</p>
      </div>
    );
  }

  if (scans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] glass rounded-3xl p-12 text-center">
        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
          <History className="text-slate-600" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-slate-400 mb-2">No Scans Found</h4>
        <p className="text-slate-600 text-sm max-w-xs">You haven't uploaded any scans yet. New scans will appear here automatically.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-bold flex items-center gap-3">
          <History className="text-premium-blue" size={24} /> Diagnostic History
        </h3>
        <div className="px-4 py-1.5 glass rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Total Records: {scans.length}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scans.map((scan, idx) => (
          <motion.div 
            key={scan._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass rounded-2xl p-6 border border-slate-700/30 hover:border-premium-blue/30 transition-all group"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${scan.prediction === 'Cancer Detected' ? 'bg-red-400/10 text-red-400' : 'bg-emerald-400/10 text-emerald-400'}`}>
                  {scan.prediction === 'Cancer Detected' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-200">{scan.patientName}</h4>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter flex items-center gap-1">
                    <Calendar size={10} /> {new Date(scan.createdAt).toLocaleDateString()} at {new Date(scan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <div className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${scan.prediction === 'Cancer Detected' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                {scan.status}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                <p className="text-[8px] text-slate-500 uppercase font-bold mb-1">Scan Type</p>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <FileText size={12} className="text-premium-blue" /> {scan.scanType}
                </div>
              </div>
              <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                <p className="text-[8px] text-slate-500 uppercase font-bold mb-1">Confidence</p>
                <div className="flex items-center gap-2 text-xs font-bold text-premium-blue">
                  {scan.confidence}%
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
              <span className={`text-[11px] font-bold ${scan.prediction === 'Cancer Detected' ? 'text-red-400' : 'text-emerald-400'}`}>
                {scan.prediction}
              </span>
              <button 
                onClick={() => openReport(scan)}
                className="text-[10px] text-slate-500 hover:text-premium-blue font-bold uppercase tracking-widest transition-colors"
              >
                View Report
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <ReportModal 
            scan={selectedScan} 
            onClose={() => setIsModalOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ScanHistory;
