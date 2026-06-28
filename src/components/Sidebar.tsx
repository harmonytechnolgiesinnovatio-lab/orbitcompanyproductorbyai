import React from 'react';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Image,
  Code,
  Wrench,
  Database,
  Link,
  Mic,
  Activity,
  Shield,
  Moon,
  Sun,
  MonitorCheck
} from 'lucide-react';
import { WorkspaceTab } from '../types';

interface SidebarProps {
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export default function Sidebar({ activeTab, setActiveTab, theme, setTheme }: SidebarProps) {
  const primaryMenu: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'chat', label: 'AI Chat OS', icon: <MessageSquare size={16} /> },
    { id: 'image', label: 'Creative Studio', icon: <Image size={16} /> },
    { id: 'app-builder', label: 'App Developer', icon: <Code size={16} /> },
    { id: 'gpt-builder', label: 'GPT Customizer', icon: <Wrench size={16} /> }
  ];

  const systemsMenu: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'knowledge', label: 'Knowledge Base', icon: <Database size={16} /> },
    { id: 'integrations', label: 'Connector Hub', icon: <Link size={16} /> },
    { id: 'voice', label: 'Vocal Synth', icon: <Mic size={16} /> }
  ];

  const controlMenu: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'analytics', label: 'Telemetry', icon: <Activity size={16} /> },
    { id: 'admin', label: 'Admin Console', icon: <Shield size={16} /> }
  ];

  const renderNavButtons = (items: typeof primaryMenu) => {
    return items.map((item) => {
      const active = activeTab === item.id;
      return (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`w-full group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold font-display transition-all ${active ? (theme === 'dark' ? 'bg-blue-600/15 border border-blue-500/20 text-blue-400' : 'bg-blue-50 border border-blue-100 text-blue-600') : 'text-gray-400 hover:text-white border border-transparent'}`}
        >
          {active && (
            <motion.div
              layoutId="active-nav-glow"
              className="absolute left-0 w-1 h-5 bg-blue-500 rounded-r-md"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          )}
          <span className={`${active ? 'text-blue-500' : 'text-gray-400 group-hover:text-blue-400'} transition-colors`}>
            {item.icon}
          </span>
          <span className="flex-1 text-left">{item.label}</span>
        </button>
      );
    });
  };

  return (
    <div className={`w-64 border-r flex flex-col justify-between p-4 flex-shrink-0 select-none ${theme === 'dark' ? 'border-white/5 bg-slate-950 text-white' : 'border-gray-200 bg-slate-50 text-black'}`}>
      
      {/* Brand logo & title */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 relative overflow-hidden">
            <span className="text-white font-display font-bold text-lg leading-none z-10">Ø</span>
            <div className="absolute inset-0 bg-white/10 rotate-12" />
          </div>
          <div>
            <h1 className="text-sm font-bold font-display text-white tracking-wide">Orby AI</h1>
            <p className="text-[10px] text-gray-500 font-mono">Core OS build 1.4</p>
          </div>
        </div>

        {/* Section 1: Intelligent interfaces */}
        <div className="space-y-1">
          <span className="px-2 text-[9px] font-mono font-bold uppercase text-gray-500 tracking-wider">Cognitive Modules</span>
          {renderNavButtons(primaryMenu)}
        </div>

        {/* Section 2: Integrations & RAG */}
        <div className="space-y-1">
          <span className="px-2 text-[9px] font-mono font-bold uppercase text-gray-500 tracking-wider">Systems Connectivity</span>
          {renderNavButtons(systemsMenu)}
        </div>

        {/* Section 3: Telemetry & Admin */}
        <div className="space-y-1">
          <span className="px-2 text-[9px] font-mono font-bold uppercase text-gray-500 tracking-wider">Resource Controls</span>
          {renderNavButtons(controlMenu)}
        </div>
      </div>

      {/* Footer controls: theme toggles and developer indicator */}
      <div className="space-y-4">
        {/* Theme and state selectors */}
        <div className="flex items-center justify-between border-t border-white/5 pt-4">
          <div className="flex items-center gap-2">
            <MonitorCheck size={13} className="text-emerald-500 animate-pulse" />
            <span className="text-[10px] text-gray-400 font-mono">Local Sync Node</span>
          </div>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-xl transition-all ${theme === 'dark' ? 'hover:bg-white/5 text-yellow-400' : 'hover:bg-gray-200 text-slate-800'}`}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>

        <div className="text-center text-[9px] text-gray-500 font-mono">
          Orbit AI Technologies © 2026
        </div>
      </div>
    </div>
  );
}
