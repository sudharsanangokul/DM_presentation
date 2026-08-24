import React from 'react';
import { Presentation, PlayCircle, HelpCircle, UserCheck, Sparkles, BookOpen } from 'lucide-react';
import { PRESENTER_INFO } from '../data/presentationData';

interface HeaderProps {
  currentTab: 'presentation' | 'lab' | 'quiz';
  onSelectTab: (tab: 'presentation' | 'lab' | 'quiz') => void;
  currentSlideIndex?: number;
  totalSlides?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  currentSlideIndex = 0,
  totalSlides = 10,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/90 backdrop-blur-md border-b border-[#E6E2D8] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand / Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#1E293B] text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
            MA
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-widest text-[#E05A47] uppercase font-mono">
                Time-Series Toolkit
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#EAE6DE] text-[#475569] font-medium hidden sm:inline-block">
                Interactive Edition
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[#1E293B] truncate leading-tight">
              Moving Average Methods
            </h1>
          </div>
        </div>

        {/* Center: Main View Switcher Tabs */}
        <nav className="flex items-center bg-[#ECE7DC] p-1 rounded-xl shadow-inner border border-[#DDD7CB]">
          <button
            id="nav-tab-presentation"
            onClick={() => onSelectTab('presentation')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              currentTab === 'presentation'
                ? 'bg-white text-[#1E293B] shadow-sm'
                : 'text-[#64748B] hover:text-[#1E293B] hover:bg-white/40'
            }`}
          >
            <Presentation className="w-4 h-4 text-[#E05A47]" />
            <span>Slide Deck</span>
            {currentTab === 'presentation' && (
              <span className="ml-1 text-[11px] px-1.5 py-0.2 rounded bg-[#F1EFE9] text-[#64748B] font-mono">
                {currentSlideIndex + 1}/{totalSlides}
              </span>
            )}
          </button>

          <button
            id="nav-tab-lab"
            onClick={() => onSelectTab('lab')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              currentTab === 'lab'
                ? 'bg-[#1E293B] text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#1E293B] hover:bg-white/40'
            }`}
          >
            <PlayCircle className="w-4 h-4 text-[#F59E0B]" />
            <span>Interactive Demo Lab</span>
            <span className="hidden md:inline-block text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 font-semibold uppercase">
              Live
            </span>
          </button>

          <button
            id="nav-tab-quiz"
            onClick={() => onSelectTab('quiz')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              currentTab === 'quiz'
                ? 'bg-white text-[#1E293B] shadow-sm'
                : 'text-[#64748B] hover:text-[#1E293B] hover:bg-white/40'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-[#0284C7]" />
            <span>Knowledge Check</span>
          </button>
        </nav>

        {/* Right: Presenter Credits */}
        <div className="hidden lg:flex items-center gap-2 text-right">
          <div className="text-xs">
            <p className="font-medium text-[#1E293B]">
              {PRESENTER_INFO.presenters[0].name} ({PRESENTER_INFO.presenters[0].rollNo})
            </p>
            <p className="text-[#64748B] text-[11px]">
              {PRESENTER_INFO.presenters[1].name} ({PRESENTER_INFO.presenters[1].rollNo})
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#E5DFD3] flex items-center justify-center text-[#1E293B] font-bold text-xs">
            <UserCheck className="w-4 h-4 text-[#E05A47]" />
          </div>
        </div>
      </div>
    </header>
  );
};
