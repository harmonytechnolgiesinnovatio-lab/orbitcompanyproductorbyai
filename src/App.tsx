import React, { useState } from 'react';
import { WorkspaceTab } from './types';
import Sidebar from './components/Sidebar';
import WorkspaceChat from './components/WorkspaceChat';
import WorkspaceImage from './components/WorkspaceImage';
import WorkspaceAppBuilder from './components/WorkspaceAppBuilder';
import WorkspaceGPTs from './components/WorkspaceGPTs';
import WorkspaceKnowledge from './components/WorkspaceKnowledge';
import WorkspaceIntegrations from './components/WorkspaceIntegrations';
import WorkspaceVoice from './components/WorkspaceVoice';
import WorkspaceAnalytics from './components/WorkspaceAnalytics';
import WorkspaceAdmin from './components/WorkspaceAdmin';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chat');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const renderActiveWorkspace = () => {
    switch (activeTab) {
      case 'chat':
        return <WorkspaceChat theme={theme} />;
      case 'image':
        return <WorkspaceImage theme={theme} />;
      case 'app-builder':
        return <WorkspaceAppBuilder theme={theme} />;
      case 'gpt-builder':
        return <WorkspaceGPTs theme={theme} />;
      case 'knowledge':
        return <WorkspaceKnowledge theme={theme} />;
      case 'integrations':
        return <WorkspaceIntegrations theme={theme} />;
      case 'voice':
        return <WorkspaceVoice theme={theme} />;
      case 'analytics':
        return <WorkspaceAnalytics theme={theme} />;
      case 'admin':
        return <WorkspaceAdmin theme={theme} />;
      default:
        return <WorkspaceChat theme={theme} />;
    }
  };

  return (
    <div className={`h-screen w-screen overflow-hidden flex relative font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-[#030712] text-white' : 'bg-gray-50 text-slate-900'}`}>
      
      {/* Futuristic Ambient Background Radial Gradients (Only in dark theme for elite aesthetics) */}
      {theme === 'dark' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pulse-slow" />
        </div>
      )}

      {/* Unified Sidebar navigation layout */}
      <div className="relative z-10 flex h-full w-full">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          theme={theme}
          setTheme={setTheme}
        />

        {/* Core Workspace Frame with Glassmorphism */}
        <main className={`flex-1 flex flex-col h-full overflow-hidden ${theme === 'dark' ? 'bg-slate-950/20' : 'bg-white/40'} backdrop-blur-sm`}>
          {renderActiveWorkspace()}
        </main>
      </div>
    </div>
  );
}
