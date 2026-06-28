import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  Terminal,
  Sliders,
  Check,
  RefreshCw,
  Trash2,
  Lock,
  Cpu,
  Radio,
  Search
} from 'lucide-react';
import { LogEntry } from '../types';

interface WorkspaceAdminProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceAdmin({ theme }: WorkspaceAdminProps) {
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 'l1', timestamp: '2026-06-27 18:45:12', level: 'info', category: 'api', message: 'Vite static content bundle successfully served to local container proxy.' },
    { id: 'l2', timestamp: '2026-06-27 18:48:00', level: 'info', category: 'auth', message: 'User chaudhary.prabhat1983@gmail.com successfully authorized via Workspace Ingress.' },
    { id: 'l3', timestamp: '2026-06-27 18:50:35', level: 'warn', category: 'system', message: 'Spanner replica lagging by 14ms. Automatically rerouting read requests to backup partitions.' },
    { id: 'l4', timestamp: '2026-06-27 18:52:10', level: 'error', category: 'billing', message: 'Payment gateway rejected subscription update due to invalid CVV code.' }
  ]);

  const [rateLimit, setRateLimit] = useState(120);
  const [safetyShield, setSafetyShield] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [filterLevel, setFilterLevel] = useState<string>('all');

  const handleClearCache = () => {
    setIsClearing(true);
    setTimeout(() => {
      setIsClearing(false);
      alert('Orby OS Cloud CDN cache cleared. All edge clusters successfully purged.');
    }, 1500);
  };

  const filteredLogs = logs.filter(log => filterLevel === 'all' || log.level === filterLevel);

  return (
    <div id="workspace-admin-container" className="flex-1 overflow-y-auto p-6 space-y-6 bg-transparent">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-base font-bold text-white font-display">Administrative Console</h2>
          <p className="text-xs text-gray-500 mt-1">Configure rate limit parameters, view secure telemetry audit logs, and toggle safety protocols.</p>
        </div>

        {/* Configurations & Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Box 1: Safety Shield */}
          <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="text-blue-400" size={16} />
              <span className="text-xs font-semibold text-white">Security & API Moderation Shield</span>
            </div>
            <p className="text-xs text-gray-500">
              When active, all input prompts and generated visual assets are processed server-side against Orbit Safety Filter models.
            </p>

            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <span className="text-xs text-gray-300">Safety shield status:</span>
              <button
                onClick={() => setSafetyShield(!safetyShield)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${safetyShield ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-red-500/15 text-red-400 border border-red-500/20'}`}
              >
                {safetyShield ? 'Shield Armed' : 'Shield Bypass Mode'}
              </button>
            </div>
          </div>

          {/* Box 2: Rate Limit */}
          <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="text-blue-400" size={16} />
              <span className="text-xs font-semibold text-white">Rate-Limiting Parameters</span>
            </div>
            <p className="text-xs text-gray-500">
              Set maximum permitted API calls per minute per unique client IP address. Prevents billing abuse.
            </p>

            <div className="space-y-2 border-t border-white/5 pt-4">
              <div className="flex justify-between text-xs text-gray-300 font-mono">
                <span>Threshold:</span>
                <span className="text-blue-400 font-bold">{rateLimit} req/min</span>
              </div>
              <input
                type="range"
                min="60"
                max="240"
                step="10"
                value={rateLimit}
                onChange={(e) => setRateLimit(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Audit logs & server logs table */}
        <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Terminal className="text-blue-400" size={16} />
              <span className="text-xs font-semibold text-white">System Logs & Telemetry Events</span>
            </div>

            {/* Severity filtering */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-gray-500">Severity:</span>
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="bg-slate-950 text-blue-300 border border-white/10 rounded-lg p-1 text-[10px] font-mono focus:outline-none"
              >
                <option value="all">ALL Levels</option>
                <option value="info">INFO</option>
                <option value="warn">WARN</option>
                <option value="error">ERROR</option>
              </select>
            </div>
          </div>

          {/* Logs Output list */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5 text-[10px] font-mono text-left">
              <thead>
                <tr className="text-gray-500 uppercase">
                  <th className="pb-2">Timestamp</th>
                  <th className="pb-2">Severity</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2">Telemetry Log Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 text-gray-500 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-md font-bold ${log.level === 'error' ? 'bg-red-500/10 text-red-400' : log.level === 'warn' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {log.level.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-400">{log.category}</td>
                    <td className="py-2.5 text-gray-200">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Purge / Clear Actions section */}
        <div className="p-5 bg-red-950/10 border border-red-920 border-red-500/10 rounded-3xl flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-red-400">Purge Edge CDN and Temp Buffers</span>
            <p className="text-[10px] text-gray-500">Forces all proxy servers to fetch freshly bundled Vite files.</p>
          </div>

          <button
            onClick={handleClearCache}
            disabled={isClearing}
            className="py-2 px-4 bg-red-600 hover:bg-red-500 disabled:bg-gray-800 text-white rounded-xl text-xs font-semibold transition-all"
          >
            {isClearing ? 'Clearing CDN Cache...' : 'Flush Cache Nodes'}
          </button>
        </div>
      </div>
    </div>
  );
}
