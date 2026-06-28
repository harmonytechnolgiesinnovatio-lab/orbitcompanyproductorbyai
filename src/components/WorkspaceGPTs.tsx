import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Settings,
  Shield,
  FolderOpen,
  Search,
  Eye,
  Check,
  Send,
  Wrench,
  Globe,
  FileCode,
  Image as ImageIcon,
  BookOpen,
  Plus,
  Play,
  ArrowRight,
  RefreshCw,
  GitPullRequest
} from 'lucide-react';
import { CustomGPT } from '../types';
import VersionControlPanel from './VersionControlPanel';

interface WorkspaceGPTsProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceGPTs({ theme }: WorkspaceGPTsProps) {
  const [gpts, setGpts] = useState<CustomGPT[]>([
    {
      id: 'gpt-sysops',
      name: 'SysOps Kubernetes Architect',
      description: 'Expert DevOps agent specializing in configuring highly scalable clusters, Helm, and docker overlays.',
      instructions: 'You are a veteran Cloud Infrastructure Engineer. Your feedback is strict, secure, and focused on production uptime. Provide YAML code blocks with best practices.',
      tools: { webSearch: true, codeInterpreter: true, imageGeneration: false, knowledgeRAG: true },
      avatar: '☁️',
      isPublished: true,
      author: 'Orbit AI',
      category: 'coding'
    },
    {
      id: 'gpt-marketing',
      name: 'Viral Copywriter v2',
      description: 'Creates disruptive branding assets, high-conversion email sequences, and copy frameworks.',
      instructions: 'You are an award-winning creative copywriter. Your style is punchy, high-impact, engaging, and modern. Optimize for conversion and click-through rates.',
      tools: { webSearch: true, codeInterpreter: false, imageGeneration: true, knowledgeRAG: false },
      avatar: '🔥',
      isPublished: true,
      author: 'Marketing Team',
      category: 'writing'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'catalog' | 'configure' | 'vcs'>('catalog');
  const [activeGptId, setActiveGptId] = useState<string>('gpt-sysops');

  // New GPT Config Form State
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formInstructions, setFormInstructions] = useState('');
  const [formTools, setFormTools] = useState({
    webSearch: true,
    codeInterpreter: true,
    imageGeneration: false,
    knowledgeRAG: true
  });
  const [formAvatar, setFormAvatar] = useState('🤖');
  const [formCategory, setFormCategory] = useState<'productivity' | 'coding' | 'writing' | 'analysis' | 'design'>('productivity');

  // Playground State
  const [playgroundMessages, setPlaygroundMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'Playground loaded. Initialize query to evaluate agent personality.' }
  ]);
  const [playgroundInput, setPlaygroundInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const activeGpt = gpts.find(g => g.id === activeGptId) || gpts[0];

  const handleCreateGPT = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const newGpt: CustomGPT = {
      id: `gpt-${Date.now()}`,
      name: formName,
      description: formDesc,
      instructions: formInstructions,
      tools: formTools,
      avatar: formAvatar,
      isPublished: true,
      author: 'My Workspace',
      category: formCategory
    };

    setGpts([newGpt, ...gpts]);
    setActiveGptId(newGpt.id);
    setActiveTab('catalog');

    // Reset Form
    setFormName('');
    setFormDesc('');
    setFormInstructions('');
    setFormAvatar('🤖');
  };

