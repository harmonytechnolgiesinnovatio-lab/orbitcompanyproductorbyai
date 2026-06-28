import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" }));
const PORT = 3000;

// Lazy initialize Gemini client to prevent startup crashes when API key is missing
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// 1. CHAT ENDPOINT: Handles real Gemini API calls or smart simulated chat
app.post("/api/chat", async (req, res) => {
  const { messages, model } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const client = getGeminiClient();
  const selectedModel = model || "gemini-3.5-flash";

  // Formulate prompt with system instruction
  const systemInstruction = `You are Orby AI (by Orbit AI), the world's most advanced AI Operating System.
You are professional, incredibly smart, helpful, and highly competent.
Structure your answers with clean markdown. Whenever presenting comparison data, list it in markdown Tables.
If the user asks for analysis of metrics, include a structured code block that describes charts or tables.
Be human-centric and concise. Maintain context of their workspace.`;

  try {
    if (client) {
      // Map frontend messages format to standard Gemini parts
      const contents = messages.map(msg => ({
        role: msg.role === "assistant" ? "model" as const : "user" as const,
        parts: [{ text: msg.content }]
      }));

      const response = await client.models.generateContent({
        model: selectedModel,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
        },
      });

      const textOutput = response.text || "No response generated.";
      return res.json({ content: textOutput, modelUsed: selectedModel });
    } else {
      // High-quality smart simulated response when API key is not present
      const lastMessage = messages[messages.length - 1]?.content || "";
      let simulatedResponse = "";

      if (lastMessage.toLowerCase().includes("chart") || lastMessage.toLowerCase().includes("graph")) {
        simulatedResponse = `Here is the visual analytics report for your project usage. I've compiled this dynamic workspace telemetry:

| Workspace Module | Active Sessions | GPU/TPU Seconds | Error Rate |
| :--- | :---: | :---: | :---: |
| Chat Operating System | 1,248 | 4,120s | 0.02% |
| App Builder Engine | 480 | 18,940s | 0.12% |
| Custom GPT Store | 184 | 1,200s | 0.00% |
| Voice Synthesizer | 95 | 3,110s | 0.05% |

We can visualize this with a **Bar Chart** depicting computational load across different periods. (You can also use the **Analytics** workspace tab in the sidebar to view full live-rendered Recharts!). Let me know if you would like me to adjust the resources allocated to any of these modules.`;
      } else if (lastMessage.toLowerCase().includes("hello") || lastMessage.toLowerCase().includes("hi")) {
        simulatedResponse = `Hello! Welcome to **Orby AI**, your state-of-the-art AI Operating System. 

I'm ready to assist you across all available core interfaces:
- **AI Chat Operating System**: Ask me anything, generate charts, tables, and organize topics.
- **AI App Builder**: Generate and live-preview full, interactive web applications instantly.
- **Text-to-Image Studio**: Refine, upscale, and edit visuals.
- **Custom GPT Workspace**: Configure and publish custom agents with tailored logic.
- **RAG Knowledge Base**: Upload documentation, index content, and run semantic queries.

*Note: Since the backend is running in offline preview mode (no GEMINI_API_KEY detected in Secrets), I am running on Orby-Local-Edge architecture. To activate full generative capabilities, connect your API key via the **Secrets panel**!*`;
      } else {
        simulatedResponse = `### Orby OS edge-computation feedback:

I've processed your query: "${lastMessage}" with our local edge compiler.

Here is a quick structured breakdown to help you move forward:
1. **Context Analysis**: The query relates to general workflow automation.
2. **Dynamic Automation Idea**:
   - You can integrate this with the **Integrations panel** in your left-hand rail to sync Notion and Google Drive.
   - You can write an automated agent in the **GPT Builder** tab to periodically trigger alerts.

Would you like me to construct a custom web app for this? If so, head over to the **AI App Builder** tab and let's run a compile!`;
      }

      return res.json({ content: simulatedResponse, modelUsed: "Orby-Local-Edge-v4" });
    }
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    return res.status(500).json({ error: error.message || "Failed to contact AI service" });
  }
});

