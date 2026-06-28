import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Code,
  Play,
  Terminal,
  FolderOpen,
  FileCode,
  Save,
  Download,
  Check,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Monitor,
  Eye,
  GitPullRequest
} from 'lucide-react';
import { GeneratedApp } from '../types';
import VersionControlPanel from './VersionControlPanel';

interface WorkspaceAppBuilderProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceAppBuilder({ theme }: WorkspaceAppBuilderProps) {
  const [prompt, setPrompt] = useState('Create an interactive physics playground with bounce dynamics and theme customization controls');
  const [isCompiling, setIsCompiling] = useState(false);
  const [activeFile, setActiveFile] = useState<'html' | 'css' | 'js'>('html');
  const [previewMode, setPreviewMode] = useState<'split' | 'code' | 'preview' | 'history'>('split');
  const [apps, setApps] = useState<GeneratedApp[]>(() => {
    const saved = localStorage.getItem('orby_generated_apps');
    if (saved) {
      try {
        return JSON.parse(saved).map((a: any) => ({ ...a, createdAt: new Date(a.createdAt) }));
      } catch (e) {
        // fallback
      }
    }
    return [
      {
        id: 'initial-physics-app',
        name: 'Interactive Physics Playground',
        description: 'A glassmorphism real-time canvas simulating gravity, particle collisions, and friction controls.',
        html: `<!DOCTYPE html>\n<html>\n<head>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-white flex flex-col items-center justify-center min-h-screen p-4">\n  <div class="p-6 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">\n    <h1 class="text-xl font-bold font-serif text-blue-400">Physics Playground</h1>\n    <canvas id="cv" class="w-64 h-64 bg-black/40 rounded-xl my-4"></canvas>\n    <button onclick="rst()" class="px-4 py-1.5 bg-blue-600 rounded-lg text-xs">Reset</button>\n  </div>\n  <script>\n    const c = document.getElementById('cv');\n    const ctx = c.getContext('2d');\n    let y = 30, vy = 2;\n    function draw() {\n      ctx.clearRect(0,0,300,300);\n      ctx.beginPath();\n      ctx.arc(100, y, 15, 0, Math.PI*2);\n      ctx.fillStyle = '#3b82f6';\n      ctx.fill();\n      y += vy;\n      if (y > 135 || y < 15) vy = -vy;\n      requestAnimationFrame(draw);\n    }\n    function rst() { y = 30; vy = 2; }\n    draw();\n  </script>\n</body>\n</html>`,
        createdAt: new Date(),
        icon: 'atom'
      }
    ];
  });
  const [activeAppId, setActiveAppId] = useState<string>('initial-physics-app');

  useEffect(() => {
    localStorage.setItem('orby_generated_apps', JSON.stringify(apps));
  }, [apps]);

  const activeApp = apps.find(a => a.id === activeAppId) || apps[0];

