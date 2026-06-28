import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Upload,
  Search,
  FileText,
  FileDown,
  Database,
  Layers,
  Sparkles,
  Check,
  RefreshCw,
  Trash2,
  Cpu,
  Eye
} from 'lucide-react';
import { KnowledgeFile } from '../types';

interface WorkspaceKnowledgeProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceKnowledge({ theme }: WorkspaceKnowledgeProps) {
  const [files, setFiles] = useState<KnowledgeFile[]>([
    {
      id: 'doc-roadmap',
      name: 'Product_Roadmap_Q3_Q4.pdf',
      type: 'pdf',
      size: '2.4 MB',
      uploadedAt: new Date('2026-06-15'),
      status: 'indexed',
      tokens: 45200
    },
    {
      id: 'doc-security',
      name: 'Security_Compliance_Audit.docx',
      type: 'text',
      size: '850 KB',
      uploadedAt: new Date('2026-06-20'),
      status: 'indexed',
      tokens: 12100
    }
  ]);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [isOcrScanning, setIsOcrScanning] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files) as File[];
    if (droppedFiles.length > 0) {
      processFiles(droppedFiles);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) as File[] : [];
    if (selectedFiles.length > 0) {
      processFiles(selectedFiles);
    }
  };

  const processFiles = (fileList: File[]) => {
    setIsUploading(true);
    setTimeout(() => {
      const newFiles: KnowledgeFile[] = fileList.map((f, i) => {
        const types: Record<string, 'pdf'|'docx'|'pptx'|'image'|'text'> = {
          'application/pdf': 'pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
          'image/png': 'image',
          'image/jpeg': 'image',
          'text/plain': 'text'
        };
        const mappedType = types[f.type] || 'text';
        return {
          id: `doc-${Date.now()}-${i}`,
          name: f.name,
          type: mappedType,
          size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
          uploadedAt: new Date(),
          status: 'indexed',
          tokens: Math.floor(Math.random() * 20000 + 5000)
        };
      });

      setFiles(prev => [...newFiles, ...prev]);
      setIsUploading(false);
    }, 2000);
  };

  const handleDeleteFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const handleSearchRAG = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;

    setIsSearching(true);
    setSearchResult(null);

    setTimeout(() => {
      let matchedResult = '';
      const q = searchQuery.toLowerCase();
      if (q.includes('roadmap') || q.includes('q3') || q.includes('q4') || q.includes('product')) {
        matchedResult = `### [Matched Context: Product_Roadmap_Q3_Q4.pdf]
According to page 12 of the Roadmap document:
- **Phase 3 Core Integration**: Slated to launch in mid-Q3. This moves the LLM compute-layer from standard translation endpoints into full PCM-Live nodes.
- **Milestone 4 (Scale)**: Deploy hybrid Qdrant vector-sharding templates across multi-region Kubernetes nodes to sustain 50,000 active concurrent streaming sessions.
- **Allocation**: Budget authorized for continuous GPU cluster scale-up.`;
      } else if (q.includes('security') || q.includes('compliance') || q.includes('audit')) {
        matchedResult = `### [Matched Context: Security_Compliance_Audit.docx]
Based on Section 4.5 Security and Audit Logs:
- All socket connections to \`wss://api.orby.ai\` are parsed on-the-fly and matched against standard Trojan heuristics.
- All secrets are isolated at rest inside hardware-encrypted Vault clusters. No private tokens are committed or exposed to local environments.`;
      } else {
        matchedResult = `### [General Index Synthesis - 2 Documents Scanned]
I searched your knowledge base for "${searchQuery}" but found no high-confidence exact vectors. 

However, synthesizing general parameters:
- **Product Roadmap**: Emphasizes scaling RAG indexes.
- **Security Protocols**: Requires isolating user-uploaded files via sandboxed virtualization.
Would you like to upload more source documents to enhance contextual coverage?`;
      }

      setSearchResult(matchedResult);
      setIsSearching(false);
    }, 1500);
  };

  const handleOcrScanSimulate = () => {
    setIsOcrScanning(true);
    setOcrText(null);
    setTimeout(() => {
      setOcrText(`[OCR Parser Success • Isolated Text Blocks]
--------------------------------------------------
ORBIT AI WORKSPACE INGRESS PROTOCOL v4
ID: ORB-2026-FX
STATUS: SECURE
HOST INTERFACE: INGRESS_ROUTER_01
--------------------------------------------------
METADATA: Rate-limiting rules successfully configured to 120req/min.
WARNING: Unauthorized socket connections will be routed to honeypots.`);
      setIsOcrScanning(false);
    }, 2000);
  };

  return (
    <div id="workspace-knowledge-container" className="flex h-full w-full overflow-hidden">
      {/* Left zone: Upload & indexed list */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 p-4 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        <div className="flex items-center gap-2 mb-4">
          <Database className="text-blue-500" size={16} />
          <h3 className="text-sm font-bold font-display text-white">Document RAG Registry</h3>
        </div>

        {/* Drag-and-drop zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed p-6 rounded-2xl text-center cursor-pointer transition-all mb-5 flex flex-col items-center justify-center ${isDragging ? 'border-blue-500 bg-blue-500/5' : (theme === 'dark' ? 'border-white/10 hover:border-blue-500/50 hover:bg-white/5' : 'border-gray-300 hover:border-blue-500/50 hover:bg-gray-50')}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            multiple
          />
          {isUploading ? (
            <RefreshCw className="animate-spin text-blue-500 mb-3" size={24} />
          ) : (
            <Upload className="text-blue-400 mb-3 animate-bounce" size={24} />
          )}
          <span className="text-xs font-semibold text-gray-200 block">Drag & drop files</span>
          <span className="text-[10px] text-gray-500 mt-1">PDF, DOCX, PPTX up to 25MB</span>
        </div>

        {/* List of indexed documents */}
        <div className="flex-1 overflow-y-auto space-y-4">
          <div>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2 block">Indexed Contexts ({files.length})</span>
            <div className="space-y-1.5">
              {files.map(file => (
                <div key={file.id} className="group p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-2 hover:border-blue-500/30 transition-all">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText size={15} className="text-blue-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-gray-200 truncate">{file.name}</div>
                      <div className="text-[9px] text-gray-500 font-mono">{file.size} • {file.tokens.toLocaleString()} tokens</div>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteFile(file.id)} className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right zone: RAG querying & OCR scanner */}
      <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden p-6 space-y-6">
        {/* RAG search query bar */}
        <div className="max-w-3xl w-full mx-auto space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="text-blue-500" size={16} />
            <h2 className="text-sm font-bold font-display text-white">Semantic RAG Search</h2>
          </div>

          <form onSubmit={handleSearchRAG} className="relative flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your knowledge base (e.g. What is the Phase 3 product milestone?)..."
              disabled={isSearching}
              className={`w-full pl-4 pr-12 py-3.5 text-xs rounded-2xl focus:outline-none focus:ring-1 focus:ring-blue-500 ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border border-gray-300 placeholder-gray-400'}`}
            />
            <button
              type="submit"
              disabled={!searchQuery.trim() || isSearching}
              className="absolute right-3 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white rounded-xl shadow transition-all"
            >
              <Search size={14} />
            </button>
          </form>

          {/* RAG matched results panel */}
          <AnimatePresence mode="wait">
            {isSearching && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-3 text-xs text-gray-400 font-mono"
              >
                <RefreshCw className="animate-spin text-blue-500" size={14} />
                <span>Scanning document vector partitions in memory DB...</span>
              </motion.div>
            )}

            {searchResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 rounded-2xl border leading-relaxed text-xs ${theme === 'dark' ? 'bg-[#0E1524] border-blue-500/10 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-800'}`}
              >
                {searchResult.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    return <h4 key={idx} className="text-sm font-bold text-blue-400 font-display mt-2 mb-1">{line.replace('### ', '')}</h4>;
                  }
                  if (line.startsWith('- ')) {
                    return <div key={idx} className="ml-3 my-1 flex items-start gap-2">
                      <span className="h-1 w-1 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span>{line.substring(2)}</span>
                    </div>;
                  }
                  return <p key={idx} className="my-1">{line}</p>;
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* OCR scanner section */}
        <div className="max-w-3xl w-full mx-auto border-t border-white/5 pt-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="text-blue-500" size={16} />
            <h2 className="text-sm font-bold font-display text-white">OCR Character Scanner (Visual RAG)</h2>
          </div>
          <p className="text-xs text-gray-500">Scan metadata headers, screenshots of logs, or design files to extract context nodes.</p>

          <div className="flex gap-4">
            <button
              onClick={handleOcrScanSimulate}
              disabled={isOcrScanning}
              className={`py-2 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${theme === 'dark' ? 'bg-slate-900 border-white/10 text-gray-300 hover:text-white' : 'bg-gray-100 border border-gray-300 hover:text-black'}`}
            >
              {isOcrScanning ? (
                <>
                  <RefreshCw className="animate-spin text-blue-500" size={13} />
                  Scanning pixel headers...
                </>
              ) : (
                <>
                  <Layers size={13} />
                  Simulate image OCR Scan
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {ocrText && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-[11px] text-emerald-400 leading-relaxed overflow-x-auto whitespace-pre-wrap"
              >
                {ocrText}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