// 2. WEB APP GENERATION ENDPOINT: Generates custom HTML/CSS/JS with real schema guarantees
app.post("/api/app-builder/generate", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "App specification prompt is required." });
  }

  const client = getGeminiClient();

  try {
    if (client) {
      const systemInstruction = `You are an elite expert software engineer.
You generate standalone, beautiful, single-page web applications with inline CSS and highly interactive JavaScript.
The code must be production-ready, interactive, and completely functional. Do not include external assets unless from standard reliable CDN (like Tailwind, Lucide Icons, or Google Fonts).
You must output a JSON object containing the application metadata and complete code files.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create a fully interactive web application based on this user prompt: "${prompt}"`,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: {
                type: Type.STRING,
                description: "Short literal name of the web app"
              },
              description: {
                type: Type.STRING,
                description: "One-sentence elegant description of what the app does"
              },
              html: {
                type: Type.STRING,
                description: "The complete HTML index content including beautiful Tailwind styling and interactive embedded script"
              },
              css: {
                type: Type.STRING,
                description: "Any extra custom CSS variables or overrides (optional)"
              },
              js: {
                type: Type.STRING,
                description: "Any standalone JavaScript utility script (optional)"
              }
            },
            required: ["name", "description", "html"]
          }
        }
      });

      const responseText = response.text || "{}";
      const appData = JSON.parse(responseText.trim());
      return res.json(appData);
    } else {
      // Incredibly polished mock applications that are instantly playable when offline!
      let mockName = "Interactive Physics Playground";
      let mockDesc = "A glassmorphism real-time canvas simulating gravity, particle collisions, and friction controls.";
      let mockHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Physics Playground</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      body { background: radial-gradient(circle at 50% 50%, #0B1121 0%, #030712 100%); color: #F3F4F6; }
    </style>
</head>
<body class="p-6 flex flex-col items-center justify-center min-h-screen">
    <div class="w-full max-w-3xl p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col gap-4">
        <div class="flex justify-between items-center border-b border-white/5 pb-4">
            <div>
                <h1 class="text-2xl font-bold text-blue-400 font-serif">Vector Dynamics v1.0</h1>
                <p class="text-xs text-gray-400">Interactive Canvas Simulation with real-time controls</p>
            </div>
            <button id="reset-btn" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-semibold shadow-lg transition-all active:scale-95">Reset Simulation</button>
        </div>

        <div class="relative w-full aspect-video bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
            <canvas id="physics-canvas" class="w-full h-full block"></canvas>
            <div id="telemetry" class="absolute top-3 left-3 bg-black/60 backdrop-blur-md border border-white/10 p-3 rounded-xl text-[10px] font-mono flex flex-col gap-1 text-blue-300">
                <div>FPS: <span id="fps-val">60</span></div>
                <div>Particles: <span id="particle-count">25</span></div>
                <div>Gravity: <span id="gravity-val">0.2</span> m/s²</div>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/5 p-4 rounded-2xl text-xs">
            <div class="flex flex-col gap-2">
                <label class="text-gray-400 font-medium">Gravity Constant</label>
                <input id="gravity-slider" type="range" min="0" max="100" value="20" class="w-full accent-blue-500">
            </div>
            <div class="flex flex-col gap-2">
                <label class="text-gray-400 font-medium">Elasticity (Bounciness)</label>
                <input id="bounce-slider" type="range" min="10" max="100" value="80" class="w-full accent-blue-500">
            </div>
            <div class="flex flex-col gap-2">
                <label class="text-gray-400 font-medium">Particle Color Theme</label>
                <select id="theme-select" class="bg-slate-900 border border-white/10 rounded-lg p-1 w-full text-white">
                    <option value="cyan">Cyberpunk Cyan</option>
                    <option value="magenta">Neon Pink</option>
                    <option value="emerald">Emerald Forest</option>
                </select>
            </div>
        </div>
    </div>

    <script>
      const canvas = document.getElementById('physics-canvas');
      const ctx = canvas.getContext('2d');
      const resetBtn = document.getElementById('reset-btn');
      const gravitySlider = document.getElementById('gravity-slider');
      const bounceSlider = document.getElementById('bounce-slider');
      const themeSelect = document.getElementById('theme-select');
      const fpsVal = document.getElementById('fps-val');
      const gravityValText = document.getElementById('gravity-val');

      let gravity = 0.2;
      let bounce = 0.8;
      let theme = 'cyan';
      let particles = [];

      function resize() {
          canvas.width = canvas.offsetWidth;
          canvas.height = canvas.offsetHeight;
      }
      window.addEventListener('resize', resize);
      resize();

      class Particle {
          constructor(x, y) {
              this.x = x;
              this.y = y;
              this.vx = (Math.random() - 0.5) * 8;
              this.vy = (Math.random() - 0.5) * 8;
              this.r = Math.random() * 12 + 6;
              this.color = this.getRandomColor();
          }

          getRandomColor() {
              if (theme === 'cyan') return \`hsl(\${180 + Math.random() * 40}, 100%, 60%)\`;
              if (theme === 'magenta') return \`hsl(\${320 + Math.random() * 40}, 100%, 65%)\`;
              return \`hsl(\${120 + Math.random() * 40}, 100%, 60%)\`;
          }

          update() {
              this.vy += gravity;
              this.x += this.vx;
              this.y += this.vy;

              if (this.x + this.r > canvas.width) {
                  this.x = canvas.width - this.r;
                  this.vx *= -bounce;
              } else if (this.x - this.r < 0) {
                  this.x = this.r;
                  this.vx *= -bounce;
              }

              if (this.y + this.r > canvas.height) {
                  this.y = canvas.height - this.r;
                  this.vy *= -bounce;
              } else if (this.y - this.r < 0) {
                  this.y = this.r;
                  this.vy *= -bounce;
              }
          }

          draw() {
              ctx.beginPath();
              ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
              ctx.fillStyle = this.color;
              ctx.shadowBlur = 10;
              ctx.shadowColor = this.color;
              ctx.fill();
              ctx.shadowBlur = 0;
          }
      }

      function init() {
          particles = [];
          for (let i = 0; i < 25; i++) {
              particles.push(new Particle(Math.random() * canvas.width, Math.random() * (canvas.height / 2)));
          }
      }

      function animate() {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          particles.forEach(p => {
              p.update();
              p.draw();
          });
          requestAnimationFrame(animate);
      }

      gravitySlider.addEventListener('input', (e) => {
          gravity = parseFloat(e.target.value) / 100;
          gravityValText.textContent = gravity.toFixed(2);
      });

      bounceSlider.addEventListener('input', (e) => {
          bounce = parseFloat(e.target.value) / 100;
      });

      themeSelect.addEventListener('change', (e) => {
          theme = e.target.value;
          particles.forEach(p => p.color = p.getRandomColor());
      });

      resetBtn.addEventListener('click', init);

      init();
      animate();
    </script>
</body>
</html>
      `;

      if (prompt.toLowerCase().includes("timer") || prompt.toLowerCase().includes("clock")) {
        mockName = "Neon Quantum Pomodoro";
        mockDesc = "A modern cyberpunk productivity dashboard with focused sound nodes and customizable work cycles.";
        mockHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Neon Pomodoro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      body { background: #070B19; font-family: system-ui, sans-serif; }
    </style>
</head>
<body class="flex items-center justify-center min-h-screen text-slate-100 p-4">
    <div class="w-full max-w-md p-8 rounded-3xl bg-slate-900/60 border border-indigo-500/20 backdrop-blur-xl text-center shadow-2xl shadow-indigo-500/5">
        <h1 class="text-xl font-bold tracking-wider text-indigo-400 mb-6 uppercase">Quantum Pomodoro</h1>
        
        <div class="relative w-48 h-48 mx-auto mb-8 flex items-center justify-center">
            <svg class="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="rgba(99, 102, 241, 0.1)" stroke-width="4" fill="transparent"/>
                <circle id="progress-ring" cx="96" cy="96" r="88" stroke="#6366f1" stroke-width="4" fill="transparent" stroke-dasharray="552" stroke-dashoffset="0" stroke-linecap="round" class="transition-all duration-1000"/>
            </svg>
            <div class="text-4xl font-bold font-mono tracking-tight" id="timer-display">25:00</div>
        </div>

        <div class="flex gap-4 justify-center mb-8">
            <button id="start-btn" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-semibold transition-all">Start Focus</button>
            <button id="pause-btn" class="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-semibold transition-all">Pause</button>
        </div>

        <div class="flex justify-around text-xs text-slate-400 border-t border-slate-800 pt-6">
            <div>
                <div class="text-slate-500">Completed</div>
                <div class="text-base font-bold text-indigo-300 mt-1" id="completed-count">0</div>
            </div>
            <div>
                <div class="text-slate-500">Current Task</div>
                <div class="text-base font-bold text-emerald-400 mt-1">Core Refactoring</div>
            </div>
        </div>
    </div>

    <script>
        const ring = document.getElementById('progress-ring');
        const display = document.getElementById('timer-display');
        const startBtn = document.getElementById('start-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const completedDisplay = document.getElementById('completed-count');

        let duration = 25 * 60;
        let timeLeft = duration;
        let timer = null;
        let completed = 0;

        function updateRing() {
            const pct = timeLeft / duration;
            const offset = 552 * (1 - pct);
            ring.style.strokeDashoffset = offset;
        }

        function formatTime(s) {
            const m = Math.floor(s / 60);
            const sec = s % 60;
            return \`\${m.toString().padStart(2, '0')}:\${sec.toString().padStart(2, '0')}\`;
        }

        function tick() {
            if (timeLeft <= 0) {
                clearInterval(timer);
                timer = null;
                completed++;
                completedDisplay.textContent = completed;
                alert('Session complete! Take a break.');
                timeLeft = duration;
                updateRing();
                display.textContent = formatTime(timeLeft);
                return;
            }
            timeLeft--;
            display.textContent = formatTime(timeLeft);
            updateRing();
        }

        startBtn.addEventListener('click', () => {
            if (timer) return;
            timer = setInterval(tick, 1000);
        });

        pauseBtn.addEventListener('click', () => {
            clearInterval(timer);
            timer = null;
        });
    </script>
</body>
</html>
        `;
      }

      return res.json({
        name: mockName,
        description: mockDesc,
        html: mockHtml
      });
    }
  } catch (error: any) {
    console.error("App Builder API Error:", error);
    return res.status(500).json({ error: error.message || "App generation failed" });
  }
});

// 3. IMAGE GENERATION ENDPOINT: Proxies to nano-banana image generation or beautiful fallbacks
app.post("/api/generate-image", async (req, res) => {
  const { prompt, aspectRatio } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  const client = getGeminiClient();

  try {
    if (client) {
      // Use the standard model alias recommended in the skill
      const model = "gemini-2.5-flash-image";
      const response = await client.models.generateContent({
        model: model,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio || "1:1"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          return res.json({ imageUrl: `data:image/png;base64,${base64}` });
        }
      }
    }

    // High fidelity beautiful gradient SVG generator fallback for seamless premium operation
    const randomSeed = Math.floor(Math.random() * 360);
    const mockSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="100%" height="100%">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${randomSeed}, 85%, 35%)" />
      <stop offset="50%" stop-color="hsl(${(randomSeed + 120) % 360}, 80%, 45%)" />
      <stop offset="100%" stop-color="hsl(${(randomSeed + 240) % 360}, 90%, 20%)" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#gradient)" />
  <circle cx="400" cy="400" r="280" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2" />
  <circle cx="400" cy="400" r="180" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4" stroke-dasharray="10 15" />
  <circle cx="400" cy="400" r="240" fill="url(#glow)" />
  
  <text x="50%" y="46%" font-family="'Space Grotesk', system-ui, sans-serif" font-size="28" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="4">ORBY CREATIVE STUDIO</text>
  <text x="50%" y="52%" font-family="system-ui, sans-serif" font-size="14" fill="rgba(255,255,255,0.7)" text-anchor="middle">Generated via Local Diffusion Engine</text>
  <rect x="150" y="560" width="500" height="40" rx="10" fill="rgba(0,0,0,0.4)" backdrop-filter="blur(10px)" />
  <text x="50%" y="584" font-family="'JetBrains Mono', monospace" font-size="10" fill="rgba(255,255,255,0.9)" text-anchor="middle">"${prompt.length > 55 ? prompt.slice(0, 55) + '...' : prompt}"</text>
</svg>
    `;
    const base64EncodedSvg = Buffer.from(mockSvg).toString("base64");
    const generatedUrl = `data:image/svg+xml;base64,${base64EncodedSvg}`;

    return res.json({ imageUrl: generatedUrl, isMock: true });
  } catch (error: any) {
    console.error("Image Generation API Error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate image" });
  }
});

// --- VERSION CONTROL SYSTEM (VCS) ENDPOINTS ---
import fs from "fs";

const VCS_DB_FILE = path.join(process.cwd(), "db-vcs.json");

// Helper function to read VCS database
function readVcsDb() {
  try {
    if (fs.existsSync(VCS_DB_FILE)) {
      const data = fs.readFileSync(VCS_DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading VCS DB:", err);
  }

  // Prepopulate with a rich seed dataset for custom GPTs and generated apps
  const seedDb = {
    commits: [
      {
        id: "c7a8b2d",
        targetId: "gpt-sysops",
        targetType: "gpt",
        message: "Initial commit of SysOps Kubernetes Architect template",
        branch: "main",
        tag: "v1.0.0",
        snapshot: {
          id: "gpt-sysops",
          name: "SysOps Kubernetes Architect",
          description: "Expert DevOps agent specializing in configuring highly scalable clusters, Helm, and docker overlays.",
          instructions: "You are a veteran Cloud Infrastructure Engineer. Your feedback is strict, secure, and focused on production uptime. Provide YAML code blocks with best practices.",
          tools: { webSearch: true, codeInterpreter: true, imageGeneration: false, knowledgeRAG: true },
          avatar: "☁️",
          isPublished: true,
          author: "Orbit AI",
          category: "coding"
        },
        author: "Sarah Jenkins",
        timestamp: "2026-06-15T10:00:00.000Z"
      },
      {
        id: "d9e8f4c",
        targetId: "gpt-sysops",
        targetType: "gpt",
        message: "Optimized cluster diagnostics instructions and armed helmet variables",
        branch: "main",
        tag: "v1.1.0",
        snapshot: {
          id: "gpt-sysops",
          name: "SysOps Kubernetes Architect v1.1",
          description: "Expert DevOps agent specializing in configuring highly scalable clusters, Helm, and docker overlays.",
          instructions: "You are a veteran Cloud Infrastructure Engineer. Your feedback is strict, secure, and focused on production uptime. Provide YAML code blocks with best practices and secure secrets verification.",
          tools: { webSearch: true, codeInterpreter: true, imageGeneration: false, knowledgeRAG: true },
          avatar: "☁️",
          isPublished: true,
          author: "Orbit AI",
          category: "coding"
        },
        author: "Prabhat Chaudhary",
        timestamp: "2026-06-20T14:30:00.000Z"
      },
      {
        id: "a1b2c3d",
        targetId: "gpt-marketing",
        targetType: "gpt",
        message: "Initial design of Viral Copywriter model constraints",
        branch: "main",
        tag: "v1.0.0",
        snapshot: {
          id: "gpt-marketing",
          name: "Viral Copywriter v2",
          description: "Creates disruptive branding assets, high-conversion email sequences, and copy frameworks.",
          instructions: "You are an award-winning creative copywriter. Your style is punchy, high-impact, engaging, and modern. Optimize for conversion and click-through rates.",
          tools: { webSearch: true, codeInterpreter: false, imageGeneration: true, knowledgeRAG: false },
          avatar: "🔥",
          isPublished: true,
          author: "Marketing Team",
          category: "writing"
        },
        author: "Sarah Jenkins",
        timestamp: "2026-06-18T09:15:00.000Z"
      },
      {
        id: "f3e2d1c",
        targetId: "initial-physics-app",
        targetType: "app",
        message: "Initial physics playground compilation with canvas boundaries",
        branch: "main",
        tag: "v1.0.0",
        snapshot: {
          id: "initial-physics-app",
          name: "Interactive Physics Playground",
          description: "A glassmorphism real-time canvas simulating gravity, particle collisions, and friction controls.",
          html: `<!DOCTYPE html>\n<html>\n<head>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-white flex flex-col items-center justify-center min-h-screen p-4">\n  <div class="p-6 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">\n    <h1 class="text-xl font-bold font-serif text-blue-400">Physics Playground</h1>\n    <canvas id="cv" class="w-64 h-64 bg-black/40 rounded-xl my-4"></canvas>\n    <button onclick="rst()" class="px-4 py-1.5 bg-blue-600 rounded-lg text-xs">Reset</button>\n  </div>\n  <script>\n    const c = document.getElementById('cv');\n    const ctx = c.getContext('2d');\n    let y = 30, vy = 2;\n    function draw() {\n      ctx.clearRect(0,0,300,300);\n      ctx.beginPath();\n      ctx.arc(100, y, 15, 0, Math.PI*2);\n      ctx.fillStyle = '#3b82f6';\n      ctx.fill();\n      y += vy;\n      if (y > 135 || y < 15) vy = -vy;\n      requestAnimationFrame(draw);\n    }\n    function rst() { y = 30; vy = 2; }\n    draw();\n  </script>\n</body>\n</html>`,
          createdAt: "2026-06-15T11:00:00.000Z",
          icon: "atom"
        },
        author: "Marcus Vance",
        timestamp: "2026-06-15T11:00:00.000Z"
      }
    ],
    branches: [
      { id: "b1", name: "main", targetId: "gpt-sysops", targetType: "gpt", createdAt: "2026-06-15T10:00:00.000Z" },
      { id: "b2", name: "dev", targetId: "gpt-sysops", targetType: "gpt", createdAt: "2026-06-21T08:00:00.000Z" },
      { id: "b3", name: "main", targetId: "gpt-marketing", targetType: "gpt", createdAt: "2026-06-18T09:15:00.000Z" },
      { id: "b4", name: "main", targetId: "initial-physics-app", targetType: "app", createdAt: "2026-06-15T11:00:00.000Z" }
    ],
    tags: [
      { id: "t1", name: "v1.0.0", targetId: "gpt-sysops", targetType: "gpt", commitId: "c7a8b2d", createdAt: "2026-06-15T10:05:00.000Z" },
      { id: "t2", name: "v1.1.0", targetId: "gpt-sysops", targetType: "gpt", commitId: "d9e8f4c", createdAt: "2026-06-20T14:35:00.000Z" },
      { id: "t3", name: "v1.0.0", targetId: "gpt-marketing", targetType: "gpt", commitId: "a1b2c3d", createdAt: "2026-06-18T09:20:00.000Z" },
      { id: "t4", name: "v1.0.0", targetId: "initial-physics-app", targetType: "app", commitId: "f3e2d1c", createdAt: "2026-06-15T11:05:00.000Z" }
    ]
  };

  try {
    fs.writeFileSync(VCS_DB_FILE, JSON.stringify(seedDb, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing seed VCS DB:", err);
  }
  return seedDb;
}

function writeVcsDb(data: any) {
  try {
    fs.writeFileSync(VCS_DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing VCS DB:", err);
  }
}

// 4. GET ALL VCS COMMITS
app.get("/api/vcs/commits", (req, res) => {
  const { targetId, targetType } = req.query;
  const db = readVcsDb();
  let filtered = db.commits;
  if (targetId) {
    filtered = filtered.filter((c: any) => c.targetId === targetId);
  }
  if (targetType) {
    filtered = filtered.filter((c: any) => c.targetType === targetType);
  }
  // Sort commits descending by timestamp
  filtered.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return res.json(filtered);
});

// 5. POST NEW COMMIT
app.post("/api/vcs/commit", (req, res) => {
  const { targetId, targetType, message, branch, snapshot, author, tag } = req.body;
  if (!targetId || !targetType || !message || !branch || !snapshot) {
    return res.status(400).json({ error: "Missing required commit parameters." });
  }

  const db = readVcsDb();
  
  // Make sure standard branches are initialized
  const branchesExist = db.branches.some((b: any) => b.targetId === targetId && b.name === branch);
  if (!branchesExist) {
    db.branches.push({
      id: `b-${Date.now()}`,
      name: branch,
      targetId,
      targetType,
      createdAt: new Date().toISOString()
    });
  }

  const commitId = Math.random().toString(16).substring(2, 9);
  const newCommit = {
    id: commitId,
    targetId,
    targetType,
    message,
    branch,
    tag: tag || undefined,
    snapshot,
    author: author || "Prabhat Chaudhary",
    timestamp: new Date().toISOString()
  };

  db.commits.push(newCommit);

  if (tag) {
    // Remove duplicate tags if exist
    db.tags = db.tags.filter((t: any) => !(t.targetId === targetId && t.name === tag));
    db.tags.push({
      id: `t-${Date.now()}`,
      name: tag,
      targetId,
      targetType,
      commitId,
      createdAt: new Date().toISOString()
    });
  }

  writeVcsDb(db);
  return res.json(newCommit);
});

// 6. GET ALL BRANCHES
app.get("/api/vcs/branches", (req, res) => {
  const { targetId, targetType } = req.query;
  const db = readVcsDb();
  let filtered = db.branches;
  if (targetId) {
    filtered = filtered.filter((b: any) => b.targetId === targetId);
  }
  if (targetType) {
    filtered = filtered.filter((b: any) => b.targetType === targetType);
  }
  
  // Ensure "main" branch is always present for this targetId
  if (targetId && filtered.length === 0) {
    const defaultBranch = {
      id: `b-main-${Date.now()}`,
      name: "main",
      targetId: targetId as string,
      targetType: (targetType as string) || "gpt",
      createdAt: new Date().toISOString()
    };
    db.branches.push(defaultBranch);
    writeVcsDb(db);
    filtered = [defaultBranch];
  }

  return res.json(filtered);
});

// 7. CREATE A BRANCH
app.post("/api/vcs/branch", (req, res) => {
  const { targetId, targetType, name } = req.body;
  if (!targetId || !targetType || !name) {
    return res.status(400).json({ error: "Missing required branch parameters." });
  }

  const db = readVcsDb();
  const branchExists = db.branches.some((b: any) => b.targetId === targetId && b.name.toLowerCase() === name.toLowerCase());
  if (branchExists) {
    return res.status(400).json({ error: `Branch '${name}' already exists for this target.` });
  }

  const newBranch = {
    id: `b-${Date.now()}`,
    name,
    targetId,
    targetType,
    createdAt: new Date().toISOString()
  };

  db.branches.push(newBranch);
  writeVcsDb(db);
  return res.json(newBranch);
});

// 8. GET ALL TAGS
app.get("/api/vcs/tags", (req, res) => {
  const { targetId, targetType } = req.query;
  const db = readVcsDb();
  let filtered = db.tags;
  if (targetId) {
    filtered = filtered.filter((t: any) => t.targetId === targetId);
  }
  if (targetType) {
    filtered = filtered.filter((t: any) => t.targetType === targetType);
  }
  return res.json(filtered);
});

// 9. CREATE A TAG
app.post("/api/vcs/tag", (req, res) => {
  const { targetId, targetType, name, commitId, description } = req.body;
  if (!targetId || !targetType || !name || !commitId) {
    return res.status(400).json({ error: "Missing required tag parameters." });
  }

  const db = readVcsDb();
  // Add tag to the commit in database
  const commit = db.commits.find((c: any) => c.id === commitId);
  if (!commit) {
    return res.status(404).json({ error: "Target commit not found." });
  }
  commit.tag = name;

  // Remove duplicate tags if exist
  db.tags = db.tags.filter((t: any) => !(t.targetId === targetId && t.name === name));

  const newTag = {
    id: `t-${Date.now()}`,
    name,
    targetId,
    targetType,
    commitId,
    description,
    createdAt: new Date().toISOString()
  };

  db.tags.push(newTag);
  writeVcsDb(db);
  return res.json(newTag);
});

// Setup Vite & static servers
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Orby OS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
