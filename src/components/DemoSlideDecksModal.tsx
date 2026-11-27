import React, { useState, useEffect } from 'react';
import { 
  Presentation, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Check, 
  Mic, 
  Play, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  Zap,
  Layers,
  FileText
} from 'lucide-react';
import { SLIDE_DECKS, SlideDeck, Slide } from '../data/pitchDeckData';
import { useCurrency } from '../contexts/CurrencyContext';
import { FinSightLogo } from './FinSightLogo';

interface DemoSlideDecksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: string) => void;
}

export const DemoSlideDecksModal: React.FC<DemoSlideDecksModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab
}) => {
  const { convertText } = useCurrency();
  const [selectedDeckId, setSelectedDeckId] = useState<string>(SLIDE_DECKS[0].id);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showScript, setShowScript] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const activeDeck: SlideDeck = SLIDE_DECKS.find(d => d.id === selectedDeckId) || SLIDE_DECKS[0];
  const activeSlide: Slide = activeDeck.slides[currentSlideIndex] || activeDeck.slides[0];

  useEffect(() => {
    setCurrentSlideIndex(0);
  }, [selectedDeckId]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlideIndex < activeDeck.slides.length - 1) {
          setCurrentSlideIndex(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex(prev => prev - 1);
        }
      } else if (e.key === 'Escape' && !isFullscreen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentSlideIndex, activeDeck.slides.length, isFullscreen, onClose]);

  if (!isOpen) return null;

  const handleCopyScript = () => {
    const fullScriptText = `[SLIDE ${activeSlide.slideNumber}: ${activeSlide.title}]\nTiming: ${activeSlide.speakerScript.duration}\nStage Cue: ${activeSlide.speakerScript.stageCue}\n\nSPEECH SCRIPT:\n${activeSlide.speakerScript.speechText}\n\nLIVE DEMO ACTION:\n${activeSlide.speakerScript.demoActionToPerform}`;
    navigator.clipboard.writeText(fullScriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJumpToFeature = (tabId?: string) => {
    if (tabId) {
      onNavigateTab(tabId);
      onClose();
    }
  };

  const renderIcon = (type?: string) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4 text-emerald-600" />;
      case 'shield':
        return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      case 'cpu':
        return <Cpu className="w-4 h-4 text-purple-600" />;
      case 'zap':
        return <Zap className="w-4 h-4 text-amber-600" />;
      default:
        return <Check className="w-4 h-4 text-emerald-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className={`bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col transition-all duration-300 w-full ${
        isFullscreen ? 'h-full max-w-full rounded-none' : 'max-w-6xl max-h-[92vh]'
      }`}>
        
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50/90 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <FinSightLogo size="sm" withGlow={false} className="shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                  DEMO PITCH DECKS
                </span>
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                  • See the risk. Simulate the future. Make the decision.
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                {activeDeck.title}
              </h2>
            </div>
          </div>

          {/* Deck Selectors & Controls */}
          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            {/* Deck Picker Tabs */}
            <div className="flex bg-slate-200/80 p-0.5 rounded-lg text-xs font-semibold">
              {SLIDE_DECKS.map((deck) => (
                <button
                  key={deck.id}
                  onClick={() => setSelectedDeckId(deck.id)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    selectedDeckId === deck.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {deck.title.split(' ')[0]} Deck ({deck.estimatedDuration})
                </button>
              ))}
            </div>

            {/* Script Toggle */}
            <button
              onClick={() => setShowScript(!showScript)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                showScript
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Speaker Script</span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content: Split Slide Canvas and Speaker Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden min-h-[480px]">
          
          {/* Left / Center: Visual Presentation Slide */}
          <div className={`${showScript ? 'lg:col-span-7' : 'lg:col-span-12'} p-6 sm:p-8 flex flex-col justify-between overflow-y-auto bg-gradient-to-br from-white to-slate-50/50`}>
            
            {/* Slide Header */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                  {activeSlide.category}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400">
                  Slide {activeSlide.slideNumber} of {activeDeck.slides.length}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                {activeSlide.title}
              </h1>
              {activeSlide.subtitle && (
                <p className="mt-2 text-sm text-slate-600 font-medium leading-relaxed">
                  {activeSlide.subtitle}
                </p>
              )}
            </div>

            {/* Center Visual Feature Cards */}
            <div className="my-6 space-y-3.5">
              {/* Highlight Stat Pill if present */}
              {activeSlide.highlightStat && (
                <div className="bg-slate-900 text-white rounded-xl p-4 flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
                      {convertText(activeSlide.highlightStat.value)}
                    </span>
                    <p className="text-xs text-slate-300 font-medium mt-0.5">
                      {convertText(activeSlide.highlightStat.label)}
                    </p>
                  </div>
                  {activeSlide.highlightStat.trend && (
                    <span className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 text-slate-200">
                      {convertText(activeSlide.highlightStat.trend)}
                    </span>
                  )}
                </div>
              )}

              {/* Bullet Takeaways */}
              <div className="grid grid-cols-1 gap-3">
                {activeSlide.bulletPoints.map((bp, i) => (
                  <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <div className="p-1.5 rounded-lg bg-slate-100 shrink-0 mt-0.5">
                      {renderIcon(bp.iconType)}
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        {convertText(bp.title)}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {convertText(bp.desc)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Slide Navigation Bottom Bar */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {activeDeck.slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      currentSlideIndex === idx
                        ? 'w-7 bg-blue-600'
                        : 'w-2 bg-slate-200 hover:bg-slate-300'
                    }`}
                    title={`Slide ${idx + 1}: ${s.title}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentSlideIndex === 0}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  onClick={() => setCurrentSlideIndex(prev => Math.min(activeDeck.slides.length - 1, prev + 1))}
                  disabled={currentSlideIndex === activeDeck.slides.length - 1}
                  className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-all cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Presenter Script & Live Demo Cues */}
          {showScript && (
            <div className="lg:col-span-5 bg-slate-900 text-slate-100 p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800 overflow-y-auto">
              <div>
                {/* Script Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <Mic className="w-4 h-4" />
                    <span>SPEAKER SCRIPT & TIMING</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                      {activeSlide.speakerScript.duration}
                    </span>
                    <button
                      onClick={handleCopyScript}
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded transition-colors cursor-pointer"
                      title="Copy speech to clipboard"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Stage Cue */}
                <div className="mt-3.5 bg-slate-800/80 rounded-lg p-3 border border-slate-700/60">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block mb-1">
                    STAGE CUE & SCREEN SETUP:
                  </span>
                  <p className="text-xs text-slate-300 font-medium">
                    {convertText(activeSlide.speakerScript.stageCue)}
                  </p>
                </div>

                {/* Speech Text */}
                <div className="mt-4">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-2">
                    WORD-FOR-WORD VOICE SCRIPT:
                  </span>
                  <div className="text-xs sm:text-[13px] text-slate-200 leading-relaxed font-normal whitespace-pre-line bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    {convertText(activeSlide.speakerScript.speechText)}
                  </div>
                </div>

                {/* Live Demo Action Callout */}
                <div className="mt-4 bg-blue-950/50 border border-blue-800/70 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400 mb-1">
                    <Play className="w-3.5 h-3.5 fill-blue-400" />
                    <span>LIVE DEMO INTERACTION:</span>
                  </div>
                  <p className="text-xs text-blue-200">
                    {convertText(activeSlide.speakerScript.demoActionToPerform)}
                  </p>
                </div>
              </div>

              {/* Direct Jump to Feature in App */}
              {activeSlide.speakerScript.targetAppTab && (
                <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Test live view:
                  </span>
                  <button
                    onClick={() => handleJumpToFeature(activeSlide.speakerScript.targetAppTab)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <span>Jump to Live App View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
