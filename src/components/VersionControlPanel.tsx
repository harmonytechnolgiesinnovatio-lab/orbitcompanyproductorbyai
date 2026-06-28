import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  RotateCcw,
  Tag as TagIcon,
  Plus,
  Check,
  Clock,
  ArrowRight,
  User,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { VCSCommit, VCSBranch, VCSTag } from '../types';

interface VersionControlPanelProps {
  theme: 'light' | 'dark';
  targetId: string;
  targetType: 'gpt' | 'app';
  currentSnapshot: any; // The state to snapshot when committing
  onRevert: (snapshot: any) => void;
}

export default function VersionControlPanel({
  theme,
  targetId,
  targetType,
  currentSnapshot,
  onRevert
}: VersionControlPanelProps) {
  const [commits, setCommits] = useState<VCSCommit[]>([]);
  const [branches, setBranches] = useState<VCSBranch[]>([]);
  const [tags, setTags] = useState<VCSTag[]>([]);
  const [currentBranch, setCurrentBranch] = useState<string>('main');
  const [commitMessage, setCommitMessage] = useState<string>('');
  const [customTag, setCustomTag] = useState<string>('');
  const [isCreatingBranch, setIsCreatingBranch] = useState<boolean>(false);
  const [newBranchName, setNewBranchName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Fetch data from VCS API
  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [commitsRes, branchesRes, tagsRes] = await Promise.all([
        fetch(`/api/vcs/commits?targetId=${targetId}&targetType=${targetType}`),
        fetch(`/api/vcs/branches?targetId=${targetId}&targetType=${targetType}`),
        fetch(`/api/vcs/tags?targetId=${targetId}&targetType=${targetType}`)
      ]);

      if (!commitsRes.ok || !branchesRes.ok || !tagsRes.ok) {
        throw new Error('Failed to load version control system data.');
      }

      const commitsData = await commitsRes.json();
      const branchesData = await branchesRes.json();
      const tagsData = await tagsRes.json();

      setCommits(commitsData);
      setBranches(branchesData);
      setTags(tagsData);

      // If branches has elements, set active to the first branch or find 'main'
      if (branchesData.length > 0) {
        const hasMain = branchesData.find((b: any) => b.name === 'main');
        setCurrentBranch(hasMain ? 'main' : branchesData[0].name);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch VCS data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (targetId) {
      fetchData();
    }
  }, [targetId, targetType]);

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim()) {
      setError('Please provide a descriptive commit message.');
      return;
    }

    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/vcs/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          targetType,
          message: commitMessage,
          branch: currentBranch,
          snapshot: currentSnapshot,
          author: 'Prabhat Chaudhary',
          tag: customTag.trim() || undefined
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Commit failed.');
      }

      setCommitMessage('');
      setCustomTag('');
      setSuccess('State snapshot committed successfully to repository history.');
      await fetchData();

      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'VCS Commit failed.');
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/vcs/branch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          targetType,
          name: newBranchName.trim()
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create branch.');
      }

      const created = await response.json();
      setNewBranchName('');
      setIsCreatingBranch(false);
      setSuccess(`Branch '${created.name}' created successfully.`);
      await fetchData();
      setCurrentBranch(created.name);

      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Branch creation failed.');
    }
  };

  const handleAddTagToCommit = async (commitId: string, tagName: string) => {
    if (!tagName.trim()) return;

    setError(null);
    try {
      const response = await fetch('/api/vcs/tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          targetType,
          name: tagName.trim(),
          commitId
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add release tag.');
      }

      setSuccess(`Release tag '${tagName}' attached successfully.`);
      await fetchData();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Tag addition failed.');
    }
  };

  const handleRevert = (commit: VCSCommit) => {
    onRevert(commit.snapshot);
    setSuccess(`Rollback completed: Checked out snapshot of commit ${commit.id}.`);
    setTimeout(() => setSuccess(null), 5000);
  };

  return (
    <div id="vcs-panel" className="flex flex-col h-full bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md">
      {/* Header with active branch */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/60 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <GitPullRequest className="w-4 h-4 text-emerald-400" />
          <span className="font-sans font-semibold text-sm text-slate-200">Repository Workspace</span>
        </div>
        
        {/* Branch selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-300">
            <GitBranch className="w-3.5 h-3.5 text-blue-400 mr-1.5" />
            <select
              value={currentBranch}
              onChange={(e) => setCurrentBranch(e.target.value)}
              className="bg-transparent border-none outline-none text-slate-300 pr-1 cursor-pointer font-mono"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.name} className="bg-slate-950 text-slate-300">
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsCreatingBranch(!isCreatingBranch)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
            title="Create new branch"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* New branch form */}
      <AnimatePresence>
        {isCreatingBranch && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleCreateBranch}
            className="px-4 py-3 bg-slate-950/40 border-b border-slate-800 flex gap-2 overflow-hidden"
          >
            <input
              type="text"
              placeholder="new-branch-name"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-blue-500/50 font-mono"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold font-sans transition-colors active:scale-95"
            >
              Branch
            </button>
            <button
              type="button"
              onClick={() => setIsCreatingBranch(false)}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-xs transition-colors"
            >
              Cancel
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Status Messages */}
      {error && (
        <div className="mx-4 mt-3 p-2.5 bg-red-950/30 border border-red-500/20 rounded-xl flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mx-4 mt-3 p-2.5 bg-emerald-950/30 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-xs text-emerald-400">
          <Check className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Commit current state form */}
      <form onSubmit={handleCommit} className="p-4 border-b border-slate-800 flex flex-col gap-2 bg-slate-950/20">
        <div className="text-xs font-sans font-medium text-slate-400">Snapshot Current State</div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Commit message (e.g., Refined instructions, fixed styling...)"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/40"
          />
          <input
            type="text"
            placeholder="Tag (e.g., v1.2)"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-200 outline-none focus:border-blue-500/40 font-mono text-center"
            title="Optional release tag"
          />
          <button
            type="submit"
            className="px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold font-sans transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
          >
            <GitCommit className="w-3.5 h-3.5" />
            <span>Commit</span>
          </button>
        </div>
      </form>

      {/* Commit Logs Timeline */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Commit History</span>
          <span className="text-[10px] font-mono text-slate-500">{commits.length} commits</span>
        </div>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 gap-2 text-slate-500 text-xs">
            <Clock className="w-5 h-5 animate-spin text-slate-400" />
            <span>Syncing index...</span>
          </div>
        ) : commits.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 text-slate-500 text-xs text-center border border-dashed border-slate-800 rounded-xl">
            <GitCommit className="w-8 h-8 text-slate-600 mb-2" />
            <p>No commits in this branch yet.</p>
            <p className="text-[10px] text-slate-600 mt-1">Make your first snapshot commit above!</p>
          </div>
        ) : (
          <div className="relative pl-4 border-l border-slate-800 flex flex-col gap-4">
            {commits.map((commit, index) => (
              <div key={commit.id} className="relative group">
                {/* Node dot icon */}
                <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-950 group-hover:bg-emerald-500 transition-colors flex items-center justify-center">
                  {commit.tag && <div className="w-1 h-1 rounded-full bg-yellow-400" />}
                </div>

                <div className="flex flex-col bg-slate-950/40 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-850 rounded-xl p-3 transition-all">
                  {/* Title & Short ID */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-sans text-xs font-medium text-slate-200 break-words flex-1">
                      {commit.message}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded shrink-0">
                      {commit.id}
                    </span>
                  </div>

                  {/* Metadata line */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1 font-mono text-emerald-400/90">
                      <GitBranch className="w-3 h-3" />
                      {commit.branch}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <User className="w-3 h-3" />
                      {commit.author}
                    </span>
                    <span className="text-slate-500">
                      {new Date(commit.timestamp).toLocaleDateString()} {new Date(commit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Actions & Tag */}
                  <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-900">
                    <div className="flex items-center gap-1.5">
                      {commit.tag ? (
                        <div className="flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[10px] px-1.5 py-0.5 rounded-lg font-mono">
                          <TagIcon className="w-2.5 h-2.5" />
                          <span>{commit.tag}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            const tagName = prompt('Enter release tag (e.g. v2.0.0):');
                            if (tagName) handleAddTagToCommit(commit.id, tagName);
                          }}
                          className="flex items-center gap-1 text-slate-500 hover:text-slate-300 text-[10px] transition-colors"
                        >
                          <TagIcon className="w-2.5 h-2.5" />
                          <span>Add tag</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => handleRevert(commit)}
                      className="flex items-center gap-1 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 hover:border-transparent text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all active:scale-95"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>Revert Snapshot</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
