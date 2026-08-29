import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Music, 
  Send, 
  Volume2, 
  Play, 
  Pause, 
  Wind, 
  ShoppingBag, 
  ChevronRight, 
  ExternalLink,
  VolumeX,
  Plus
} from 'lucide-react';
import { Product, CartItem } from '../types';
import { api } from '../services/api';
import { audioSynth, SoundStyle } from '../services/audioSynth';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onAddToast: (type: 'cart' | 'wishlist' | 'compare' | 'info', title: string, description?: string) => void;
}

export const StylistDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onAddToCart,
  onAddToast
}) => {
  const [activeTab, setActiveTab] = useState<'stylist' | 'sensory'>('stylist');
  
  // AI Stylist States
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [themeName, setThemeName] = useState<string | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [isLiveAI, setIsLiveAI] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Pre-configured elegant design prompts
  const PRESET_PROMPTS = [
    { label: "Cozy Coffee Corner", prompt: "Suggest a cozy, elegant morning coffee station layout with ceramic carafes and mugs." },
    { label: "Minimalist Workspace", prompt: "Curate a clean, tactile desktop layout for a creative writer focusing on mechanical keyboards." },
    { label: "Urban Layered Look", prompt: "I need styling and layering advice for an elegant, high-contrast casual outfit." },
    { label: "Zen Desk Setup", prompt: "Recommend an eye-safe, relaxing workspace theme with premium accessories." }
  ];

  // Ambient Audio States
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioStyle, setAudioStyle] = useState<SoundStyle>('zen_garden');
  const [volume, setVolume] = useState(0.2);

  // Breathing Visualizer States
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const breathingTimerRef = useRef<any>(null);

  // Sync Audio plays status on mount/drawer open
  useEffect(() => {
    setIsPlayingAudio(audioSynth.getIsPlaying());
  }, [isOpen]);

  // Breathing Loop Controller
  useEffect(() => {
    if (isBreathingActive) {
      let timeLeft = 4;
      setPhaseSeconds(timeLeft);

      breathingTimerRef.current = setInterval(() => {
        timeLeft -= 1;
        if (timeLeft <= 0) {
          setBreathingPhase(current => {
            switch (current) {
              case 'inhale':
                timeLeft = 4;
                return 'hold';
              case 'hold':
                timeLeft = 4;
                return 'exhale';
              case 'exhale':
                timeLeft = 4;
                return 'rest';
              case 'rest':
              default:
                timeLeft = 4;
                return 'inhale';
            }
          });
        }
        setPhaseSeconds(timeLeft);
      }, 1000);
    } else {
      clearInterval(breathingTimerRef.current);
      setBreathingPhase('inhale');
      setPhaseSeconds(4);
    }

    return () => clearInterval(breathingTimerRef.current);
  }, [isBreathingActive]);

  // Fetch AI styling advice
  const handleGetAdvice = async (textPrompt: string) => {
    if (!textPrompt.trim()) return;
    setLoading(true);
    setError(null);
    setAdvice(null);
    setThemeName(null);
    setRecommendedProducts([]);

    try {
      const res = await api.getStylingRecommendation(textPrompt);
      setAdvice(res.stylingAdvice);
      setThemeName(res.stylingTheme);
      setIsLiveAI(res.isLiveAI);

      // Find actual matching product objects in our catalog
      const matched = products.filter(p => 
        res.recommendedProductIds.includes(p.id) && !p.isDeleted
      );
      setRecommendedProducts(matched);
    } catch (err: any) {
      console.error(err);
      setError("Our stylist engine is resting. Please try again in a few moments.");
    } finally {
      setLoading(false);
    }
  };

  // Sound Synth Handlers
  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      audioSynth.stop();
      setIsPlayingAudio(false);
      onAddToast('info', 'Ambient Sound Paused', 'Aura soundscapes are muted.');
    } else {
      audioSynth.start(audioStyle, volume);
      setIsPlayingAudio(true);
      onAddToast('info', 'Ambient Sound Active', 'Procedural synthesizer is generating soothing harmonies.');
    }
  };

  const handleStyleChange = (style: SoundStyle) => {
    setAudioStyle(style);
    audioSynth.setStyle(style);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    audioSynth.setVolume(val);
  };

  const getPhaseText = () => {
    switch (breathingPhase) {
      case 'inhale': return 'Breathe In';
      case 'hold': return 'Hold & Sense';
      case 'exhale': return 'Slowly Exhale';
      case 'rest': return 'Rest & Clear';
    }
  };

  const getPhaseBg = () => {
    switch (breathingPhase) {
      case 'inhale': return 'bg-teal-500/10 border-teal-500/20';
      case 'hold': return 'bg-amber-500/10 border-amber-500/20';
      case 'exhale': return 'bg-blue-500/10 border-blue-500/20';
      case 'rest': return 'bg-neutral-500/10 border-neutral-500/20';
    }
  };

  const getPhaseColorClass = () => {
    switch (breathingPhase) {
      case 'inhale': return 'text-teal-600 dark:text-teal-400';
      case 'hold': return 'text-amber-600 dark:text-amber-400';
      case 'exhale': return 'text-blue-600 dark:text-blue-400';
      case 'rest': return 'text-neutral-500 dark:text-neutral-400';
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-neutral-950/40 backdrop-blur-xs z-50 cursor-pointer"
      />

      {/* Slideout Drawer panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="fixed top-0 right-0 bottom-0 w-full sm:w-[480px] bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 shadow-2xl z-50 flex flex-col h-full overflow-hidden text-neutral-900 dark:text-white"
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-150 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-lg">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold tracking-tight">AURA Calm & Style Center</h2>
            </div>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 uppercase font-mono tracking-widest leading-none">
              Premium Styling & Sensory Space
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all cursor-pointer"
            aria-label="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex px-4 py-2 bg-neutral-50 dark:bg-neutral-950/50 border-b border-neutral-150 dark:border-neutral-800 shrink-0">
          <div className="flex w-full bg-neutral-250/60 dark:bg-neutral-850 p-1 rounded-xl">
            <button
              onClick={() => {
                setActiveTab('stylist');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'stylist'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Curated Styling Assistant</span>
            </button>
            <button
              onClick={() => setActiveTab('sensory')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'sensory'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Music className="w-3.5 h-3.5 text-indigo-500" />
              <span>Sensory Lounge</span>
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto min-h-0 focus:outline-none">
          {activeTab === 'stylist' ? (
            /* ================= CURATED STYLIST TAB ================= */
            <div className="p-5 space-y-6">
              {/* Context intro */}
              <div className="p-4 rounded-xl border border-neutral-200/60 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/30 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                <span className="font-bold text-neutral-900 dark:text-white block mb-1">Meet the AURA Stylist</span>
                Ask our consultant to match fibers for a casual weekend, arrange a tactile workspace layout, or design a sensory coffee station. We curate real products matching your aesthetic taste from our active catalog.
              </div>

              {/* Input Area / Preset Chips */}
              <div className="space-y-3">
                <label className="text-[11px] uppercase tracking-wider font-bold text-neutral-400 dark:text-neutral-500">
                  Select a Curator Theme
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_PROMPTS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setQuery(preset.prompt);
                        handleGetAdvice(preset.prompt);
                      }}
                      className="px-3 py-1.5 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 hover:border-neutral-900 dark:hover:border-white rounded-lg text-xs font-medium cursor-pointer transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <form onSubmit={(e) => { e.preventDefault(); handleGetAdvice(query); }} className="relative">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Ask the Stylist: 'Style a cozy reading corner'..."
                      className="w-full pl-4 pr-11 py-3 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 rounded-xl text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-950/10 dark:focus:ring-white/10 focus:border-neutral-900 dark:focus:border-white transition-all"
                    />
                    <button
                      type="submit"
                      disabled={loading || !query.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-lg hover:scale-105 transition-transform disabled:opacity-30 disabled:scale-100 cursor-pointer"
                      title="Send consult request"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>

              {/* Status Rendering */}
              <AnimatePresence mode="wait">
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="py-12 flex flex-col items-center justify-center text-center space-y-4"
                  >
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border-2 border-neutral-200 dark:border-neutral-800 border-t-neutral-900 dark:border-t-white animate-spin" />
                      <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                        Aura is weaving custom styling advice...
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        Scanning active catalog catalogs & visual textures
                      </p>
                    </div>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 text-xs text-red-800 dark:text-red-300 flex items-start gap-3"
                  >
                    <span>⚠️</span>
                    <p>{error}</p>
                  </motion.div>
                )}

                {advice && !loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    {/* Header Theme Badge */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                          Curated Styling Look
                        </span>
                        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                          {themeName || 'Aura Lifestyle'}
                        </h3>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide border ${
                        isLiveAI 
                          ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/30 text-amber-800 dark:text-amber-300'
                          : 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
                      }`}>
                        {isLiveAI ? '✨ STYLIST LIVE' : '✏️ AURA STUDIO'}
                      </span>
                    </div>

                    {/* Advice Content Panel with Markdown Styling */}
                    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed space-y-4">
                      {advice.split('\n').map((para, idx) => {
                        const trimmed = para.trim();
                        if (!trimmed) return null;

                        // Header markdown replacement
                        if (trimmed.startsWith('### ')) {
                          return (
                            <h4 key={idx} className="text-sm font-bold text-neutral-900 dark:text-white pt-2 first:pt-0">
                              {trimmed.replace('### ', '')}
                            </h4>
                          );
                        }
                        if (trimmed.startsWith('## ')) {
                          return (
                            <h4 key={idx} className="text-xs uppercase font-bold text-neutral-400 dark:text-neutral-500 pt-2 tracking-wider">
                              {trimmed.replace('## ', '')}
                            </h4>
                          );
                        }
                        if (trimmed.startsWith('* ')) {
                          return (
                            <li key={idx} className="list-disc ml-4 text-neutral-600 dark:text-neutral-300">
                              {trimmed.replace('* ', '')}
                            </li>
                          );
                        }
                        if (trimmed.startsWith('- ')) {
                          return (
                            <li key={idx} className="list-disc ml-4 text-neutral-600 dark:text-neutral-300">
                              {trimmed.replace('- ', '')}
                            </li>
                          );
                        }
                        return <p key={idx}>{trimmed}</p>;
                      })}
                    </div>

                    {/* Curated Product Cards Section */}
                    {recommendedProducts.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-[11px] uppercase tracking-wider font-bold text-neutral-400 dark:text-neutral-500">
                          Curated Shopping List
                        </h4>
                        <div className="space-y-2.5">
                          {recommendedProducts.map((p) => (
                            <div 
                              key={p.id}
                              className="p-3 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200/70 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700 flex items-center gap-3.5 transition-all shadow-xs"
                            >
                              <img 
                                src={p.images[0]} 
                                alt={p.name}
                                className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                                  {p.name}
                                </div>
                                <div className="text-[10px] text-neutral-500 mt-0.5 uppercase tracking-wide">
                                  {p.category}
                                </div>
                                <div className="text-xs font-semibold text-neutral-900 dark:text-white mt-1">
                                  ${p.discountPrice || p.basePrice}
                                </div>
                              </div>
                              <div className="flex flex-col gap-1.5 shrink-0">
                                <button
                                  onClick={() => onSelectProduct(p)}
                                  className="px-2.5 py-1 text-[11px] font-semibold border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-white rounded-lg cursor-pointer text-center text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white whitespace-nowrap"
                                >
                                  Quick View
                                </button>
                                <button
                                  onClick={() => {
                                    onAddToCart(p, 1);
                                    onAddToast('cart', 'Added to Cart', p.name);
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-lg hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* ================= SENSORY LOUNGE TAB ================= */
            <div className="p-5 space-y-8">
              {/* Introduction */}
              <div className="p-4 rounded-xl border border-neutral-200/60 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/30 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                <span className="font-bold text-indigo-900 dark:text-indigo-400 block mb-1">AURA Sensory Lounge</span>
                Slow down your retail experience. Dynamic background sound synthesis and rhythmic breathing visualizers designed to clear cognitive load and bring flow.
              </div>

              {/* Procedural Synthesizer Controls */}
              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                      Aura Procedural Soundscape
                    </h3>
                    <p className="text-[10px] text-neutral-400 mt-1">
                      Synthesized locally in real-time. No files loaded.
                    </p>
                  </div>
                  
                  {/* Master Play Button */}
                  <button
                    onClick={handleToggleAudio}
                    className={`p-3 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center cursor-pointer ${
                      isPlayingAudio 
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                    title={isPlayingAudio ? 'Pause synthesizer' : 'Play background synthesizers'}
                  >
                    {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>
                </div>

                {/* Sound Styles */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                    Soundscape Style
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { key: 'zen_garden', label: 'Zen Garden', desc: 'Pentatonic scale' },
                      { key: 'deep_space', label: 'Deep Space', desc: 'Cosmic Lydian' },
                      { key: 'warm_solfeggio', label: 'Solfeggio', desc: '528Hz resonance' }
                    ].map((style) => (
                      <button
                        key={style.key}
                        onClick={() => handleStyleChange(style.key as SoundStyle)}
                        className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                          audioStyle === style.key
                            ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/10'
                            : 'bg-white dark:bg-neutral-900 border-neutral-250/70 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                        }`}
                      >
                        <div className="text-[11px] font-bold leading-tight">{style.label}</div>
                        <div className="text-[9px] text-neutral-400 dark:text-neutral-500 mt-0.5 leading-none">{style.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Volume Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] uppercase font-bold text-neutral-400">
                    <span>Synthesizer Volume</span>
                    <span className="font-semibold">{Math.round(volume * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {volume === 0 ? <VolumeX className="w-4 h-4 text-neutral-400" /> : <Volume2 className="w-4 h-4 text-neutral-500" />}
                    <input
                      type="range"
                      min="0"
                      max="0.5"
                      step="0.01"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="flex-1 accent-indigo-600 cursor-pointer h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              </div>

              {/* Coherent Breathing Trainer Panel */}
              <div className="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 space-y-6 flex flex-col items-center">
                <div className="w-full flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                      Coherent Breathing Guide
                    </h3>
                    <p className="text-[10px] text-neutral-400 mt-1">
                      Calms the sympathetic nervous system.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsBreathingActive(!isBreathingActive)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isBreathingActive 
                        ? 'bg-teal-100 text-teal-800 hover:bg-teal-200 border border-teal-200' 
                        : 'bg-white border border-neutral-250 text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'
                    }`}
                  >
                    <Wind className={`w-3.5 h-3.5 ${isBreathingActive ? 'animate-pulse text-teal-600' : ''}`} />
                    <span>{isBreathingActive ? 'Guided' : 'Unwind'}</span>
                  </button>
                </div>

                {/* Breathing Visual Core */}
                <div className="h-48 flex items-center justify-center relative w-full">
                  {/* Outer pulsating backdrop */}
                  <AnimatePresence>
                    {isBreathingActive && (
                      <motion.div
                        className="absolute rounded-full border border-teal-500/20 bg-teal-500/5"
                        initial={{ width: 100, height: 100, opacity: 0.8 }}
                        animate={{
                          width: breathingPhase === 'inhale' || breathingPhase === 'hold' ? 180 : 100,
                          height: breathingPhase === 'inhale' || breathingPhase === 'hold' ? 180 : 100,
                          opacity: breathingPhase === 'hold' ? 1 : 0.6
                        }}
                        transition={{ duration: 4, ease: "easeInOut" }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Main animated orb */}
                  <motion.div
                    className={`w-28 h-28 rounded-full border flex flex-col items-center justify-center text-center shadow-lg transition-all ${
                      isBreathingActive ? getPhaseBg() : 'bg-neutral-100 border-neutral-200 dark:bg-neutral-800 dark:border-neutral-700'
                    }`}
                    animate={isBreathingActive ? {
                      scale: breathingPhase === 'inhale' || breathingPhase === 'hold' ? 1.35 : 1.0,
                    } : { scale: 1 }}
                    transition={{ duration: 4, ease: "easeInOut" }}
                  >
                    {isBreathingActive ? (
                      <div className="space-y-0.5">
                        <span className={`text-[11px] font-bold tracking-tight block ${getPhaseColorClass()}`}>
                          {getPhaseText()}
                        </span>
                        <span className="text-[13px] font-mono font-bold text-neutral-800 dark:text-neutral-200">
                          {phaseSeconds}s
                        </span>
                      </div>
                    ) : (
                      <div className="p-3 text-center space-y-1">
                        <Wind className="w-5 h-5 mx-auto text-neutral-400 animate-bounce" />
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                          Calm Wave
                        </span>
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Breathing Cycle Info Steps */}
                <div className="w-full grid grid-cols-4 gap-1">
                  {[
                    { key: 'inhale', label: '1. Inhale' },
                    { key: 'hold', label: '2. Suspend' },
                    { key: 'exhale', label: '3. Exhale' },
                    { key: 'rest', label: '4. Rest' }
                  ].map((step) => {
                    const isActive = isBreathingActive && breathingPhase === step.key;
                    return (
                      <div
                        key={step.key}
                        className={`py-1.5 rounded-lg text-center border text-[9px] font-bold transition-all ${
                          isActive
                            ? 'bg-indigo-500 border-indigo-600 text-white scale-102 shadow-xs'
                            : 'bg-white dark:bg-neutral-900 border-neutral-200/50 dark:border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {step.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
};
