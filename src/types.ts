export type WorkspaceTab =
  | 'chat'
  | 'image'
  | 'app-builder'
  | 'gpt-builder'
  | 'knowledge'
  | 'integrations'
  | 'voice'
  | 'analytics'
  | 'admin';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  modelUsed?: string;
  charts?: {
    type: 'bar' | 'line' | 'pie';
    title: string;
    data: Array<{ name: string; value: number; [key: string]: any }>;
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface ChatSession {
  id: string;
  title: string;
  isPinned: boolean;
  folderId?: string | null;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  color?: string;
}

export interface GeneratedApp {
  id: string;
  name: string;
  description: string;
  html: string;
  css?: string;
  js?: string;
  createdAt: Date;
  icon: string;
}

export interface CustomGPT {
  id: string;
  name: string;
  description: string;
  instructions: string;
  tools: {
    webSearch: boolean;
    codeInterpreter: boolean;
    imageGeneration: boolean;
    knowledgeRAG: boolean;
  };
  avatar: string;
  isPublished: boolean;
  author: string;
  category: 'productivity' | 'coding' | 'writing' | 'analysis' | 'design';
}

export interface Integration {
  id: string;
  name: string;
  category: 'cloud' | 'coding' | 'productivity' | 'design' | 'communication';
  icon: string;
  connected: boolean;
  description: string;
  syncStatus?: 'synced' | 'syncing' | 'idle' | 'error';
  lastSync?: string;
}

export interface KnowledgeFile {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'pptx' | 'image' | 'text';
  size: string;
  uploadedAt: Date;
  status: 'processing' | 'indexed' | 'failed';
  tokens: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  category: 'api' | 'auth' | 'billing' | 'system';
  message: string;
}

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Member' | 'Viewer';
  status: 'Active' | 'Pending' | 'Suspended';
  avatar: string;
}

export interface VCSCommit {
  id: string;
  targetId: string;
  targetType: 'gpt' | 'app';
  message: string;
  branch: string;
  tag?: string;
  snapshot: any; // CustomGPT or GeneratedApp
  author: string;
  timestamp: string;
}

export interface VCSBranch {
  id: string;
  name: string;
  targetId: string;
  targetType: 'gpt' | 'app';
  createdAt: string;
}

export interface VCSTag {
  id: string;
  name: string;
  targetId: string;
  targetType: 'gpt' | 'app';
  commitId: string;
  description?: string;
  createdAt: string;
}
