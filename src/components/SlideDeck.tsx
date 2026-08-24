import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles,
  Play,
  Pause,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { SLIDES_DATA, PRESENTER_INFO } from '../data/presentationData';
import {
  IntroWidget,
  NoiseFilterWidget,
  SmaCalcWidget,
  CenteredTimelineWidget,
  WmaWeightsWidget,
  EmaDecayWidget,
  MultiChartReadWidget,
  ParameterMatrixWidget,
  BestPracticesWidget,
  SourcesSummaryWidget,
} from './SlideWidgets';

interface SlideDeckProps {
  currentSlideIndex: number;
  onSlideChange: (index: number) => void;
  onGoToLab: () => void;
}

export const SlideDeck: React.FC<SlideDeckProps> = ({
  currentSlideIndex,
  onSlideChange,
  onGoToLab,
}) => {
  const currentSlide = SLIDES_DATA[currentSlideIndex];
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentSlideIndex < SLIDES_DATA.length - 1) {
          onSlideChange(currentSlideIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentSlideIndex > 0) {
          onSlideChange(currentSlideIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, onSlideChange]);

  // Autoplay effect
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        onSlideChange((currentSlideIndex + 1) % SLIDES_DATA.length);
      }, 7000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, currentSlideIndex, onSlideChange]);

  const renderWidget = () => {
    switch (currentSlide.interactiveType) {
      case 'intro':
        return <IntroWidget onGoToLab={onGoToLab} />;
      case 'noise-filter':
        return <NoiseFilterWidget />;
      case 'sma-calc':
        return <SmaCalcWidget />;
      case 'centered-timeline':
        return <CenteredTimelineWidget />;
      case 'wma-weights':
        return <WmaWeightsWidget />;
      case 'ema-decay':
        return <EmaDecayWidget />;
      case 'multi-chart-read':
        return <MultiChartReadWidget />;
      case 'parameter-matrix':
        return <ParameterMatrixWidget />;
      case 'best-practices':
        return <BestPracticesWidget />;
      case 'sources-summary':
        return <SourcesSummaryWidget onGoToLab={onGoToLab} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 flex flex-col items-center">
      {/* Slide Canvas Card */}
      <div
        id={`slide-card-${currentSlide.id}`}
        className="w-full bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl sm:rounded-3xl shadow-md p-6 sm:p-10 transition-all min-h-[560px] flex flex-col justify-between relative overflow-hidden"
      >
        {/* Top Header of Slide */}
        <div className="flex items-center justify-between border-b border-[#EDE8DC] pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold tracking-widest text-[#E05A47] uppercase">
              {currentSlide.sectionTag || 'MOVING AVERAGE METHODS'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold text-[#64748B] bg-[#EFECE3] px-2.5 py-1 rounded-md">
              {currentSlide.numberStr}
            </span>
          </div>
        </div>

        {/* Slide Body Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch flex-1"
          >
            {/* Left Content Column */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C2536] tracking-tight leading-tight font-display mb-3">
                  {currentSlide.title}
                </h2>

                {currentSlide.subtitle && (
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-4">
                    {currentSlide.subtitle}
                  </p>
                )}

                {/* Formula Highlight Pill if present */}
                {currentSlide.formulaTitle && (
                  <div className="bg-[#1E293B] text-white p-4 rounded-xl shadow-sm mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#E05A47] font-bold block mb-1">
                      {currentSlide.formulaTitle}
                    </span>
                    <p className="font-mono text-sm sm:text-base font-bold text-amber-200">
                      {currentSlide.formulaNote || currentSlide.formulaLatex}
                    </p>
                  </div>
                )}

                {/* Bullet Points */}
                {currentSlide.bullets && currentSlide.bullets.length > 0 && (
                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#334155]">
                    {currentSlide.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E05A47] mt-1.5 flex-shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Optional Highlight Box */}
                {currentSlide.highlightBox && (
                  <div className="mt-4 p-3.5 bg-[#F0EBE0] rounded-xl border border-[#DFD8C8]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#1E293B] font-bold block mb-1">
                      {currentSlide.highlightBox.title}
                    </span>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {currentSlide.highlightBox.text}
                    </p>
                  </div>
                )}
              </div>

              {/* Special cover presenter tag if slide 1 */}
              {currentSlide.id === 1 && (
                <div className="pt-4 border-t border-[#E8E2D5] mt-4">
                  <span className="text-xs font-mono text-[#64748B] block mb-1">Presented by:</span>
                  <div className="flex flex-wrap gap-4">
                    {PRESENTER_INFO.presenters.map((p, i) => (
                      <div key={i} className="bg-white px-3 py-1.5 rounded-lg border border-[#E2DDD0] shadow-2xs">
                        <span className="text-xs font-bold text-[#1E293B]">{p.name}</span>
                        <span className="text-[11px] font-mono text-[#E05A47] ml-1.5">({p.rollNo})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Interactive Micro-Widget Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              {renderWidget()}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide Footer */}
        <div className="border-t border-[#EDE8DC] pt-4 mt-6 flex flex-wrap items-center justify-between text-[11px] font-mono text-[#64748B]">
          <div>TIME-SERIES TOOLKIT</div>
          <div className="hidden sm:block">FORMULAS · SIGNAL · JUDGMENT</div>
          <div>{currentSlide.numberStr}</div>
        </div>
      </div>

      {/* Slide Navigation Control Bar */}
      <div className="w-full mt-4 bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-2.5 sm:p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Left: Previous / Next buttons */}
        <div className="flex items-center gap-2">
          <button
            id="slide-prev-btn"
            onClick={() => onSlideChange(Math.max(0, currentSlideIndex - 1))}
            disabled={currentSlideIndex === 0}
            className="p-2 rounded-xl bg-white border border-[#DDD7CB] text-[#1E293B] hover:bg-[#F2EDE2] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Previous Slide (Left Arrow)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono font-bold text-[#1E293B] px-2">
            Slide {currentSlideIndex + 1} of {SLIDES_DATA.length}
          </span>

          <button
            id="slide-next-btn"
            onClick={() => onSlideChange(Math.min(SLIDES_DATA.length - 1, currentSlideIndex + 1))}
            disabled={currentSlideIndex === SLIDES_DATA.length - 1}
            className="p-2 rounded-xl bg-[#1E293B] text-white hover:bg-[#334155] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Next Slide (Right Arrow or Space)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Slide Progress Dots / Mini Jump Bar */}
        <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto py-1">
          {SLIDES_DATA.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => onSlideChange(idx)}
              className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold transition-all flex items-center justify-center ${
                currentSlideIndex === idx
                  ? 'bg-[#E05A47] text-white shadow-xs scale-105'
                  : 'bg-white border border-[#DDD7CB] text-[#64748B] hover:bg-[#F2EDE2]'
              }`}
            >
              {slide.id}
            </button>
          ))}
        </div>

        {/* Right: Autoplay & Quick Demo Launcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isPlaying
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white border-[#DDD7CB] text-[#475569] hover:bg-[#F2EDE2]'
            }`}
            title="Toggle Autoplay Presentation"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{isPlaying ? 'Pause' : 'Autoplay'}</span>
          </button>

          <button
            id="deck-jump-to-lab-btn"
            onClick={onGoToLab}
            className="px-3 py-1.5 rounded-xl bg-[#0D9488] text-white text-xs font-bold hover:bg-[#0f766e] transition-all flex items-center gap-1.5 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Lab Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
