import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Palette, Save, Wand2, Share2, Users, Undo2, Redo2, Box, Eye, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { GoogleGenAI, Type } from "@google/genai";
import confetti from 'canvas-confetti';
import { v4 as uuidv4 } from 'uuid';
import { ShoeConfig } from '../types';
import Shoe3D from './Shoe3D';

const DEFAULT_CONFIG: ShoeConfig = {
  sole: '#f3f4f6',
  body: '#ffffff',
  laces: '#1f2937',
  tongue: '#ffffff',
  lining: '#e5e7eb',
  logo: '#000000',
  textures: {
    sole: 'smooth',
    body: 'smooth',
    laces: 'woven',
    tongue: 'smooth',
    lining: 'smooth',
    logo: 'smooth',
  }
};

const TEXTURES = ['smooth', 'matte', 'glossy', 'metallic', 'woven', 'patterned'];

export default function ShoeCustomizer() {
  const [user] = useAuthState(auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionId = searchParams.get('session');
  
  const [config, setConfig] = useState<ShoeConfig>(DEFAULT_CONFIG);
  const [activePart, setActivePart] = useState<keyof ShoeConfig>('body');
  const [activeTab, setActiveTab] = useState<'color' | 'texture'>('color');
  const [isSaving, setIsSaving] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [designName, setDesignName] = useState('UNNAMED_SILHOUETTE_01');
  const [tags, setTags] = useState('');
  const [theme, setTheme] = useState<string>('');
  const [wireframe, setWireframe] = useState(false);
  const [cameraView, setCameraView] = useState('iso');
  
  const isRemoteUpdate = useRef(false);
  const historyRef = useRef<ShoeConfig[]>([DEFAULT_CONFIG]);
  const historyIndexRef = useRef<number>(0);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const updateHistoryState = () => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  };

  const colors = [
    '#ffffff', '#000000', '#ef4444', '#f97316', '#f59e0b', '#10b981', 
    '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#71717a', '#d4d4d8'
  ];

  useEffect(() => {
    if (!sessionId) return;
    const unsub = onSnapshot(doc(db, 'sessions', sessionId), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.config) {
          isRemoteUpdate.current = true;
          setConfig(data.config);
          if (data.theme) setTheme(data.theme);
          
          const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
          newHistory.push(data.config);
          historyRef.current = newHistory;
          historyIndexRef.current = newHistory.length - 1;
          updateHistoryState();
        }
      }
    });
    return () => unsub();
  }, [sessionId]);

  const updateConfig = async (newConfig: ShoeConfig, newTheme?: string, isUndoRedo = false) => {
    setConfig(newConfig);
    if (newTheme) setTheme(newTheme);
    
    if (!isUndoRedo && !isRemoteUpdate.current) {
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      newHistory.push(newConfig);
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
      updateHistoryState();
    }

    if (sessionId && !isRemoteUpdate.current) {
      try {
        await setDoc(doc(db, 'sessions', sessionId), { 
          config: newConfig,
          theme: newTheme || theme,
          updatedAt: serverTimestamp() 
        }, { merge: true });
      } catch (err) {
        console.error("Failed to sync session:", err);
      }
    }
    isRemoteUpdate.current = false;
  };

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const previousConfig = historyRef.current[historyIndexRef.current];
      updateConfig(previousConfig, undefined, true);
      updateHistoryState();
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const nextConfig = historyRef.current[historyIndexRef.current];
      updateConfig(nextConfig, undefined, true);
      updateHistoryState();
    }
  };

  const undoRef = useRef(handleUndo);
  const redoRef = useRef(handleRedo);

  useEffect(() => {
    undoRef.current = handleUndo;
    redoRef.current = handleRedo;
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redoRef.current();
        } else {
          undoRef.current();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redoRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleColorSelect = (color: string) => {
    updateConfig({ ...config, [activePart]: color });
  };

  const handleTextureSelect = (texture: string) => {
    updateConfig({
      ...config,
      textures: {
        ...(config.textures || {}),
        [activePart]: texture
      }
    });
  };

  const handleStartCollaboration = () => {
    if (!sessionId) {
      const newSessionId = uuidv4();
      setSearchParams({ session: newSessionId });
      setDoc(doc(db, 'sessions', newSessionId), {
        config,
        theme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    navigator.clipboard.writeText(window.location.href);
    alert('Collaboration link copied to clipboard!');
  };

  const handleSaveClick = () => {
    if (!user) {
      alert('Please sign in to archive your design.');
      return;
    }
    setShowSaveDialog(true);
  };

  const confirmSave = async () => {
    setIsSaving(true);
    try {
      const canvas = document.getElementById('shoe-canvas') as HTMLCanvasElement;
      const previewUrl = canvas ? canvas.toDataURL('image/png') : '';
      
      const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);

      await addDoc(collection(db, 'designs'), {
        ownerId: user?.uid,
        name: designName,
        config,
        previewUrl,
        tags: tagArray,
        theme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      setShowSaveDialog(false);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#000000', '#ffffff', '#6366f1']
      });
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAISuggest = async () => {
    setIsSuggesting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Suggest a vibrant and modern color palette and theme for a sneaker. Return a JSON object with 'theme' (string, e.g., 'Retro', 'Futuristic', 'Athletic', 'Minimalist') and 'palette' (object with keys: sole, body, laces, tongue, lining, logo, each a hex color).",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              theme: { type: Type.STRING },
              palette: {
                type: Type.OBJECT,
                properties: {
                  sole: { type: Type.STRING },
                  body: { type: Type.STRING },
                  laces: { type: Type.STRING },
                  tongue: { type: Type.STRING },
                  lining: { type: Type.STRING },
                  logo: { type: Type.STRING },
                },
                required: ["sole", "body", "laces", "tongue", "lining", "logo"]
              }
            },
            required: ["theme", "palette"]
          }
        }
      });

      const result = JSON.parse(response.text);
      updateConfig({ ...config, ...result.palette }, result.theme);
    } catch (error) {
      console.error('AI Suggestion failed:', error);
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-[#FDFCF9] dark:bg-[#0A0A0A] text-black dark:text-white flex flex-col lg:flex-row overflow-hidden transition-colors">
      {/* Left: Specialist Controls */}
      <div className="w-full lg:w-[400px] bg-white dark:bg-[#141414] border-r border-black/5 dark:border-white/5 p-8 overflow-y-auto flex flex-col z-10 transition-colors">
        <div className="flex-1 space-y-12">
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">Design Identifier</label>
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  <button onClick={handleUndo} disabled={!canUndo} className="text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white disabled:opacity-30 transition-colors" title="Undo (Ctrl+Z)"><Undo2 className="w-4 h-4" /></button>
                  <button onClick={handleRedo} disabled={!canRedo} className="text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white disabled:opacity-30 transition-colors" title="Redo (Ctrl+Y)"><Redo2 className="w-4 h-4" /></button>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-600">v3.0.0</span>
              </div>
            </div>
            <div className="text-3xl font-black tracking-tighter border-b border-black/10 dark:border-white/10 py-2 uppercase truncate">
              {designName}
            </div>
            {theme && (
              <div className="inline-block px-3 py-1 bg-indigo-600/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full mt-2 border border-indigo-500/30">
                Theme: {theme}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">Component Selection</label>
            <div className="grid grid-cols-2 gap-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              {Object.keys(DEFAULT_CONFIG).filter(k => k !== 'textures' && k !== 'pattern').map((part) => (
                <button
                  key={part}
                  onClick={() => setActivePart(part as keyof ShoeConfig)}
                  className={`px-4 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${
                    activePart === part ? 'bg-black dark:bg-white text-white dark:text-black' : 'bg-white dark:bg-[#141414] text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {part}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-black/10 dark:border-white/10 pb-4">
              <div className="flex space-x-4">
                <button 
                  onClick={() => setActiveTab('color')}
                  className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${activeTab === 'color' ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400'}`}
                >
                  Color
                </button>
                <button 
                  onClick={() => setActiveTab('texture')}
                  className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${activeTab === 'texture' ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400'}`}
                >
                  Material
                </button>
              </div>
              {activeTab === 'color' ? (
                <div className="w-4 h-4 rounded-full border border-black/20 dark:border-white/20" style={{ backgroundColor: config[activePart] as string }} />
              ) : (
                <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase">{config.textures?.[activePart] || 'smooth'}</div>
              )}
            </div>

            {activeTab === 'color' ? (
              <div className="grid grid-cols-6 gap-4">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorSelect(color)}
                    className={`aspect-square rounded-full border-2 transition-all ${
                      config[activePart] === color ? 'border-white scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {TEXTURES.map((tex) => (
                  <button
                    key={tex}
                    onClick={() => handleTextureSelect(tex)}
                    className={`py-3 text-[10px] font-black uppercase tracking-widest rounded-lg border transition-all ${
                      config.textures?.[activePart] === tex ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white' : 'bg-transparent text-zinc-400 dark:text-zinc-500 border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {tex}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-12 space-y-4">
          <button
            onClick={handleStartCollaboration}
            className="w-full flex items-center justify-between px-6 py-4 bg-transparent border border-black/10 dark:border-white/10 text-black dark:text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-black/5 dark:hover:bg-white/5 transition-all group"
          >
            <div className="flex items-center space-x-3">
              <Users className="w-4 h-4 text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
              <span>{sessionId ? 'Copy Session Link' : 'Start Co-Op Session'}</span>
            </div>
            {sessionId && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
          </button>

          <button
            onClick={handleAISuggest}
            disabled={isSuggesting}
            className="w-full flex items-center justify-between px-6 py-5 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-black dark:text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-black/10 dark:hover:bg-white/10 transition-all disabled:opacity-50 group"
          >
            <div className="flex items-center space-x-3">
              <Wand2 className={`w-4 h-4 ${isSuggesting ? 'animate-spin' : ''}`} />
              <span>{isSuggesting ? 'Processing...' : 'Generative Suggestion'}</span>
            </div>
            <span className="text-zinc-400 dark:text-zinc-600 font-mono">CMD+G</span>
          </button>
          <button
            onClick={handleSaveClick}
            className="w-full flex items-center justify-center space-x-3 py-5 bg-black dark:bg-white text-white dark:text-black rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Commit to Archive</span>
          </button>
        </div>
      </div>

      {/* Right: Technical Stage */}
      <div className="flex-1 flex items-center justify-center bg-[#F5F5F0] dark:bg-[#0A0A0A] relative overflow-hidden h-[calc(100vh-80px)] lg:h-auto transition-colors">
        {/* Technical Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          <div className="absolute top-1/2 left-0 w-full h-px bg-black/5 dark:bg-white/5" />
          <div className="absolute top-0 left-1/2 w-px h-full bg-black/5 dark:bg-white/5" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-full h-full z-10"
        >
          {/* Technical Labels */}
          <div className="absolute top-8 left-8 text-[10px] font-mono text-zinc-700 space-y-1 pointer-events-none">
            <div>ENGINE: THREE.JS</div>
            <div>RENDER: WEBGL2</div>
            <div>SHADOWS: PCF_SOFT</div>
          </div>
          <div className="absolute bottom-8 right-8 text-[10px] font-mono text-zinc-700 text-right space-y-1 pointer-events-none">
            <div>INTERACTION: ORBIT</div>
            <div>FOV: 45.00°</div>
            <div>ENV: STUDIO</div>
          </div>

          <div className="w-full h-full cursor-move">
            <Shoe3D config={config} wireframe={wireframe} view={cameraView} />
          </div>

          {/* Viewport Controls */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-4 pointer-events-none">
            <div className="flex items-center space-x-2 bg-white/80 dark:bg-[#141414]/80 backdrop-blur-md border border-black/10 dark:border-white/10 p-2 rounded-2xl pointer-events-auto shadow-2xl transition-colors">
              {['iso', 'front', 'back', 'side', 'top', 'bottom'].map((view) => (
                <button
                  key={view}
                  onClick={() => setCameraView(view)}
                  className={`px-3 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                    cameraView === view ? 'bg-black dark:bg-white text-white dark:text-black' : 'text-zinc-500 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  {view}
                </button>
              ))}
              <div className="w-px h-4 bg-black/10 dark:bg-white/10 mx-2" />
              <button
                onClick={() => setWireframe(!wireframe)}
                className={`p-2 rounded-xl transition-all ${
                  wireframe ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`}
                title="Toggle Wireframe"
              >
                <Box className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live 3D Render Active</span>
              </div>
              <div className="h-4 w-px bg-black/10 dark:bg-white/10" />
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-600">
                Drag to Rotate • Scroll to Zoom
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Save Dialog Modal */}
      <AnimatePresence>
        {showSaveDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/90 dark:bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-colors"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-[#141414] border border-black/10 dark:border-white/10 p-8 rounded-3xl w-full max-w-md space-y-8 shadow-2xl transition-colors"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-black uppercase tracking-tighter text-black dark:text-white">Archive Design</h2>
                <p className="text-xs text-zinc-500 font-mono">Finalize metadata before committing to the database.</p>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">Design Name</label>
                  <input
                    type="text"
                    value={designName}
                    onChange={(e) => setDesignName(e.target.value)}
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl p-4 text-black dark:text-white focus:border-black/30 dark:focus:border-white/30 focus:bg-black/10 dark:focus:bg-white/10 transition-all outline-none font-black uppercase tracking-wider"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">Tags / Keywords</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g., retro, running, summer"
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl p-4 text-black dark:text-white focus:border-black/30 dark:focus:border-white/30 focus:bg-black/10 dark:focus:bg-white/10 transition-all outline-none font-mono text-sm"
                  />
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-600 font-mono">Comma separated. Improves discoverability in the marketplace.</p>
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <button 
                  onClick={() => setShowSaveDialog(false)} 
                  className="flex-1 py-4 border border-black/10 dark:border-white/10 rounded-xl font-black uppercase tracking-widest text-[10px] text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmSave} 
                  disabled={isSaving} 
                  className="flex-1 py-4 bg-black dark:bg-white text-white dark:text-black rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Committing...' : 'Confirm & Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
