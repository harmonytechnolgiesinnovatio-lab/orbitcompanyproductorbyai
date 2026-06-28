import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  Plus,
  FolderPlus,
  Search,
  Pin,
  Sparkles,
  ChevronRight,
  Folder,
  Trash2,
  FileText,
  Copy,
  Check,
  Cpu,
  CornerDownLeft,
  RefreshCw,
  Info
} from 'lucide-react';
import { ChatSession, Message, Folder as ChatFolder } from '../types';

interface WorkspaceChatProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceChat({ theme }: WorkspaceChatProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('orby_chat_sessions');
    if (saved) {
      try {
        return JSON.parse(saved).map((s: any) => ({
          ...s,
          createdAt: new Date(s.createdAt),
          updatedAt: new Date(s.updatedAt),
          messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
      } catch (e) {
        // Fallback
      }
    }
    return [
      {
        id: 'welcome-session',
        title: 'Orby Workspace Orientation',
        isPinned: true,
        folderId: null,
        messages: [
          {
            id: 'm1',
            role: 'assistant',
            content: `### Welcome to Orby AI Operating System! 🚀

I'm your **Orby Orchestrator**, ready to automate processes, compile code, generate artwork, and coordinate RAG semantic indexes.

Feel free to try these commands:
- "Create a responsive project countdown timer"
- "Generate a table comparing PostgreSQL with Redis performance"
- "List steps to configure OAuth flows"

*Choose your LLM Core above to start querying.*`,
            timestamp: new Date(),
            modelUsed: 'Orby-Core-3.5'
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  });

  const [folders, setFolders] = useState<ChatFolder[]>(() => {
    const saved = localStorage.getItem('orby_chat_folders');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'f1', name: 'App Prototypes', color: '#3b82f6' },
      { id: 'f2', name: 'Strategic R&D', color: '#10b981' }
    ];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>('welcome-session');
  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('orby_chat_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('orby_chat_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId, isGenerating]);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isGenerating) return;

    const userText = inputMessage;
    setInputMessage('');

    const newUserMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date()
    };

    // Update session state with User Message
    const updatedSessions = sessions.map(s => {
      if (s.id === currentSession.id) {
        return {
          ...s,
          messages: [...s.messages, newUserMsg],
          updatedAt: new Date(),
          title: s.title === 'New Chat' || s.title === 'Orby Workspace Orientation' ? userText.slice(0, 30) + (userText.length > 30 ? '...' : '') : s.title
        };
      }
      return s;
    });
    setSessions(updatedSessions);
    setIsGenerating(true);

    try {
      const activeSession = updatedSessions.find(s => s.id === currentSession.id)!;
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: activeSession.messages,
          model: selectedModel
        })
      });

      if (!response.ok) {
        throw new Error('API server returned error status.');
      }

      const data = await response.json();
      const aiResponseMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
        modelUsed: data.modelUsed || selectedModel
      };

      setSessions(prev => prev.map(s => {
        if (s.id === currentSession.id) {
          return {
            ...s,
            messages: [...s.messages, aiResponseMsg],
            updatedAt: new Date()
          };
        }
        return s;
      }));
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Connection Latency Warning**\n\nI failed to fetch generative tokens. Please ensure your Express developer server is fully active and check your Secrets for a valid \`GEMINI_API_KEY\` if you want to bypass local-edge mode.\n\nError code: \`${err.message || 'GATEWAY_TIMEOUT'}\``,
        timestamp: new Date(),
        modelUsed: 'System-Shield'
      };
      setSessions(prev => prev.map(s => {
        if (s.id === currentSession.id) {
          return {
            ...s,
            messages: [...s.messages, errorMsg],
            updatedAt: new Date()
          };
        }
        return s;
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateNewChat = () => {
    const newSession: ChatSession = {
      id: `sess-${Date.now()}`,
      title: 'New Chat',
      isPinned: false,
      folderId: null,
      messages: [
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          content: 'Hello! I am initialized and listening. What core problem are we engineering today?',
          timestamp: new Date(),
          modelUsed: selectedModel
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = sessions.filter(s => s.id !== id);
    if (remaining.length === 0) {
      const fresh: ChatSession = {
        id: 'welcome-session',
        title: 'Orby Workspace Orientation',
        isPinned: false,
        folderId: null,
        messages: [{ id: 'm1', role: 'assistant', content: 'Chat flushed. Let us start fresh.', timestamp: new Date() }],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setSessions([fresh]);
      setCurrentSessionId(fresh.id);
    } else {
      setSessions(remaining);
      if (currentSessionId === id) {
        setCurrentSessionId(remaining[0].id);
      }
    }
  };

  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(sessions.map(s => s.id === id ? { ...s, isPinned: !s.isPinned } : s));
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    const randomColor = colors[folders.length % colors.length];
    const newF: ChatFolder = {
      id: `fold-${Date.now()}`,
      name: newFolderName,
      color: randomColor
    };
    setFolders([...folders, newF]);
    setNewFolderName('');
    setShowFolderModal(false);
  };

  const handleMoveToFolder = (sessionId: string, folderId: string | null) => {
    setSessions(sessions.map(s => s.id === sessionId ? { ...s, folderId } : s));
  };

  const handleCopyCode = (text: string, blockId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(blockId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSessions = sessions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.messages.some(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Simple Markdown & Table parser for Orby AI output
  const renderMessageContent = (content: string, msgId: string) => {
    const lines = content.split('\n');
    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];
    const elements: React.ReactNode[] = [];

    let currentParagraph: string[] = [];

    const flushParagraph = (idx: number) => {
      if (currentParagraph.length > 0) {
        elements.push(
          <p key={`p-${msgId}-${idx}`} className="mb-3 leading-relaxed text-sm whitespace-pre-wrap">
            {currentParagraph.join('\n')}
          </p>
        );
        currentParagraph = [];
      }
    };

    lines.forEach((line, i) => {
      // 1. Table Detection
      if (line.trim().startsWith('|')) {
        flushParagraph(i);
        inTable = true;
        const cells = line.split('|').map(c => c.trim()).filter((_, index, arr) => index > 0 && index < arr.length - 1);
        if (line.includes('---')) {
          // Alignment row, skip
          return;
        }
        if (tableHeaders.length === 0) {
          tableHeaders = cells;
        } else {
          tableRows.push(cells);
        }
        return;
      } else if (inTable && !line.trim().startsWith('|')) {
        // Table ended, render it
        inTable = false;
        elements.push(
          <div key={`table-${msgId}-${i}`} className="my-4 overflow-x-auto rounded-xl border border-blue-500/10">
            <table className="min-w-full divide-y divide-blue-500/15 text-left text-xs">
              <thead className="bg-blue-500/5 font-display font-semibold text-blue-500">
                <tr>
                  {tableHeaders.map((h, hidx) => (
                    <th key={hidx} className="px-4 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-transparent font-sans text-gray-300">
                {tableRows.map((row, ridx) => (
                  <tr key={ridx} className="hover:bg-white/5 transition-colors">
                    {row.map((cell, cidx) => (
                      <td key={cidx} className="px-4 py-2">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableHeaders = [];
        tableRows = [];
      }

      // 2. Header parsing
      if (line.startsWith('### ')) {
        flushParagraph(i);
        elements.push(<h4 key={`h3-${msgId}-${i}`} className="text-base font-bold font-display text-blue-400 mt-4 mb-2">{line.replace('### ', '')}</h4>);
      } else if (line.startsWith('## ')) {
        flushParagraph(i);
        elements.push(<h3 key={`h2-${msgId}-${i}`} className="text-lg font-bold font-display text-white mt-5 mb-3">{line.replace('## ', '')}</h3>);
      } else if (line.startsWith('# ')) {
        flushParagraph(i);
        elements.push(<h2 key={`h1-${msgId}-${i}`} className="text-xl font-bold font-display text-blue-300 mt-6 mb-4">{line.replace('# ', '')}</h2>);
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        flushParagraph(i);
        elements.push(
          <div key={`li-${msgId}-${i}`} className="flex items-start gap-2 text-sm text-gray-300 my-1 ml-2">
            <span className="text-blue-400 mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 flex-shrink-0" />
            <span>{line.substring(2)}</span>
          </div>
        );
      } else {
        // Plain line
        currentParagraph.push(line);
      }
    });

    flushParagraph(lines.length);

    // If file ended but table was still buffering
    if (tableHeaders.length > 0) {
      elements.push(
        <div key={`table-final-${msgId}`} className="my-4 overflow-x-auto rounded-xl border border-blue-500/10">
          <table className="min-w-full divide-y divide-blue-500/15 text-xs text-left">
            <thead className="bg-blue-500/5 font-display font-semibold text-blue-400">
              <tr>
                {tableHeaders.map((h, hidx) => (
                  <th key={hidx} className="px-4 py-2.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {tableRows.map((row, ridx) => (
                <tr key={ridx} className="hover:bg-white/5 transition-colors">
                  {row.map((cell, cidx) => (
                    <td key={cidx} className="px-4 py-2">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return elements;
  };

  return (
    <div id="workspace-chat-container" className="flex h-full w-full overflow-hidden">
      {/* 1. Chats Workspace Navigation (Left Rail Sidebar) */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        {/* Workspace Operations */}
        <div className="p-4 flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              onClick={handleCreateNewChat}
              id="new-chat-btn"
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold font-display flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 active:scale-98 transition-all"
            >
              <Plus size={15} />
              New Workspace Chat
            </button>
            <button
              onClick={() => setShowFolderModal(true)}
              title="Add Organization Folder"
              className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${theme === 'dark' ? 'border-white/5 bg-white/5 text-gray-400 hover:text-white' : 'border-gray-200 bg-gray-100 text-gray-600 hover:text-black'}`}
            >
              <FolderPlus size={15} />
            </button>
          </div>

          {/* Search sessions */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={14} />
            <input
              type="text"
              placeholder="Search chat nodes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900/60 text-gray-200 placeholder-gray-500' : 'bg-gray-100 text-gray-800 placeholder-gray-400'}`}
            />
          </div>
        </div>

        {/* Sessions scroll container */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4 pb-4">
          {/* 1. Pinned Nodes */}
          {filteredSessions.some(s => s.isPinned) && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold tracking-wider text-blue-500 uppercase flex items-center gap-1.5">
                <Pin size={10} className="rotate-45" /> Pinned Workspace Nodes
              </div>
              {filteredSessions.filter(s => s.isPinned).map(session => (
                <div
                  key={session.id}
                  onClick={() => setCurrentSessionId(session.id)}
                  className={`group relative flex flex-col gap-1 p-3 rounded-xl cursor-pointer transition-all ${session.id === currentSession.id ? (theme === 'dark' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50/70 border border-blue-100') : 'hover:bg-white/5 border border-transparent'}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-semibold truncate text-gray-200 flex-1">{session.title}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleTogglePin(session.id, e)} className="text-blue-400 hover:text-blue-300">
                        <Pin size={12} className="rotate-45" />
                      </button>
                      <button onClick={(e) => handleDeleteSession(session.id, e)} className="text-gray-400 hover:text-red-400">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono truncate">{session.messages[session.messages.length - 1]?.content}</span>
                </div>
              ))}
            </div>
          )}

          {/* 2. Folders & Organized Sessions */}
          {folders.map(folder => {
            const folderSessions = filteredSessions.filter(s => s.folderId === folder.id);
            return (
              <div key={folder.id} className="space-y-1">
                <div className="px-3 text-[10px] font-bold tracking-wider text-gray-400 uppercase flex items-center gap-1.5">
                  <Folder size={11} style={{ color: folder.color }} /> {folder.name} ({folderSessions.length})
                </div>
                {folderSessions.map(session => (
                  <div
                    key={session.id}
                    onClick={() => setCurrentSessionId(session.id)}
                    className={`group relative flex flex-col gap-1 p-3 rounded-xl cursor-pointer transition-all ${session.id === currentSession.id ? (theme === 'dark' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50/70 border border-blue-100') : 'hover:bg-white/5 border border-transparent'}`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs truncate text-gray-300 flex-1">{session.title}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={(e) => handleTogglePin(session.id, e)} className="text-gray-400 hover:text-blue-400">
                          <Pin size={12} className="rotate-45" />
                        </button>
                        <button onClick={(e) => handleMoveToFolder(session.id, null)} title="Move out of folder" className="text-gray-400 hover:text-yellow-400">
                          <Folder size={12} />
                        </button>
                        <button onClick={(e) => handleDeleteSession(session.id, e)} className="text-gray-400 hover:text-red-400">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}

          {/* 3. Unorganized Sessions */}
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold tracking-wider text-gray-400 uppercase">Recent Nodes</div>
            {filteredSessions.filter(s => !s.isPinned && !s.folderId).map(session => (
              <div
                key={session.id}
                onClick={() => setCurrentSessionId(session.id)}
                className={`group relative flex flex-col gap-1 p-3 rounded-xl cursor-pointer transition-all ${session.id === currentSession.id ? (theme === 'dark' ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-blue-50/70 border border-blue-100') : 'hover:bg-white/5 border border-transparent'}`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs truncate text-gray-300 flex-1">{session.title}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => handleTogglePin(session.id, e)} title="Pin Session" className="text-gray-400 hover:text-blue-400">
                      <Pin size={12} className="rotate-45" />
                    </button>
                    {folders.length > 0 && (
                      <button onClick={(e) => { e.stopPropagation(); handleMoveToFolder(session.id, folders[0].id); }} title={`Move to ${folders[0].name}`} className="text-gray-400 hover:text-blue-400">
                        <Folder size={12} />
                      </button>
                    )}
                    <button onClick={(e) => handleDeleteSession(session.id, e)} className="text-gray-400 hover:text-red-400">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 truncate font-mono">{session.messages[session.messages.length - 1]?.content}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Chat Conversation Panel (Right) */}
      <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden">
        {/* Model Selection and Status Header */}
        <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <Cpu size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold font-display text-white">{currentSession.title}</h2>
              <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-mono">
                <span>Core:</span>
                <span className="text-blue-400">{selectedModel === 'gemini-3.5-flash' ? 'Gemini 3.5 Flash' : 'Orby Local Edge'}</span>
                <span className="text-gray-600">•</span>
                <span>Telemetry: Live</span>
              </div>
            </div>
          </div>

          {/* Model Core Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-gray-400">Compute engine:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className={`p-1.5 text-xs rounded-lg font-mono focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-blue-300' : 'bg-gray-100 border border-gray-300 text-blue-600'}`}
            >
              <option value="gemini-3.5-flash">gemini-3.5-flash</option>
              <option value="local-edge">local-edge-v4</option>
            </select>
          </div>
        </div>

        {/* Conversation Message History Bubble Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence initial={false}>
            {currentSession.messages.map((msg, idx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {/* AI Icon Avatar */}
                {msg.role !== 'user' && (
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-display flex-shrink-0 shadow-lg shadow-blue-500/10">
                    Ø
                  </div>
                )}

                <div className="flex flex-col max-w-[80%] gap-1.5">
                  <div className={`p-4 rounded-2xl text-sm ${msg.role === 'user' ? (theme === 'dark' ? 'bg-blue-600/20 border border-blue-500/30 text-blue-50' : 'bg-blue-600 text-white') : (theme === 'dark' ? 'bg-white/5 border border-white/5 text-gray-200' : 'bg-gray-100 border border-gray-200 text-gray-800')}`}>
                    {renderMessageContent(msg.content, msg.id)}
                  </div>

                  {/* Metadata line under bubble */}
                  <div className="flex items-center gap-2 px-2 text-[9px] font-mono text-gray-500">
                    <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {msg.modelUsed && (
                      <>
                        <span>•</span>
                        <span className="text-blue-500">{msg.modelUsed}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* User Avatar */}
                {msg.role === 'user' && (
                  <div className="h-8 w-8 rounded-xl bg-slate-800 flex items-center justify-center text-gray-400 text-xs font-display flex-shrink-0 font-mono border border-white/10">
                    USR
                  </div>
                )}
              </motion.div>
            ))}

            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 justify-start"
              >
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-display flex-shrink-0 animate-pulse">
                  Ø
                </div>
                <div className="flex flex-col gap-2">
                  <div className={`p-4 rounded-2xl text-xs flex items-center gap-3 ${theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                    <RefreshCw className="animate-spin text-blue-400" size={14} />
                    <span>Orby AI compiling response stream from node matrix...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input prompt controller box */}
        <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
          <form onSubmit={handleSendMessage} className="relative flex items-center gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask Orby AI anything (e.g. Write a dashboard matrix)..."
              disabled={isGenerating}
              className={`flex-1 pl-4 pr-12 py-3.5 rounded-2xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans text-xs transition-all ${theme === 'dark' ? 'bg-slate-900/80 text-gray-200 border border-white/10 placeholder-gray-500' : 'bg-gray-50 border border-gray-300 text-gray-800 placeholder-gray-400'}`}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isGenerating}
              className="absolute right-3 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white rounded-xl shadow-md transition-all active:scale-95"
            >
              <Send size={14} />
            </button>
          </form>
          <div className="text-center text-[9px] text-gray-500 font-mono mt-2">
            Secure edge transmission encrypted with TLS v1.3. Orby Operating System build 2026.06.
          </div>
        </div>
      </div>

      {/* Organizational Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-gray-200 text-black'}`}>
            <h3 className="text-sm font-bold font-display mb-4 flex items-center gap-2">
              <FolderPlus className="text-blue-500" size={16} /> Create organization folder
            </h3>
            <form onSubmit={handleCreateFolder} className="space-y-4">
              <input
                type="text"
                placeholder="Folder name (e.g., App Builders)..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className={`w-full p-2 text-xs rounded-xl focus:outline-none ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-gray-100 text-black'}`}
                required
              />
              <div className="flex gap-2 justify-end text-xs">
                <button type="button" onClick={() => setShowFolderModal(false)} className="px-3 py-1.5 text-gray-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold">
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
