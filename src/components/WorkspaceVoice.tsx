import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Settings,
  Activity,
  Cpu,
  RefreshCw,
  Sparkles,
  Headphones
} from 'lucide-react';

interface WorkspaceVoiceProps {
  theme: 'light' | 'dark';
}

export default function WorkspaceVoice({ theme }: WorkspaceVoiceProps) {
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcripts, setTranscripts] = useState<Array<{ sender: 'user' | 'assistant'; text: string; time: string }>>([
    { sender: 'assistant', text: 'Vocal network ready. Tap trigger below to evaluate Orby audio streaming.', time: '02:12 PM' }
  ]);
  const [inputText, setInputText] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  const voices = [
    { name: 'Zephyr', description: 'Energetic, clean, medium pitch' },
    { name: 'Fenrir', description: 'Deep, resonant, low frequency response' },
    { name: 'Kore', description: 'Serene, smooth, professional tone' },
    { name: 'Puck', description: 'Fast, articulate, playful pacing' }
  ];

  // Animate dynamic voice waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;

      // Draw 3 layers of glowing sine waves
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.lineWidth = layer === 0 ? 3 : 1;
        
        let strokeColor = '';
        if (theme === 'dark') {
          strokeColor = layer === 0 ? 'rgba(59, 130, 246, 0.8)' : layer === 1 ? 'rgba(99, 102, 241, 0.4)' : 'rgba(236, 72, 153, 0.2)';
        } else {
          strokeColor = layer === 0 ? 'rgba(37, 99, 235, 0.8)' : layer === 1 ? 'rgba(79, 70, 229, 0.4)' : 'rgba(219, 39, 119, 0.2)';
        }
        ctx.strokeStyle = strokeColor;

        const amp = isSpeaking ? (35 - layer * 8) : isListening ? (45 - layer * 10) : (5 - layer * 1.5);
        const freq = isSpeaking ? 0.05 : isListening ? 0.08 : 0.02;

        for (let x = 0; x < width; x++) {
          const y = height / 2 + Math.sin(x * freq + phase + layer) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      phase += isSpeaking ? 0.15 : isListening ? 0.25 : 0.03;
      animationRef.current = requestAnimationFrame(render);
    };

    render();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isSpeaking, isListening, theme]);

  // Handle Text to Speech synthesis using browser API
  const handleTriggerSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Match voice parameters
      utterance.rate = selectedVoice === 'Puck' ? 1.25 : selectedVoice === 'Fenrir' ? 0.85 : 1.0;
      utterance.pitch = selectedVoice === 'Zephyr' ? 1.1 : selectedVoice === 'Fenrir' ? 0.65 : 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } else {
      // Mock playback when API is unsupported
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 2000);
    }
  };

  const handleStartVoiceTrigger = () => {
    if (isListening) return;
    setIsListening(true);

    setTimeout(() => {
      setIsListening(false);
      const userText = "Initialize telemetry diagnostics.";
      const newU = { sender: 'user' as const, text: userText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      
      let reply = "Vocal protocol verified. Core cluster operating temperature within normal thresholds.";
      const newA = { sender: 'assistant' as const, text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };

      setTranscripts(prev => [...prev, newU, newA]);
      handleTriggerSpeak(reply);
    }, 2500);
  };

  return (
    <div id="workspace-voice-container" className="flex h-full w-full overflow-hidden">
      {/* Voice selectors (Left) */}
      <div className={`w-80 border-r flex flex-col flex-shrink-0 p-4 ${theme === 'dark' ? 'border-white/5 bg-slate-950/80' : 'border-gray-200 bg-white/60'} backdrop-blur-md`}>
        <div className="flex items-center gap-2 mb-4">
          <Headphones className="text-blue-500 animate-pulse" size={16} />
          <h3 className="text-sm font-bold font-display text-white">Vocal Synthesizer</h3>
        </div>

        <div className="flex flex-col gap-1.5 mb-6">
          <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Voice Character</label>
          <div className="space-y-2">
            {voices.map(voice => (
              <button
                key={voice.name}
                onClick={() => setSelectedVoice(voice.name)}
                className={`w-full p-3 rounded-xl border text-left transition-all ${selectedVoice === voice.name ? 'bg-blue-600/10 border-blue-500' : 'border-transparent hover:bg-white/5'}`}
              >
                <div className="text-xs font-semibold text-gray-200">{voice.name}</div>
                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{voice.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Voice wave & transcript space (Right) */}
      <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden p-6 space-y-6">
        <div className="max-w-2xl w-full mx-auto flex-1 flex flex-col justify-between">
          
          {/* Waveform Visualization area */}
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="relative h-48 w-full max-w-md flex items-center justify-center bg-slate-900/40 rounded-3xl border border-white/5 overflow-hidden">
              <canvas ref={canvasRef} width={400} height={150} className="w-full h-full block" />
              
              <div className="absolute bottom-4 text-[9px] font-mono text-gray-500 flex items-center gap-1">
                <Activity size={10} className="text-blue-400" />
                <span>PCM Frequency Modulator: 24000Hz Output</span>
              </div>
            </div>

            {/* Micro Trigger */}
            <button
              onClick={handleStartVoiceTrigger}
              disabled={isListening || isSpeaking}
              className={`p-6 rounded-full border shadow-2xl transition-transform active:scale-95 flex items-center justify-center ${isListening ? 'bg-indigo-600 border-indigo-500 animate-pulse text-white' : (theme === 'dark' ? 'bg-blue-600/20 border-blue-500/30 text-blue-400 hover:bg-blue-600/30' : 'bg-blue-600 text-white hover:bg-blue-500')}`}
            >
              {isListening ? <Mic size={24} /> : <Mic size={24} />}
            </button>
            <span className="text-[10px] text-gray-400 font-mono">
              {isListening ? 'Listening for PCM vectors...' : isSpeaking ? 'Zephyr is speaking...' : 'Click micro to speak'}
            </span>
          </div>

          {/* Transcript logs */}
          <div className="h-44 border-t border-white/5 pt-4 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-2">Speech-to-Text Log</span>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {transcripts.map((t, idx) => (
                <div key={idx} className={`flex gap-3 text-xs ${t.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[80%] ${t.sender === 'user' ? 'bg-blue-600/15 text-blue-100 border border-blue-500/20' : 'bg-white/5 text-gray-300'}`}>
                    <span className="font-semibold block text-[10px] text-gray-400 mb-0.5">{t.sender === 'user' ? 'User' : 'Orby OS'}</span>
                    <span>{t.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
