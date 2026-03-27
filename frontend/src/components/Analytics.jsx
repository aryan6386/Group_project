import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, BarChart3, TrendingUp, Activity, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [scansRes, statsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/scans/list'),
          axios.get('http://localhost:5000/api/scans/stats'),
        ]);
        setScans(scansRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Failed to load analytics data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="text-premium-blue animate-spin mb-4" size={48} />
        <p className="text-slate-400 animate-pulse uppercase tracking-widest text-xs font-bold">Loading Analytics...</p>
      </div>
    );
  }

  const normalCount = scans.filter(s => s.prediction === 'Normal').length;
  const cancerCount = scans.filter(s => s.prediction === 'Cancer Detected').length;
  const failedCount = scans.filter(s => s.status === 'Failed').length;
  const completedCount = scans.filter(s => s.status === 'Completed').length;
  const totalScans = scans.length;

  const normalPct = totalScans > 0 ? Math.round((normalCount / totalScans) * 100) : 0;
  const cancerPct = totalScans > 0 ? Math.round((cancerCount / totalScans) * 100) : 0;
  const failedPct = totalScans > 0 ? Math.round((failedCount / totalScans) * 100) : 0;

  const avgConfidence = completedCount > 0
    ? (scans.filter(s => s.confidence).reduce((sum, s) => sum + s.confidence, 0) / completedCount).toFixed(1)
    : 0;

  // Group scans by date for the bar chart (last 7 entries)
  const scansByDate = {};
  scans.forEach(s => {
    const date = new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    scansByDate[date] = (scansByDate[date] || 0) + 1;
  });
  const dateLabels = Object.keys(scansByDate).slice(0, 7).reverse();
  const dateCounts = dateLabels.map(d => scansByDate[d]);
  const maxCount = Math.max(...dateCounts, 1);

  // Scan types
  const xrayCount = scans.filter(s => s.scanType === 'X-Ray').length;
  const ctCount = scans.filter(s => s.scanType === 'CT-Scan').length;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold flex items-center gap-3">
          <PieChart className="text-premium-blue" size={24} /> Analytics Dashboard
        </h3>
        <div className="px-4 py-1.5 glass rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Total Records: {totalScans}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Completed", value: completedCount, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-400/10" },
          { label: "High Risk", value: cancerCount, icon: AlertCircle, color: "text-red-400", bg: "bg-red-400/10" },
          { label: "Avg Confidence", value: `${avgConfidence}%`, icon: TrendingUp, color: "text-premium-blue", bg: "bg-premium-blue/10" },
          { label: "Failed", value: failedCount, icon: Activity, color: "text-amber-400", bg: "bg-amber-400/10" },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 border border-slate-700/30"
          >
            <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
              <card.icon size={20} className={card.color} />
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Prediction Distribution - Donut style */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-5 glass rounded-2xl p-6 border border-slate-700/30"
        >
          <h4 className="text-sm font-bold mb-6 flex items-center gap-2">
            <PieChart size={16} className="text-premium-blue" /> Prediction Distribution
          </h4>
          
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-48 h-48">
              {/* CSS Conic Gradient Donut */}
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `conic-gradient(
                    #34d399 0deg ${normalPct * 3.6}deg,
                    #f87171 ${normalPct * 3.6}deg ${(normalPct + cancerPct) * 3.6}deg,
                    #475569 ${(normalPct + cancerPct) * 3.6}deg 360deg
                  )`,
                }}
              />
              <div className="absolute inset-4 bg-slate-900 rounded-full flex flex-col items-center justify-center">
                <p className="text-2xl font-bold">{totalScans}</p>
                <p className="text-[9px] text-slate-500 uppercase font-bold">Total Scans</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs text-slate-300">Normal</span>
              </div>
              <span className="text-xs font-bold text-slate-400">{normalCount} ({normalPct}%)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <span className="text-xs text-slate-300">Cancer Detected</span>
              </div>
              <span className="text-xs font-bold text-slate-400">{cancerCount} ({cancerPct}%)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-600" />
                <span className="text-xs text-slate-300">Pending/Failed</span>
              </div>
              <span className="text-xs font-bold text-slate-400">{failedCount} ({failedPct}%)</span>
            </div>
          </div>
        </motion.div>

        {/* Scans Over Time - Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-7 glass rounded-2xl p-6 border border-slate-700/30"
        >
          <h4 className="text-sm font-bold mb-6 flex items-center gap-2">
            <BarChart3 size={16} className="text-premium-blue" /> Scans Over Time
          </h4>

          {dateLabels.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-500 text-sm italic">No data available yet</div>
          ) : (
            <div className="flex items-end gap-3 h-48">
              {dateLabels.map((label, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-bold text-premium-blue">{dateCounts[i]}</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(dateCounts[i] / maxCount) * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="w-full bg-gradient-to-t from-premium-blue/60 to-premium-blue rounded-t-lg min-h-[8px]"
                  />
                  <span className="text-[8px] text-slate-500 font-bold uppercase">{label}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Scan Type Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 border border-slate-700/30"
        >
          <h4 className="text-sm font-bold mb-6">Scan Type Breakdown</h4>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">X-Ray</span>
                <span className="text-slate-400 font-bold">{xrayCount} scans</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: totalScans > 0 ? `${(xrayCount / totalScans) * 100}%` : '0%' }}
                  transition={{ duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-sky-500 to-premium-blue rounded-full"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">CT-Scan</span>
                <span className="text-slate-400 font-bold">{ctCount} scans</span>
              </div>
              <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: totalScans > 0 ? `${(ctCount / totalScans) * 100}%` : '0%' }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-400 rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Confidence Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6 border border-slate-700/30"
        >
          <h4 className="text-sm font-bold mb-6">Recent Predictions</h4>
          <div className="space-y-3 max-h-[160px] overflow-y-auto pr-2">
            {scans.filter(s => s.status === 'Completed').slice(0, 6).map((scan, i) => (
              <div key={scan._id} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-700/30">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${scan.prediction === 'Cancer Detected' ? 'bg-red-400' : 'bg-emerald-400'}`} />
                  <div>
                    <p className="text-xs font-semibold text-slate-300">{scan.patientName}</p>
                    <p className="text-[9px] text-slate-500">{scan.scanType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-[10px] font-bold ${scan.prediction === 'Cancer Detected' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {scan.prediction}
                  </p>
                  <p className="text-[9px] text-slate-500">{scan.confidence}%</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