  const handleCompileApp = async () => {
    if (!prompt.trim() || isCompiling) return;
    setIsCompiling(true);

    try {
      const response = await fetch('/api/app-builder/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) throw new Error('App compilation failed');
      const data = await response.json();

      const newApp: GeneratedApp = {
        id: `app-${Date.now()}`,
        name: data.name || 'AI Assistant Module',
        description: data.description || 'Custom generated micro application.',
        html: data.html,
        css: data.css || '',
        js: data.js || '',
        createdAt: new Date(),
        icon: 'terminal'
      };

      setApps([newApp, ...apps]);
      setActiveAppId(newApp.id);
    } catch (e) {
      console.error(e);
      alert('Simulation timeout. Check developer server compilation logs.');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleDownloadApp = () => {
    const blob = new Blob([activeApp.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeApp.name.toLowerCase().replace(/\s+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Safe Inject and Iframe source creation
  const getIframeSrcDoc = () => {
    if (!activeApp) return '';
    return activeApp.html;
  };

  return (
    <div id="workspace-app-builder-container" className="flex h-full w-full overflow-hidden">
      {/* 1. Project Directory & Workspace Navigation (Left) */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 p-4 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        <div className="flex items-center gap-2 mb-4">
          <Code className="text-blue-500" size={16} />
          <h3 className="text-sm font-bold font-display text-white">AI App Workspace</h3>
        </div>

        {/* Dynamic App Specs prompt */}
        <div className="flex flex-col gap-1.5 mb-6">
          <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Application Specifications</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className={`w-full h-24 p-2.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-gray-200' : 'bg-gray-50 border border-gray-300 text-gray-800'}`}
            placeholder="Type features, styling, or workflow logic to generate..."
          />
          <button
            onClick={handleCompileApp}
            disabled={isCompiling || !prompt.trim()}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white font-display font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 active:scale-98 transition-all"
          >
            {isCompiling ? (
              <>
                <RefreshCw className="animate-spin" size={13} />
                Compiling Codebase...
              </>
            ) : (
              <>
                <Sparkles size={13} />
                Generate Web Application
              </>
            )}
          </button>
        </div>

        {/* Directory File Tree */}
        <div className="flex-1 overflow-y-auto space-y-4">
          <div>
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FolderOpen size={11} className="text-yellow-500" /> Workspace Build history
            </div>
            <div className="space-y-1">
              {apps.map(app => (
                <div
                  key={app.id}
                  onClick={() => setActiveAppId(app.id)}
                  className={`p-3 rounded-xl cursor-pointer border transition-all ${activeAppId === app.id ? 'bg-blue-500/10 border-blue-500/20' : 'border-transparent hover:bg-white/5'}`}
                >
                  <div className="flex items-center gap-2.5">
                    <FileCode size={14} className="text-blue-400 flex-shrink-0" />
                    <div className="flex-1 overflow-hidden">
                      <div className="text-xs font-semibold truncate text-gray-200">{app.name}</div>
                      <div className="text-[9px] text-gray-500 font-mono truncate">{app.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Visual Code Editor & Render Previewer (Right Side Double Frame) */}
      <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden">
        {/* Editor controls menu bar */}
        <div className={`p-3 border-b flex justify-between items-center ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-medium text-gray-300">{activeApp.name}.html</span>
            <div className="flex rounded-lg bg-slate-900 border border-white/5 p-0.5 items-center gap-0.5">
              <button
                onClick={() => setPreviewMode('split')}
                className={`px-2.5 py-1 text-[10px] rounded-md transition-all cursor-pointer ${previewMode === 'split' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
              >
                Split View
              </button>
              <button
                onClick={() => setPreviewMode('code')}
                className={`px-2.5 py-1 text-[10px] rounded-md transition-all cursor-pointer ${previewMode === 'code' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
              >
                Source Code
              </button>
              <button
                onClick={() => setPreviewMode('preview')}
                className={`px-2.5 py-1 text-[10px] rounded-md transition-all cursor-pointer ${previewMode === 'preview' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
              >
                Live Canvas
              </button>
              <button
                onClick={() => setPreviewMode('history')}
                className={`px-2.5 py-1 text-[10px] rounded-md transition-all flex items-center gap-1 cursor-pointer ${previewMode === 'history' ? 'bg-blue-600 text-white font-semibold' : 'text-gray-400 hover:text-white'}`}
              >
                <GitPullRequest size={10} />
                <span>Git History</span>
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleDownloadApp}
              className={`p-1.5 rounded-lg border text-gray-400 hover:text-white transition-all ${theme === 'dark' ? 'border-white/5 bg-white/5' : 'border-gray-200 bg-gray-100'}`}
              title="Download Package"
            >
              <Download size={14} />
            </button>
          </div>
        </div>

        {/* Sandbox Core Screen Split */}
        <div className="flex-1 flex overflow-hidden">
          {previewMode === 'history' ? (
            <div className="flex-1 p-6 overflow-hidden flex flex-col h-full bg-slate-950/40">
              <VersionControlPanel
                theme={theme}
                targetId={activeApp.id}
                targetType="app"
                currentSnapshot={activeApp}
                onRevert={(snapshot) => {
                  setApps(prev => prev.map(a => a.id === snapshot.id ? { ...snapshot, createdAt: new Date(snapshot.createdAt) } : a));
                }}
              />
            </div>
          ) : (
            <>
              {/* A. Source Code Text View Panel */}
              {(previewMode === 'split' || previewMode === 'code') && (
                <div className={`flex-1 h-full overflow-y-auto p-4 font-mono text-[11px] leading-relaxed select-text ${theme === 'dark' ? 'bg-[#0B0F19] text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                  <div className="flex gap-4">
                    <div className="text-gray-600 select-none text-right flex flex-col pr-2 border-r border-white/5">
                      {activeApp.html.split('\n').map((_, i) => (
                        <div key={i}>{i + 1}</div>
                      ))}
                    </div>
                    <pre className="overflow-x-auto whitespace-pre font-mono flex-1 text-blue-100">
                      {activeApp.html}
                    </pre>
                  </div>
                </div>
              )}

              {/* B. Live sandboxed simulation Canvas Preview (Real Iframe renderer) */}
              {(previewMode === 'split' || previewMode === 'preview') && (
                <div className="flex-1 h-full bg-slate-900 border-l border-white/5 flex flex-col relative">
                  <div className="absolute top-2 right-2 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[9px] font-mono text-emerald-400 flex items-center gap-1.5 z-10 border border-white/10">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Execution Active
                  </div>

                  <iframe
                    id="live-sandbox-frame"
                    srcDoc={getIframeSrcDoc()}
                    title="Orby App Live Preview"
                    className="w-full h-full border-none bg-slate-950"
                    sandbox="allow-scripts"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
