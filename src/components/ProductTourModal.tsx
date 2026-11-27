import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  Check, 
  Layers, 
  Building2, 
  Coins, 
  Activity, 
  ShieldCheck, 
  Sliders, 
  Bot, 
  Zap, 
  ArrowRight,
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { FinSightLogo } from './FinSightLogo';

export interface TourStep {
  id: string;
  targetSelector?: string;
  tab?: string;
  title: string;
  badge: string;
  badgeColor: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  cfoBenefit: string;
  position?: 'bottom' | 'top' | 'left' | 'right' | 'center';
  interactiveAction?: {
    label: string;
    actionTab?: string;
  };
}

interface ProductTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  currentTab: string;
  onNavigateTab: (tabId: string) => void;
}

export const ProductTourModal: React.FC<ProductTourModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  currentTab,
  onNavigateTab
}) => {
  const { convertText } = useCurrency();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [windowDimensions, setWindowDimensions] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  const steps: TourStep[] = [
    {
      id: 'welcome',
      targetSelector: '#app-header-title',
      tab: 'overview',
      title: 'Welcome to FinSight AI',
      badge: 'CFO Command Center',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: Sparkles,
      description: 'FinSight AI is an autonomous financial decision intelligence platform built for manufacturing and industrial MSMEs. It transforms static financial ledgers into proactive liquidity intelligence.',
      cfoBenefit: 'See the risk early. Simulate the future with zero guesswork. Make boardroom-ready decisions.',
      position: 'bottom'
    },
    {
      id: 'tenants',
      targetSelector: '#tenant-switcher-trigger',
      tab: 'overview',
      title: 'Multi-Tenant Entity Switching',
      badge: 'Ledger Partitioning',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
      icon: Building2,
      description: 'Switch between separate client corporate entities (e.g., Apex Precision Mfg, Vortex Dynamics, NeoClean Tech) or provision a new company with segregated balance sheets in one click.',
      cfoBenefit: '100% data partition isolation across client entities with independent audit trails.',
      position: 'bottom'
    },
    {
      id: 'currency',
      targetSelector: '#currency-toggle-wrapper',
      tab: 'overview',
      title: 'Global Currency & Format Toggles',
      badge: 'FX & Localization',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: Coins,
      description: 'Toggle instantly between Indian Rupees (₹ INR Lakhs/Crores) and US Dollars ($ USD Millions). All ledger balances, cash flows, and AI outputs convert deterministically in real time.',
      cfoBenefit: 'Seamless presentation mode whether pitching to domestic Indian banks or international investors.',
      position: 'bottom'
    },
    {
      id: 'hero_kpis',
      targetSelector: '#hero-kpis-grid',
      tab: 'overview',
      title: 'Executive Financial Health Score & KPIs',
      badge: 'Core Metrics',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: Activity,
      description: 'At a glance, monitor your holistic 0–100 Financial Health Score, Current Cash Balance, 30-Day Projections, and Overall Risk Level with percentage trend vectors vs last month.',
      cfoBenefit: 'A single, objective composite score weighted across liquidity, solvency, and operational efficiency.',
      position: 'bottom'
    },
    {
      id: 'health_matrix',
      targetSelector: '#traffic-light-matrix',
      tab: 'overview',
      title: 'Tri-Color Health Status Matrix',
      badge: 'Diagnostic Traffic Lights',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: ShieldCheck,
      description: 'Deterministic traffic-light grading categorizes financial drivers into Green (Safe), Orange (Monitor), and Red (Urgent). Click any card to drill down into benchmark ratios, DSCR, and DSO trends.',
      cfoBenefit: 'Eliminates cognitive overload by prioritizing exact balance-sheet vulnerabilities before debt covenants breach.',
      position: 'bottom',
      interactiveAction: {
        label: 'View Detailed Health Indicators Tab',
        actionTab: 'health_indicators'
      }
    },
    {
      id: 'governed_actions',
      targetSelector: '#governed-decisions-section',
      tab: 'overview',
      title: 'Governed AI Decision Queue & Maker-Checker',
      badge: 'Human-in-the-Loop Governance',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
      icon: Zap,
      description: 'The AI doesn’t just analyze—it synthesizes actionable interventions (TReDS invoice discounting, MSMED statutory demand notices, prompt-pay rebates) with quantified cash impacts for CFO authorization.',
      cfoBenefit: 'Guaranteed safety: No automated changes take effect without explicit CFO dual-control verification.',
      position: 'bottom'
    },
    {
      id: 'simulator',
      targetSelector: '#nav-tab-simulator',
      tab: 'simulator',
      title: 'What-If Stress Scenario Simulator',
      badge: 'Scenario Modeling',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      icon: Sliders,
      description: 'Stress-test your business against economic headwinds. Dynamically model debtor payment delays (+15 to +60 days), revenue shocks, and raw material cost spikes to preview 30-day cash curve impacts.',
      cfoBenefit: 'Never get blindsided by unexpected cash shortages—simulate shocks before committing capital.',
      position: 'bottom',
      interactiveAction: {
        label: 'Open What-If Simulator Now',
        actionTab: 'simulator'
      }
    },
    {
      id: 'agent_studio',
      targetSelector: '#nav-tab-agent_studio',
      tab: 'agent_studio',
      title: 'Autonomous AI CFO Decision Studio',
      badge: 'Gemini Intelligence',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      icon: Bot,
      description: 'Collaborate with your AI CFO Co-Pilot. Ask natural language questions regarding debtor aging, working capital optimization, and credit concentration risks to receive evidence-backed strategic plans.',
      cfoBenefit: 'Instant boardroom-quality synthesis powered by Google Gemini API.',
      position: 'bottom',
      interactiveAction: {
        label: 'Open AI CFO Studio Now',
        actionTab: 'agent_studio'
      }
    },
    {
      id: 'completion',
      title: 'You are Ready to Pilot FinSight AI!',
      badge: 'Ready for Leadership',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: Sparkles,
      description: 'You now possess full visibility over the FinSight command center. Explore the interactive simulated ledgers, test what-if shocks, or connect enterprise data sources anytime.',
      cfoBenefit: 'Tip: Press "?" anywhere in the application to view global keyboard navigation shortcuts.',
      position: 'center'
    }
  ];

  const currentStep = steps[currentStepIndex];

  // Update window dimensions
  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update target rect when step changes
  const updateTargetRect = useCallback(() => {
    if (!isOpen) return;

    if (!currentStep.targetSelector || currentStep.position === 'center') {
      setTargetRect(null);
      return;
    }

    const el = document.querySelector(currentStep.targetSelector);
    if (el) {
      const headerHeight = 74;
      const elementRect = el.getBoundingClientRect();
      const elementTopRelativeToPage = window.scrollY + elementRect.top;
      
      // Calculate target scroll position: position element top comfortably below sticky app header
      const desiredScrollY = Math.max(0, elementTopRelativeToPage - headerHeight - 16);
      
      // Check if element is currently positioned well
      const currentElementTopInViewport = elementRect.top;
      if (
        currentElementTopInViewport < headerHeight + 8 || 
        currentElementTopInViewport > headerHeight + 140 || 
        elementRect.bottom > window.innerHeight
      ) {
        window.scrollTo({
          top: desiredScrollY,
          behavior: 'smooth'
        });
      }

      // Re-read rect after scroll settling
      setTimeout(() => {
        const updated = el.getBoundingClientRect();
        setTargetRect(updated);
      }, 150);
    } else {
      setTargetRect(null);
    }
  }, [isOpen, currentStep]);

  // Navigate to step tab if specified
  useEffect(() => {
    if (isOpen && currentStep.tab && currentStep.tab !== currentTab) {
      onNavigateTab(currentStep.tab);
      // Wait for tab switch DOM render before computing rect
      const timer = setTimeout(() => {
        updateTargetRect();
      }, 200);
      return () => clearTimeout(timer);
    } else if (isOpen) {
      updateTargetRect();
    }
  }, [isOpen, currentStepIndex, currentStep.tab, currentTab, onNavigateTab, updateTargetRect]);

  // Handle window scroll & resize updates
  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = () => {
      if (currentStep.targetSelector) {
        const el = document.querySelector(currentStep.targetSelector);
        if (el) setTargetRect(el.getBoundingClientRect());
      }
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [isOpen, currentStep]);

  // Keyboard controls: ArrowRight/Enter -> next, ArrowLeft -> prev, Escape -> close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const handleComplete = () => {
    onComplete();
  };

  if (!isOpen) return null;

  // Calculate popover positioning with collision-proof clearance
  const getPopoverStyle = () => {
    if (!targetRect || currentStep.position === 'center') {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        maxWidth: '520px',
        width: 'calc(100vw - 32px)'
      };
    }

    const margin = 16;
    const popoverWidth = Math.min(460, windowDimensions.width - 32);
    const popoverHeight = 285;
    const headerHeight = 74;

    const availableBelow = windowDimensions.height - targetRect.bottom;
    const availableAbove = targetRect.top - headerHeight;

    let top: number;
    // Prioritize placement that guarantees zero overlap with the target element
    if (availableBelow >= popoverHeight + margin) {
      // Room below is ample: position cleanly under target with margin
      top = targetRect.bottom + margin;
    } else if (availableAbove >= popoverHeight + margin) {
      // Room above is ample: position cleanly above target with margin
      top = targetRect.top - popoverHeight - margin;
    } else {
      // Tighter viewport: choose the side with greater clearance, never intersecting target
      if (availableBelow >= availableAbove) {
        top = Math.max(targetRect.bottom + 8, windowDimensions.height - popoverHeight - 10);
      } else {
        top = Math.max(headerHeight + 8, targetRect.top - popoverHeight - 8);
      }
    }

    // Horizontal centering over target, clamped to viewport padding
    let left = targetRect.left + (targetRect.width / 2) - (popoverWidth / 2);
    if (left < 16) left = 16;
    if (left + popoverWidth > windowDimensions.width - 16) {
      left = windowDimensions.width - popoverWidth - 16;
    }

    return {
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${popoverWidth}px`,
      maxWidth: 'calc(100vw - 32px)'
    };
  };

  const IconComponent = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      
      {/* SVG Spotlight Mask Cutout */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto" style={{ width: '100%', height: '100%' }}>
        <defs>
          <mask id="tour-spotlight-mask">
            {/* White covers entire canvas (opaque) */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            
            {/* Black rectangle cuts out transparent hole for the spotlight target */}
            {targetRect && (
              <rect
                x={targetRect.left - 6}
                y={targetRect.top - 6}
                width={targetRect.width + 12}
                height={targetRect.height + 12}
                rx="12"
                ry="12"
                fill="black"
              />
            )}
          </mask>
        </defs>

        {/* Dark backdrop with cutout */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.78)"
          mask="url(#tour-spotlight-mask)"
        />
      </svg>

      {/* Animated Glowing Ring on Target */}
      {targetRect && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          style={{
            position: 'absolute',
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            borderRadius: '12px',
            pointerEvents: 'none',
            zIndex: 51
          }}
          className="ring-4 ring-blue-500/80 ring-offset-2 ring-offset-slate-900 shadow-[0_0_25px_rgba(59,130,246,0.6)] animate-pulse"
        />
      )}

      {/* Floating Tour Popover Card */}
      <div 
        ref={popoverRef}
        style={getPopoverStyle()}
        className="absolute z-52 transition-all duration-300 pointer-events-auto"
      >
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.97 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden text-slate-800"
        >
          {/* Card Top Header Strip */}
          <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
                <IconComponent className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase">
                  FINSIGHT PRODUCT TOUR
                </span>
                <div className="text-xs font-semibold text-slate-300">
                  Step {currentStepIndex + 1} of {steps.length}
                </div>
              </div>
            </div>

            {/* Skip / Close Tour Button */}
            <button
              id="tour-close-btn"
              onClick={handleClose}
              title="Skip or Close Tour (Esc)"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 h-1">
            <motion.div 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-1"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Main Body Content */}
          <div className="p-4 sm:p-5 space-y-3">
            {/* Badge Category */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${currentStep.badgeColor}`}>
                {currentStep.badge}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                Interactive Walkthrough
              </span>
            </div>

            {/* Title & Description */}
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                {convertText(currentStep.title)}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {convertText(currentStep.description)}
              </p>
            </div>

            {/* FinSight Brand Spotlight on Step 0 */}
            {currentStepIndex === 0 && (
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-slate-50 rounded-xl border border-blue-100/90 shadow-2xs">
                <FinSightLogo size="lg" className="shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900 leading-snug">
                    See the risk. Simulate the future. Make the decision.
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5 leading-normal">
                    Autonomous decision intelligence with deterministic audit trails for enterprise CFOs.
                  </div>
                </div>
              </div>
            )}

            {/* CFO Benefit Callout Box */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-3 h-3 text-blue-600" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  CFO Strategic Advantage
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {convertText(currentStep.cfoBenefit)}
                </p>
              </div>
            </div>

            {/* Optional Interactive Action in step */}
            {currentStep.interactiveAction && (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep.interactiveAction?.actionTab) {
                      onNavigateTab(currentStep.interactiveAction.actionTab);
                    }
                  }}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{currentStep.interactiveAction.label}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Step Navigation Controls */}
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              
              {/* Step Dots indicator */}
              <div className="flex items-center gap-1">
                {steps.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrentStepIndex(idx)}
                    title={`Jump to step ${idx + 1}: ${s.title}`}
                    className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentStepIndex
                        ? 'w-5 bg-blue-600'
                        : idx < currentStepIndex
                        ? 'bg-blue-300'
                        : 'bg-slate-200 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {currentStepIndex > 0 && (
                  <button
                    id="tour-prev-btn"
                    onClick={handlePrev}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}

                <button
                  id="tour-next-btn"
                  onClick={handleNext}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {currentStepIndex === steps.length - 1 ? 'Finish & Lead' : 'Next Step'}
                  </span>
                  {currentStepIndex === steps.length - 1 ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Keyboard shortcut guide hint at bottom */}
            <div className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-2 pt-1 font-mono">
              <span>Navigate with <kbd className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-600 font-bold">←</kbd> <kbd className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-600 font-bold">→</kbd></span>
              <span>•</span>
              <span><kbd className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-600 font-bold">Esc</kbd> to skip</span>
            </div>

          </div>
        </motion.div>
      </div>

    </div>
  );
};
