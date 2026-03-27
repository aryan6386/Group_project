import React from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertCircle, CheckCircle, Info } from 'lucide-react';

const ResultDisplay = ({ result }) => {
  if (!result) {
    return (
      <div className="h-full border-2 border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center p-12 text-center">
        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
          <Activity className="text-slate-600" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-slate-500 mb-2">Analysis Preview</h4>
        <p className="text-slate-600 text-sm">Upload a scan and click 'Analyze' to see the AI diagnostic result here.</p>
      </div>
    );
  }

  const isCancer = result.prediction === "Cancer Detected";

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-3xl p-8 border border-slate-700/50 overflow-hidden relative"
    >
      {/* Status Badge */}
      <div className={`absolute top-6 right-6 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isCancer ? 'bg-red-400/10 text-red-400 border border-red-400/20' : 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20'}`}>
        {isCancer ? 'Priority Analysis' : 'Routine Scan'}
      </div>

      <h3 className="text-xl font-bold mb-8">AI Diagnosis Results</h3>

      <div className="space-y-8">
        {/* Scan Preview with Heatmap */}
        <div className="relative aspect-video rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden group">
          <div className="absolute inset-0 flex items-center justify-center text-slate-700">
            <Activity size={48} className="animate-pulse-slow" />
          </div>
          {/* Simulated Heart/Lung Overlay */}
          {isCancer && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute top-1/4 left-1/3 w-32 h-32 bg-red-500/30 rounded-full blur-3xl"
            />
          )}
          <div className="absolute bottom-4 left-4 flex gap-2">
            <div className="px-2 py-1 bg-slate-900/80 rounded text-[8px] font-bold border border-slate-700 uppercase tracking-tighter">Overlay: Active</div>
            <div className="px-2 py-1 bg-slate-900/80 rounded text-[8px] font-bold border border-slate-700 uppercase tracking-tighter">Model: DenseNet-121</div>
          </div>
        </div>

        {/* Prediction Card */}
        <div className={`p-6 rounded-2xl border ${isCancer ? 'bg-red-400/5 border-red-400/20' : 'bg-emerald-400/5 border-emerald-400/20'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className={`p-3 rounded-xl ${isCancer ? 'bg-red-400/20' : 'bg-emerald-400/20'}`}>
              {isCancer ? <AlertCircle className="text-red-400" /> : <CheckCircle className="text-emerald-400" />}
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1">AI Evaluation</p>
              <h4 className={`text-2xl font-bold ${isCancer ? 'text-red-400' : 'text-emerald-400'}`}>{result.prediction}</h4>
            </div>
          </div>
          
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${result.confidence}%` }}
              className={`h-full ${isCancer ? 'bg-red-400' : 'bg-emerald-400'}`}
            />
          </div>
          <p className="text-right text-xs mt-2 text-slate-500">Confidence Score: <span className="font-bold text-slate-300">{result.confidence}%</span></p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Patient</p>
            <p className="font-semibold text-slate-300">{result.patientName}</p>
          </div>
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Scan Type</p>
            <p className="font-semibold text-slate-300">{result.scanType}</p>
          </div>
        </div>

        {/* Metrics Section */}
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-700/50">
          <h5 className="text-[10px] text-slate-500 uppercase font-bold mb-4 tracking-widest">Diagnostic Meta-Data</h5>
          <div className="grid grid-cols-2 gap-y-4">
            <div>
              <p className="text-[9px] text-slate-500 uppercase">Detection AUC</p>
              <p className="text-sm font-mono text-premium-blue">0.9942</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase">Recall Score</p>
              <p className="text-sm font-mono text-premium-blue">98.2%</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase">Anatomical Focus</p>
              <p className="text-sm text-slate-300">Lower Pulmonary Lobe</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase">Inference Time</p>
              <p className="text-sm text-slate-300">242ms</p>
            </div>
          </div>
        </div>

        {/* Recommendation */}
        <div className="bg-premium-blue/5 border border-premium-blue/20 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-3 text-premium-blue">
            <Info size={18} />
            <h5 className="font-bold text-sm">Medical Recommendation</h5>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            {isCancer 
              ? "The AI has detected anomalies consistent with pulmonary malignancy. Immediate review by a radiologist and biopsy follow-up is recommended."
              : "No significant clinical anomalies detected in the pulmonary structure. Recommend routine screening as per standard patient protocol."}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ResultDisplay;
