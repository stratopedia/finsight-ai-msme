import React, { useState, useEffect } from 'react';
import { 
  Presentation, 
  ChevronLeft, 
  ChevronRight, 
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
  Clock,
  BookOpen,
  Info
} from 'lucide-react';
import { SLIDE_DECKS, SlideDeck, Slide } from '../data/pitchDeckData';
import { useCurrency } from '../contexts/CurrencyContext';
import { FinSightLogo } from './FinSightLogo';

interface DemoWalkthroughPageProps {
  onNavigateTab: (tabId: string) => void;
}

export const DemoWalkthroughPage: React.FC<DemoWalkthroughPageProps> = ({
  onNavigateTab
}) => {
  const { convertText } = useCurrency();
  const [selectedDeckId, setSelectedDeckId] = useState<string>(SLIDE_DECKS[0].id);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedFullDeck, setCopiedFullDeck] = useState<boolean>(false);
  const [showFullScriptView, setShowFullScriptView] = useState<boolean>(false);

  const activeDeck: SlideDeck = SLIDE_DECKS.find(d => d.id === selectedDeckId) || SLIDE_DECKS[0];
  const activeSlide: Slide = activeDeck.slides[currentSlideIndex] || activeDeck.slides[0];

  useEffect(() => {
    setCurrentSlideIndex(0);
  }, [selectedDeckId]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlideIndex < activeDeck.slides.length - 1) {
          setCurrentSlideIndex(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex(prev => prev - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, activeDeck.slides.length]);

  const handleCopyCurrentScript = () => {
    const fullScriptText = `[SLIDE ${activeSlide.slideNumber}: ${activeSlide.title}]\nTiming: ${activeSlide.speakerScript.duration}\nStage Cue: ${activeSlide.speakerScript.stageCue}\n\nSPEECH SCRIPT:\n${activeSlide.speakerScript.speechText}\n\nLIVE DEMO ACTION:\n${activeSlide.speakerScript.demoActionToPerform}`;
    navigator.clipboard.writeText(fullScriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyFullDeckScript = () => {
    let fullText = `=== ${activeDeck.title.toUpperCase()} ===\nSubtitle: ${activeDeck.subtitle}\nTagline: ${activeDeck.tagline}\nEstimated Duration: ${activeDeck.estimatedDuration}\nAudience: ${activeDeck.targetAudience}\n\n`;
    activeDeck.slides.forEach(s => {
      fullText += `--------------------------------------------------\n`;
      fullText += `SLIDE ${s.slideNumber}: ${s.title} (${s.speakerScript.duration})\n`;
      if (s.subtitle) fullText += `Subtitle: ${s.subtitle}\n`;
      fullText += `Stage Cue: ${s.speakerScript.stageCue}\n\n`;
      fullText += `SCRIPT:\n${s.speakerScript.speechText}\n\n`;
      fullText += `LIVE DEMO ACTION:\n${s.speakerScript.demoActionToPerform}\n\n`;
    });

    navigator.clipboard.writeText(fullText);
    setCopiedFullDeck(true);
    setTimeout(() => setCopiedFullDeck(false), 2500);
  };

  const renderIcon = (type?: string) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />;
      case 'trending':
        return <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'shield':
        return <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />;
      case 'cpu':
        return <Cpu className="w-4 h-4 text-purple-600 shrink-0" />;
      case 'zap':
        return <Zap className="w-4 h-4 text-amber-600 shrink-0" />;
      default:
        return <Check className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header & Presentation Controls */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <FinSightLogo size="md" className="shrink-0" />
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                Demo Walkthrough & Pitch Deck Studio
              </span>
              <h2 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                Executive & Technical Presentation Center
              </h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Word-for-word speaker scripts, stage cues, and direct links to live interactive features. Dedicated environment isolated from the operational overview.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowFullScriptView(!showFullScriptView)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            <span>{showFullScriptView ? 'Slide View' : 'Read Full Script'}</span>
          </button>

          <button
            onClick={handleCopyFullDeckScript}
            className="text-xs font-bold px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            title="Copy all slide scripts for this deck"
          >
            {copiedFullDeck ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedFullDeck ? 'Deck Script Copied!' : 'Copy Full Deck Script'}</span>
          </button>
        </div>
      </div>

      {/* 2. Synthetic Data Notice Disclaimer */}
      <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Demonstration Disclaimer:</strong> All company names (such as Nova Dynamics Industrial Components Pvt Ltd, Vortex Dynamics Automotive Ltd, etc.), financial ledgers, and transactions in this walkthrough are strictly synthetic simulation data. This application does not connect to or expose real-time production bank feeds.
        </div>
      </div>

      {/* 3. Deck Selector Tabs */}
      <div className="flex flex-col sm:flex-row gap-3">
        {SLIDE_DECKS.map((deck) => {
          const isSelected = deck.id === selectedDeckId;
          return (
            <button
              key={deck.id}
              onClick={() => setSelectedDeckId(deck.id)}
              className={`flex-1 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-indigo-500/30'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  isSelected ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-400/30' : 'bg-slate-100 text-slate-600'
                }`}>
                  Deck {deck.id === 'deck-cfo-product' ? '01' : '02'}
                </span>
                <span className={`text-xs font-mono flex items-center gap-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  <Clock className="w-3 h-3" />
                  <span>{deck.estimatedDuration}</span>
                </span>
              </div>
              <h3 className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                {deck.title}
              </h3>
              <p className={`text-xs mt-1 line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                {deck.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {showFullScriptView ? (
        /* Full Deck Script Reading Mode */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Complete Word-for-Word Script: {activeDeck.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Total runtime ~{activeDeck.estimatedDuration} • {activeDeck.slides.length} structured slides
              </p>
            </div>
            <button
              onClick={handleCopyFullDeckScript}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copiedFullDeck ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedFullDeck ? 'Copied' : 'Copy Everything'}</span>
            </button>
          </div>

          <div className="space-y-6 divide-y divide-slate-100">
            {activeDeck.slides.map((s) => (
              <div key={s.id} className="pt-6 first:pt-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      {s.slideNumber}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">{s.title}</h4>
                  </div>
                  <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {s.speakerScript.duration}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-700">
                  <strong className="text-amber-700 font-bold uppercase tracking-wider text-[10px] block mb-0.5">Stage Setup & Cue:</strong>
                  {convertText(s.speakerScript.stageCue)}
                </div>

                <div className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-line font-mono">
                  {convertText(s.speakerScript.speechText)}
                </div>

                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 p-3 rounded-lg text-xs text-blue-900">
                  <div className="flex items-center gap-2">
                    <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
                    <span><strong>Live Demo Action:</strong> {convertText(s.speakerScript.demoActionToPerform)}</span>
                  </div>
                  {s.speakerScript.targetAppTab && (
                    <button
                      onClick={() => onNavigateTab(s.speakerScript.targetAppTab!)}
                      className="text-xs font-bold text-blue-700 hover:text-blue-900 underline flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>Jump to View</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Interactive Side-by-Side Slide & Presenter Console */
        <div className="space-y-4">
          
          {/* Slide Navigation Thumbnails */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {activeDeck.slides.map((slide, idx) => {
              const isCurrent = idx === currentSlideIndex;
              return (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlideIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                    isCurrent 
                      ? 'bg-blue-600 text-white shadow-xs' 
                      : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{idx + 1}.</span>
                  <span className="truncate max-w-[130px]">{slide.title}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left 7 Cols: Slide Content Visualizer */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between overflow-hidden">
              <div className="p-6 sm:p-8 space-y-6">
                
                {/* Slide Category & Index Tag */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-full">
                    {activeSlide.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    Slide {activeSlide.slideNumber} of {activeDeck.slides.length}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {activeSlide.title}
                  </h3>
                  {activeSlide.subtitle && (
                    <p className="text-sm text-slate-500 mt-2 font-medium leading-relaxed">
                      {activeSlide.subtitle}
                    </p>
                  )}
                </div>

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

                {/* Key Bullet Highlights */}
                <div className="space-y-3 pt-2">
                  {activeSlide.bulletPoints.map((bp, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3 text-xs sm:text-sm text-slate-800"
                    >
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200/60 shrink-0 mt-0.5">
                        {renderIcon(bp.iconType)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{convertText(bp.title)}</h4>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{convertText(bp.desc)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slide Navigation Bar */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <button
                  onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentSlideIndex === 0}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Slide</span>
                </button>

                <div className="text-xs font-mono text-slate-500 font-semibold">
                  {currentSlideIndex + 1} / {activeDeck.slides.length}
                </div>

                <button
                  onClick={() => setCurrentSlideIndex(prev => Math.min(activeDeck.slides.length - 1, prev + 1))}
                  disabled={currentSlideIndex === activeDeck.slides.length - 1}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-xs"
                >
                  <span>Next Slide</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Presenter Script & Live Demo Cues */}
            <div className="lg:col-span-5 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                
                {/* Script Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <Mic className="w-4 h-4" />
                    <span>SPEAKER SCRIPT & TIMING</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {activeSlide.speakerScript.duration}
                    </span>
                    <button
                      onClick={handleCopyCurrentScript}
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition-colors cursor-pointer border border-slate-700"
                      title="Copy speech to clipboard"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copied ? 'Copied' : 'Copy Slide'}</span>
                    </button>
                  </div>
                </div>

                {/* Stage Cue */}
                <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/60">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block mb-1">
                    STAGE CUE & SCREEN SETUP:
                  </span>
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    {convertText(activeSlide.speakerScript.stageCue)}
                  </p>
                </div>

                {/* Word-for-Word Script */}
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                    VOICE SPEECH (WORD-FOR-WORD):
                  </span>
                  <div className="text-xs sm:text-[13px] text-slate-200 leading-relaxed whitespace-pre-line bg-slate-950/70 p-4 rounded-xl border border-slate-800 font-normal">
                    {convertText(activeSlide.speakerScript.speechText)}
                  </div>
                </div>

                {/* Live Demo Action Callout */}
                <div className="bg-blue-950/60 border border-blue-800/70 rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400 mb-1">
                    <Play className="w-3.5 h-3.5 fill-blue-400" />
                    <span>LIVE DEMO INTERACTION:</span>
                  </div>
                  <p className="text-xs text-blue-200 leading-relaxed">
                    {convertText(activeSlide.speakerScript.demoActionToPerform)}
                  </p>
                </div>
              </div>

              {/* Direct Jump to Feature in App */}
              {activeSlide.speakerScript.targetAppTab && (
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Live demonstration feature:
                  </span>
                  <button
                    onClick={() => onNavigateTab(activeSlide.speakerScript.targetAppTab!)}
                    className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <span>Switch to App Screen</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
