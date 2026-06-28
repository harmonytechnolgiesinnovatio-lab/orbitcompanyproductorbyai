import React from 'react';
import { motion } from 'motion/react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Activity,
  Cpu,
  Database,
  Users,
  CreditCard,
  TrendingUp,
  Server,
  Zap
} from 'lucide-react';
import { UserItem } from '../types';

interface WorkspaceAnalyticsProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceAnalytics({ theme }: WorkspaceAnalyticsProps) {
  // Mock Recharts Telemetry Data
  const loadData = [
    { name: 'Mon', chat: 4200, apps: 2400, images: 1400 },
    { name: 'Tue', chat: 4800, apps: 2800, images: 1800 },
    { name: 'Wed', chat: 5100, apps: 3200, images: 2200 },
    { name: 'Thu', chat: 4900, apps: 3100, images: 1900 },
    { name: 'Fri', chat: 6200, apps: 4500, images: 3100 },
    { name: 'Sat', chat: 3800, apps: 2100, images: 1200 },
    { name: 'Sun', chat: 4100, apps: 2300, images: 1500 }
  ];

  const distributionData = [
    { name: 'Chat AI Compute', value: 55, color: '#3b82f6' },
    { name: 'App Sandboxing', value: 30, color: '#8b5cf6' },
    { name: 'Visual Latency', value: 15, color: '#ec4899' }
  ];

  const teamRoster: UserItem[] = [
    { id: 'u1', name: 'Prabhat Chaudhary', email: 'chaudhary.prabhat1983@gmail.com', role: 'Admin', status: 'Active', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    { id: 'u2', name: 'Sarah Jenkins', email: 'sarah.j@orbit.ai', role: 'Member', status: 'Active', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    { id: 'u3', name: 'Marcus Vance', email: 'vance.m@orbit.ai', role: 'Viewer', status: 'Pending', avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' }
  ];

  return (
    <div id="workspace-analytics-container" className="flex-1 overflow-y-auto p-6 space-y-6 bg-transparent">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="text-base font-bold text-white font-display">Workspace Analytics & Telemetry</h2>
          <p className="text-xs text-gray-500 mt-1">Real-time resource allocation, seat authorization logs, and processing compute units.</p>
        </div>

        {/* Dynamic Telemetry Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Total Compute Load</span>
              <div className="text-lg font-bold text-white">12,480 s</div>
            </div>
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl">
              <Cpu size={16} />
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Storage Consumption</span>
              <div className="text-lg font-bold text-white">2.4 / 100 GB</div>
            </div>
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
              <Database size={16} />
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Active Workspace Seats</span>
              <div className="text-lg font-bold text-white">3 / 10 Seats</div>
            </div>
            <div className="p-2.5 bg-pink-500/10 text-pink-400 rounded-xl">
              <Users size={16} />
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Subscription Cost</span>
              <div className="text-lg font-bold text-white">$49.00 / mo</div>
            </div>
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <CreditCard size={16} />
            </div>
          </div>
        </div>

        {/* Charts Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Chart 1: Resource Load */}
          <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl md:col-span-2 flex flex-col justify-between h-80">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-semibold text-white">Compute Token Consumption (Weekly)</span>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <TrendingUp size={11} /> +12.4% vs last week
              </span>
            </div>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={loadData}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '10px' }} />
                  <Line type="monotone" dataKey="chat" stroke="#3b82f6" strokeWidth={2} dot={false} name="AI Chat" />
                  <Line type="monotone" dataKey="apps" stroke="#8b5cf6" strokeWidth={2} dot={false} name="App Sandbox" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Resource Allocation Ratio */}
          <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl flex flex-col justify-between h-80">
            <span className="text-xs font-semibold text-white mb-4">Core Modality Distribution</span>
            <div className="flex-1 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 mt-2 text-[10px]">
              {distributionData.map((d, i) => (
                <div key={i} className="flex justify-between items-center text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-bold text-white">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Member Seats configurations */}
        <div className="p-5 bg-slate-900/40 border border-white/5 rounded-3xl">
          <span className="text-xs font-semibold text-white block mb-4">Workspace Seat Roster</span>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5 text-xs text-left">
              <thead>
                <tr className="text-gray-400 font-mono text-[10px] uppercase">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email Address</th>
                  <th className="pb-3">Workspace Role</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {teamRoster.map(member => (
                  <tr key={member.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 flex items-center gap-3">
                      <img src={member.avatar} alt={member.name} className="h-7 w-7 rounded-xl object-cover border border-white/10" />
                      <span className="font-semibold text-white">{member.name}</span>
                    </td>
                    <td className="py-3.5 text-gray-400 font-mono">{member.email}</td>
                    <td className="py-3.5">{member.role}</td>
                    <td className="py-3.5 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider ${member.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                        {member.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