  const handlePlaygroundSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playgroundInput.trim() || isReplying) return;

    const userText = playgroundInput;
    setPlaygroundInput('');
    setPlaygroundMessages(prev => [...prev, { role: 'user', content: userText }]);
    setIsReplying(true);

    setTimeout(() => {
      let reply = '';
      if (activeGpt.id === 'gpt-sysops') {
        reply = `### Cluster Configuration Node Diagnostics

Understood. Based on your Kubernetes requirement, here is a highly optimized ingress specification template applying your active tools.

\`\`\`yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orby-secure-gateway
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/backend-protocol: "HTTPS"
spec:
  ingressClassName: nginx
  rules:
  - host: api.orby.ai
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: gateway-service
            port:
              number: 443
\`\`\`

Let me know if we need to deploy specific Helm values overlays or test state replication.`;
      } else {
        reply = `## [Agent Response: ${activeGpt.name}]

I have analyzed your copywriting requirement. Here is an optimized layout framework engineered using high-impact rhetorical anchors:

- **Primary Hook**: "Stop wasting developer hours on mock infrastructures."
- **Benefit Node**: Connect Orby OS instantly to your live Spanner instances and compile production modules via natural language.
- **Urgency Signal**: Start building with Orby Pro seats free for 14 days.

Would you like me to refine this copy for an Instagram lead generation panel or a tech-blog publication?`;
      }

      setPlaygroundMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      setIsReplying(false);
    }, 1500);
  };

  return (
    <div id="workspace-gpt-builder-container" className="flex h-full w-full overflow-hidden">
      {/* Left panel: Catalog of agents */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 p-4 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Wrench className="text-blue-500" size={16} />
            <h3 className="text-sm font-bold font-display text-white">GPT Agent Registry</h3>
          </div>
          <button
            onClick={() => setActiveTab('configure')}
            className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all"
            title="Create Custom Agent"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Categories selector */}
        <div className="flex gap-1 rounded-lg bg-slate-900 border border-white/5 p-0.5 mb-4 text-[10px] font-mono">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex-1 py-1.5 rounded-md text-center transition-all ${activeTab === 'catalog' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
          >
            Playground
          </button>
          <button
            onClick={() => setActiveTab('configure')}
            className={`flex-1 py-1.5 rounded-md text-center transition-all ${activeTab === 'configure' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
          >
            Configure
          </button>
          <button
            onClick={() => setActiveTab('vcs')}
            className={`flex-1 py-1.5 rounded-md text-center transition-all flex items-center justify-center gap-1 ${activeTab === 'vcs' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
          >
            <GitPullRequest size={10} />
            <span>History</span>
          </button>
        </div>

        {/* Directory Listing */}
        <div className="flex-1 overflow-y-auto space-y-4">
          <div className="space-y-1.5">
            {gpts.map(gpt => (
              <div
                key={gpt.id}
                onClick={() => { setActiveGptId(gpt.id); setActiveTab('catalog'); }}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${activeGptId === gpt.id && activeTab === 'catalog' ? 'bg-blue-500/10 border-blue-500/20' : 'border-transparent hover:bg-white/5'}`}
              >
                <div className="flex gap-3">
                  <div className="h-9 w-9 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-lg shadow">
                    {gpt.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-gray-200 truncate">{gpt.name}</div>
                    <div className="text-[10px] text-gray-500 font-mono truncate">{gpt.category} • by {gpt.author}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel: Active configure screen or playground */}
      <div className="flex-1 flex overflow-hidden bg-transparent">
        <AnimatePresence mode="wait">
          {activeTab === 'configure' ? (
            <motion.div
              key="configure-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto"
            >
              <div className="flex items-center gap-2 mb-6">
                <Settings className="text-blue-500" size={16} />
                <h2 className="text-sm font-bold font-display text-white">Create specialized Agent personality</h2>
              </div>

              <form onSubmit={handleCreateGPT} className="space-y-5 text-xs">
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-medium font-mono uppercase tracking-wider">Agent Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="E.g., Legal Auditor v1..."
                    required
                    className={`p-2.5 rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300'}`}
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-medium font-mono uppercase tracking-wider">Short description</label>
                  <input
                    type="text"
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="E.g., Specialized auditing tool for financial ledgers and compliance..."
                    required
                    className={`p-2.5 rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300'}`}
                  />
                </div>

                {/* System Prompt / Instructions */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-400 font-medium font-mono uppercase tracking-wider">System Instructions</label>
                  <textarea
                    value={formInstructions}
                    onChange={(e) => setFormInstructions(e.target.value)}
                    placeholder="Tell the agent how to act, what boundaries to maintain, and what formatting to prefer..."
                    required
                    rows={5}
                    className={`p-2.5 rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300'}`}
                  />
                </div>

                {/* Preset Avatar & Category */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-medium font-mono uppercase tracking-wider">Avatar Icon</label>
                    <input
                      type="text"
                      value={formAvatar}
                      onChange={(e) => setFormAvatar(e.target.value)}
                      placeholder="E.g., 🩺, 🧪, 🎨"
                      className={`p-2.5 rounded-xl border focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300'}`}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 font-medium font-mono uppercase tracking-wider">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as any)}
                      className={`p-2.5 rounded-xl border focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300'}`}
                    >
                      <option value="productivity">Productivity</option>
                      <option value="coding">Software Architecture</option>
                      <option value="writing">Creative Writing</option>
                      <option value="analysis">Data Analysis</option>
                      <option value="design">Creative Design</option>
                    </select>
                  </div>
                </div>

                {/* Enabled tools checkboxes */}
                <div className="flex flex-col gap-2 border-t border-white/5 pt-4">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2">Enable Agent Tool Capability</span>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={formTools.webSearch}
                        onChange={(e) => setFormTools({ ...formTools, webSearch: e.target.checked })}
                        className="accent-blue-500"
                      />
                      <span>Google Search Grounding</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={formTools.codeInterpreter}
                        onChange={(e) => setFormTools({ ...formTools, codeInterpreter: e.target.checked })}
                        className="accent-blue-500"
                      />
                      <span>Secure Code Execution Sandbox</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={formTools.imageGeneration}
                        onChange={(e) => setFormTools({ ...formTools, imageGeneration: e.target.checked })}
                        className="accent-blue-500"
                      />
                      <span>Latent Image Generation (Nano)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white/5">
                      <input
                        type="checkbox"
                        checked={formTools.knowledgeRAG}
                        onChange={(e) => setFormTools({ ...formTools, knowledgeRAG: e.target.checked })}
                        className="accent-blue-500"
                      />
                      <span>Document RAG indexing</span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-display font-semibold rounded-xl text-center shadow-lg shadow-blue-500/15"
                >
                  Compile and Publish Custom GPT Agent
                </button>
              </form>
            </motion.div>
          ) : activeTab === 'vcs' ? (
            <motion.div
              key="vcs-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 p-6 max-w-4xl mx-auto w-full flex flex-col h-full overflow-hidden"
            >
              <VersionControlPanel
                theme={theme}
                targetId={activeGpt.id}
                targetType="gpt"
                currentSnapshot={activeGpt}
                onRevert={(snapshot) => {
                  setGpts(prev => prev.map(g => g.id === snapshot.id ? { ...snapshot } : g));
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="playground-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              {/* Agent details header */}
              <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-xl shadow">
                    {activeGpt.avatar}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">{activeGpt.name}</h3>
                    <p className="text-[10px] text-gray-400 font-mono">Published by {activeGpt.author} • Category: {activeGpt.category}</p>
                  </div>
                </div>

                {/* Enabled tools badges */}
                <div className="flex gap-1.5">
                  {activeGpt.tools.webSearch && <Globe size={13} className="text-blue-400" title="Web Search Enabled" />}
                  {activeGpt.tools.codeInterpreter && <FileCode size={13} className="text-yellow-400" title="Code Sandbox Enabled" />}
                  {activeGpt.tools.imageGeneration && <ImageIcon size={13} className="text-pink-400" title="Image Gen Enabled" />}
                  {activeGpt.tools.knowledgeRAG && <BookOpen size={13} className="text-emerald-400" title="RAG Enabled" />}
                </div>
              </div>

              {/* Chat Play space */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {playgroundMessages.map((m, idx) => (
                  <div key={idx} className={`flex gap-3.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role !== 'user' && (
                      <div className="h-7 w-7 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center text-sm flex-shrink-0 shadow">
                        {activeGpt.avatar}
                      </div>
                    )}
                    <div className={`p-4 rounded-2xl max-w-[80%] text-xs leading-relaxed ${m.role === 'user' ? (theme === 'dark' ? 'bg-blue-600/20 text-blue-50 border border-blue-500/20' : 'bg-blue-600 text-white') : (theme === 'dark' ? 'bg-white/5 border border-white/5 text-gray-200' : 'bg-gray-100 border border-gray-200 text-gray-800')}`}>
                      {m.content.split('\n').map((line, lidx) => {
                        if (line.startsWith('### ') || line.startsWith('## ')) {
                          return <h4 key={lidx} className="text-sm font-bold text-blue-400 font-display mt-2 mb-1">{line.replace(/[#\s]/g, '')}</h4>;
                        }
                        if (line.startsWith('- ')) {
                          return <div key={lidx} className="ml-2 my-1 flex items-center gap-1.5">
                            <span className="h-1 w-1 bg-blue-400 rounded-full" />
                            <span>{line.substring(2)}</span>
                          </div>;
                        }
                        return <p key={lidx} className="my-1">{line}</p>;
                      })}
                    </div>
                  </div>
                ))}

                {isReplying && (
                  <div className="flex gap-3 justify-start">
                    <div className="h-7 w-7 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center text-sm animate-pulse">
                      {activeGpt.avatar}
                    </div>
                    <div className={`p-3 rounded-2xl text-[10px] flex items-center gap-2 ${theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                      <RefreshCw className="animate-spin text-blue-400" size={12} />
                      <span>Agent reasoning via custom instructions...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input play bar */}
              <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
                <form onSubmit={handlePlaygroundSend} className="relative flex items-center max-w-2xl mx-auto gap-2">
                  <input
                    type="text"
                    value={playgroundInput}
                    onChange={(e) => setPlaygroundInput(e.target.value)}
                    disabled={isReplying}
                    placeholder={`Query ${activeGpt.name}...`}
                    className={`flex-1 pl-4 pr-12 py-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900/80 text-gray-200 border border-white/10 placeholder-gray-500' : 'bg-gray-50 border border-gray-300 text-gray-800 placeholder-gray-400'}`}
                  />
                  <button
                    type="submit"
                    disabled={!playgroundInput.trim() || isReplying}
                    className="absolute right-2.5 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white rounded-lg shadow transition-all"
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
