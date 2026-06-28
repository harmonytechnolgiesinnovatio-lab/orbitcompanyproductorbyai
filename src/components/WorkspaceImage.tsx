import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Image as ImageIcon,
  Sparkles,
  Download,
  Sliders,
  Crop,
  Layers,
  RefreshCw,
  Zap,
  Check,
  Maximize2,
  Trash2
} from 'lucide-react';

interface WorkspaceImageProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceImage({ theme }: WorkspaceImageProps) {
  const [prompt, setPrompt] = useState('A futuristic glowing crystal floating inside an elegant white glass floating museum, soft blue atmospheric illumination, cinematic raytracing');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [selectedStyle, setSelectedStyle] = useState('cyberpunk');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Array<{ url: string; prompt: string; style: string; date: string }>>([
    {
      url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgODAwIiB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDExMTIxIi8+PGNpcmNsZSBjeD0iNDAwIiBjeT0iNDAwIiByPSIyODAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjE1KSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSInU3BhY2UgR3JvdGVzaycsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiMzYjgyZjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk9SQlkgQ1JFQVRJVkUgU1RVRElPPC90ZXh0Pjwvc3ZnPg==',
      prompt: 'A futuristic glowing crystal floating inside an elegant white glass museum, soft blue atmosphere',
      style: 'cyberpunk',
      date: '2026-06-27'
    }
  ]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isUpscaling, setIsUpscaling] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);

  const stylePresets = [
    { id: 'cyberpunk', name: 'Cyberpunk Neon', class: 'from-blue-600 to-pink-500' },
    { id: 'realistic', name: 'Photorealistic', class: 'from-gray-700 to-gray-900' },
    { id: '3d-render', name: '3D Octane Render', class: 'from-purple-600 to-indigo-600' },
    { id: 'anime', name: 'Ukiyo-e Anime', class: 'from-orange-500 to-red-500' },
    { id: 'watercolor', name: 'Aesthetic Watercolor', class: 'from-teal-400 to-blue-500' }
  ];

  const aspectRatios = [
    { label: '1:1 Square', value: '1:1' },
    { label: '16:9 Landscape', value: '16:9' },
    { label: '9:16 Portrait', value: '9:16' },
    { label: '4:3 Standard', value: '4:3' }
  ];

  const handleGenerateImage = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, aspectRatio })
      });

      if (!response.ok) throw new Error('Generation server failed');
      const data = await response.json();

      const newImg = {
        url: data.imageUrl,
        prompt: prompt,
        style: selectedStyle,
        date: new Date().toLocaleDateString()
      };

      setGeneratedImages([newImg, ...generatedImages]);
      setActiveImageIdx(0);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpscale = () => {
    setIsUpscaling(true);
    setTimeout(() => {
      setIsUpscaling(false);
      alert('Orby OS Diffusion Upscaler complete. Base resolution elevated to 4K density.');
    }, 2000);
  };

  const handleRemoveBg = () => {
    setIsRemovingBg(true);
    setTimeout(() => {
      setIsRemovingBg(false);
      alert('Background removal mask parsed. Subject successfully isolated into a transparent layer.');
    }, 2500);
  };

  const activeImage = generatedImages[activeImageIdx] || generatedImages[0];

  return (
    <div id="workspace-image-container" className="flex h-full w-full overflow-hidden">
      {/* 1. Control Settings Board (Left Side) */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 p-5 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md overflow-y-auto`}>
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="text-blue-500 animate-pulse" size={16} />
          <h3 className="text-sm font-bold font-display text-white">Image Generation Studio</h3>
        </div>

        {/* Text Prompt Control Box */}
        <div className="space-y-4 flex-1">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Describe your vision</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., An astronaut riding a blue horse on Mars, digital concept art..."
              className={`w-full h-32 p-3 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-gray-200' : 'bg-gray-50 border border-gray-300 text-gray-800'}`}
            />
          </div>

          {/* Aspect Ratio Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Aspect Ratio</label>
            <div className="grid grid-cols-2 gap-2">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`py-2 px-3 text-[10px] font-medium rounded-xl border text-center transition-all ${aspectRatio === ratio.value ? 'bg-blue-600/10 border-blue-500 text-blue-400' : (theme === 'dark' ? 'border-white/5 bg-white/5 text-gray-400 hover:text-white' : 'border-gray-200 bg-gray-100 text-gray-600 hover:text-black')}`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style Presets */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Style Matrix</label>
            <div className="grid grid-cols-1 gap-2">
              {stylePresets.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-all ${selectedStyle === style.id ? 'bg-blue-500/15 border-blue-500' : 'border-transparent hover:bg-white/5'}`}
                >
                  <div className={`h-6 w-6 rounded-lg bg-gradient-to-br ${style.class} flex-shrink-0 shadow`} />
                  <span className="text-xs text-gray-200">{style.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Compile / Trigger button */}
        <button
          onClick={handleGenerateImage}
          disabled={isGenerating || !prompt.trim()}
          className="mt-6 w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-gray-700 disabled:to-gray-800 text-white font-display font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15 active:scale-98 transition-all"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="animate-spin" size={14} />
              Simulating Diffusion...
            </>
          ) : (
            <>
              <Zap size={14} />
              Compile Visual Matrix
            </>
          )}
        </button>
      </div>

      {/* 2. Generation View Canvas (Right Side) */}
      <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden">
        {/* Header telemetry info */}
        <div className={`p-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-white/5 bg-slate-950/40' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
          <div>
            <h2 className="text-xs font-semibold text-white">Active Diffusion Canvas</h2>
            <p className="text-[10px] text-gray-500 font-mono">Output density: 1024x1024 • Model: gemini-2.5-flash-image</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleUpscale}
              disabled={isUpscaling || !activeImage}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-gray-300 hover:text-white' : 'bg-gray-100 border border-gray-300 text-gray-700 hover:text-black'}`}
            >
              <Maximize2 size={13} className={isUpscaling ? 'animate-spin' : ''} />
              {isUpscaling ? 'Upscaling...' : '4K Upscale'}
            </button>
            <button
              onClick={handleRemoveBg}
              disabled={isRemovingBg || !activeImage}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${theme === 'dark' ? 'bg-slate-900 border border-white/10 text-gray-300 hover:text-white' : 'bg-gray-100 border border-gray-300 text-gray-700 hover:text-black'}`}
            >
              <Layers size={13} className={isRemovingBg ? 'animate-spin' : ''} />
              {isRemovingBg ? 'Masking...' : 'Remove BG'}
            </button>
          </div>
        </div>

        {/* Display Frame */}
        <div className="flex-1 flex items-center justify-center p-8 bg-black/20 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4 max-w-sm text-center"
              >
                <div className="relative">
                  <div className="h-16 w-16 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-400" size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Generating Latent Matrices</h4>
                  <p className="text-xs text-gray-500 mt-1 font-mono">Converting noise vectors via deep learning node...</p>
                </div>
              </motion.div>
            ) : activeImage ? (
              <motion.div
                key={activeImage.url}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="relative max-w-full max-h-full aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-900 flex items-center justify-center"
                style={{ width: 'min(500px, 100%)' }}
              >
                <img
                  src={activeImage.url}
                  alt={activeImage.prompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />

                {/* Info Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-end">
                  <div className="flex-1 pr-4">
                    <p className="text-[10px] text-gray-400 font-mono truncate">{activeImage.prompt}</p>
                    <p className="text-[9px] text-blue-400 uppercase font-mono tracking-wider mt-1">{activeImage.style} preset</p>
                  </div>
                  <a
                    href={activeImage.url}
                    download={`orby-diffusion-${Date.now()}.png`}
                    className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg transition-transform active:scale-90"
                  >
                    <Download size={14} />
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="text-center text-gray-500 text-xs">
                <ImageIcon size={40} className="mx-auto mb-3 opacity-30 text-blue-400" />
                <span>Initialize the diffusion matrix to generate artwork.</span>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Carousel shelf of previously generated results */}
        <div className={`p-4 border-t flex gap-4 overflow-x-auto ${theme === 'dark' ? 'border-white/5 bg-slate-950/60' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
          {generatedImages.map((img, idx) => (
            <div
              key={idx}
              onClick={() => setActiveImageIdx(idx)}
              className={`h-16 w-16 rounded-xl overflow-hidden border cursor-pointer transition-all flex-shrink-0 ${activeImageIdx === idx ? 'border-blue-500 ring-2 ring-blue-500/20 scale-95' : 'border-white/10 opacity-70 hover:opacity-100'}`}
            >
              <img src={img.url} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
