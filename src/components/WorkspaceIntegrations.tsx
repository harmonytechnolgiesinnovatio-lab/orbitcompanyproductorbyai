import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Link,
  Check,
  RefreshCw,
  Search,
  Grid,
  Lock,
  ExternalLink,
  ChevronRight,
  Database,
  CloudLightning
} from 'lucide-react';
import { Integration } from '../types';

interface WorkspaceIntegrationsProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceIntegrations({ theme }: WorkspaceIntegrationsProps) {
  const [integrations, setIntegrations] = useState<Integration[]>([
    { id: 'notion', name: 'Notion Workspace', category: 'productivity', icon: '📝', connected: true, syncStatus: 'synced', lastSync: '10 mins ago', description: 'Synchronize project task boards, wiki resources, and planning documents.' },
    { id: 'github', name: 'GitHub Enterprise', category: 'coding', icon: '🐙', connected: false, description: 'Sync commit logs, issue telemetry, and deploy states directly into Orby.' },
    { id: 'figma', name: 'Figma Design', category: 'design', icon: '🎨', connected: false, description: 'Extract component variables, vector coordinates, and artboard frames.' },
    { id: 'drive', name: 'Google Drive Pro', category: 'cloud', icon: '📂', connected: true, syncStatus: 'synced', lastSync: '1 hour ago', description: 'Index documents, sheets, and presentations for semantic search grounding.' },
    { id: 'slack', name: 'Slack Team', category: 'communication', icon: '💬', connected: false, description: 'Route build notifications, alerts, and report cards to specific channels.' },
    { id: 'canva', name: 'Canva Design', category: 'design', icon: '🖼️', connected: false, description: 'Export visual mockups and generated assets directly into Canva portfolios.' }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeSetupId, setActiveSetupId] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const categories = [
    { label: 'All Connectors', id: 'all' },
    { label: 'Cloud Storage', id: 'cloud' },
    { label: 'Development', id: 'coding' },
    { label: 'Productivity', id: 'productivity' },
    { label: 'Creative Design', id: 'design' }
  ];

  const handleToggleConnection = (id: string) => {
    const target = integrations.find(i => i.id === id)!;
    if (target.connected) {
      // Disconnect
      setIntegrations(integrations.map(i => i.id === id ? { ...i, connected: false, syncStatus: undefined, lastSync: undefined } : i));
    } else {
      // Open Setup modal
      setActiveSetupId(id);
    }
  };

  const handleConfirmAuthorize = () => {
    if (!activeSetupId) return;
    setIsAuthorizing(true);

    setTimeout(() => {
      setIntegrations(integrations.map(i => i.id === activeSetupId ? {
        ...i,
        connected: true,
        syncStatus: 'synced',
        lastSync: 'Just now'
      } : i));
      setIsAuthorizing(false);
      setActiveSetupId(null);
    }, 2000);
  };

  const filtered = integrations.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || i.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || i.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const setupItem = integrations.find(i => i.id === activeSetupId);

  return (
    <div id="workspace-integrations-container" className="flex h-full w-full overflow-hidden">
      {/* Sidebar navigation */}
      <div className={`w-64 border-r flex flex-col flex-shrink-0 p-4 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        <div className="flex items-center gap-2 mb-4">
          <Link className="text-blue-500" size={16} />
          <h3 className="text-sm font-bold font-display text-white">Integration Hub</h3>
        </div>

        {/* Categories selector */}
        <div className="space-y-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-full py-2 px-3 text-xs rounded-xl font-medium text-left transition-all ${selectedCategory === cat.id ? 'bg-blue-600/10 text-blue-400' : 'text-gray-400 hover:text-white'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid view of connectors */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-white">External Ecosystem</h2>
              <p className="text-xs text-gray-500">Enable real-time vector synchronization and file pipelines between core workflows.</p>
            </div>

            {/* Search filter */}
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={13} />
              <input
                type="text"
                placeholder="Search connectors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-white placeholder-gray-500' : 'bg-gray-100 border border-gray-300'}`}
              />
            </div>
          </div>

          {/* Grid list of connectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(item => (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between h-48 ${item.connected ? 'bg-blue-600/5 border-blue-500/20' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="h-10 w-10 bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-xl shadow">
                      {item.icon}
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono tracking-wider uppercase font-semibold ${item.connected ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-gray-500/10 text-gray-400 border border-white/5'}`}>
                      {item.connected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-white mt-3">{item.name}</h3>
                  <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
                </div>

                <div className="flex justify-between items-center mt-3 border-t border-white/5 pt-3">
                  <span className="text-[9px] text-gray-500 font-mono">
                    {item.connected && item.lastSync ? `Last Sync: ${item.lastSync}` : 'Offline'}
                  </span>

                  <button
                    onClick={() => handleToggleConnection(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${item.connected ? 'bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
                  >
                    {item.connected ? 'Disconnect' : 'Connect Hub'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Authorize Modal dialog */}
      {activeSetupId && setupItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200 text-black'}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-slate-950 border border-white/10 rounded-2xl flex items-center justify-center text-xl shadow">
                {setupItem.icon}
              </div>
              <div>
                <h3 className="text-xs font-bold">Authorize {setupItem.name}</h3>
                <p className="text-[9px] text-gray-500 font-mono">Permission Request Gateway</p>
              </div>
            </div>

            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Orby Operating System requires access to read files, index directories, and synchronize workspace webhooks.
            </p>

            <div className="space-y-2 mb-5">
              <div className="flex items-center gap-2 text-[10px] text-gray-300">
                <Check size={12} className="text-blue-500" /> Read document contents
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-300">
                <Check size={12} className="text-blue-500" /> Read board schemas and tasks
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-300">
                <Check size={12} className="text-blue-500" /> Register real-time change events
              </div>
            </div>

            <div className="flex gap-2 justify-end text-xs">
              <button
                type="button"
                onClick={() => setActiveSetupId(null)}
                className="px-3 py-1.5 text-gray-400 hover:text-white"
                disabled={isAuthorizing}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAuthorize}
                disabled={isAuthorizing}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold flex items-center gap-1.5"
              >
                {isAuthorizing ? (
                  <>
                    <RefreshCw className="animate-spin" size={12} />
                    Syncing...
                  </>
                ) : (
                  'Authorize Sync'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
