import React, { useState } from 'react';
import axios from 'axios';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ScanUpload = ({ onResult }) => {
  const [file, setFile] = useState(null);
  const [patientName, setPatientName] = useState("");
  const [scanType, setScanType] = useState("X-Ray");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type.startsWith("image/")) {
      setFile(selected);
      setError("");
    } else {
      setError("Please select a valid image file (PNG/JPG)");
    }
  };

  const handleUpload = async () => {
    if (!file || !patientName) {
      setError("Please provide patient name and a scan file.");
      return;
    }

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append('scan', file);
    formData.append('patientName', patientName);
    formData.append('scanType', scanType);

    try {
      const response = await axios.post('http://localhost:5000/api/scans/upload', formData);
      onResult(response.data);
      setFile(null);
      setPatientName("");
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Upload failed. Make sure the backend and AI service are running.";
      const errorDetail = err.response?.data?.details ? ` (${err.response.data.details})` : "";
      setError(errorMsg + errorDetail);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass rounded-3xl p-8 border border-slate-700/50">
      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Upload size={20} className="text-premium-blue" /> Upload Patient Scan
      </h3>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs text-slate-400 mb-2 uppercase tracking-widest font-semibold">Patient Name</label>
          <input 
            type="text" 
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Enter full name"
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 outline-none focus:border-premium-blue transition-all"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-2 uppercase tracking-widest font-semibold">Scan Type</label>
          <select 
            value={scanType}
            onChange={(e) => setScanType(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 outline-none focus:border-premium-blue transition-all"
          >
            <option>X-Ray</option>
            <option>CT-Scan</option>
          </select>
        </div>
      </div>

      <div 
        className={`relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center overflow-hidden transition-all ${file ? 'border-premium-blue bg-premium-blue/5' : 'border-slate-700 hover:border-slate-500'}`}
      >
        {/* Scanning Laser Animation */}
        {uploading && (
          <motion.div 
            initial={{ top: "-10%" }}
            animate={{ top: "110%" }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-premium-blue to-transparent z-10 shadow-[0_0_15px_rgba(56,189,248,0.8)]"
          />
        )}

        {file ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-premium-blue/20 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="text-premium-blue" size={32} />
            </div>
            <p className="font-semibold">{file.name}</p>
            <button onClick={() => setFile(null)} className="text-slate-500 hover:text-red-400 mt-2 flex items-center gap-1 text-sm">
              <X size={14} /> Remove
            </button>
          </div>
        ) : (
          <>
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={handleFileChange}
            />
            <Upload className="text-slate-600 mb-4" size={48} />
            <p className="text-slate-400">Click or drag & drop scan image</p>
            <p className="text-[10px] text-slate-600 mt-2 uppercase tracking-wider">Supports PNG, JPG, JPEG</p>
          </>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-400/10 p-3 rounded-xl border border-red-400/20"
          >
            <AlertCircle size={16} /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        disabled={uploading || !file || !patientName}
        onClick={handleUpload}
        className="w-full mt-8 bg-premium-blue text-slate-900 font-bold py-4 rounded-2xl hover:bg-sky-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed glow relative overflow-hidden"
      >
        <span className="relative z-10">
          {uploading ? "AI Engine: Analyzing..." : "Analyze Scan"}
        </span>
        {uploading && (
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 3 }}
            className="absolute inset-0 bg-white/20"
          />
        )}
      </button>

      {uploading && (
        <div className="mt-6 space-y-3">
          {[
            { label: "Normalizing Pixel Intensity", delay: 0 },
            { label: "Feature Extraction (DenseNet-121)", delay: 0.8 },
            { label: "Malignancy Probability Scoring", delay: 1.6 }
          ].map((stage, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: stage.delay }}
              className="flex items-center gap-3 text-[10px] text-slate-400 uppercase tracking-tighter"
            >
              <div className="w-1 h-1 bg-premium-blue rounded-full animate-pulse" />
              {stage.label}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScanUpload;
