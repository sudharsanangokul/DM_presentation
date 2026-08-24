/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { SlideDeck } from './components/SlideDeck';
import { InteractiveLab } from './components/InteractiveLab';
import { QuizSection } from './components/QuizSection';
import { SLIDES_DATA, PRESENTER_INFO } from './data/presentationData';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'presentation' | 'lab' | 'quiz'>('presentation');
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  const handleGoToLab = () => {
    setCurrentTab('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToPresentation = () => {
    setCurrentTab('presentation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1E293B] flex flex-col font-sans selection:bg-[#EA580C] selection:text-white">
      {/* Persistent Global Navigation */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        currentSlideIndex={currentSlideIndex}
        totalSlides={SLIDES_DATA.length}
      />

      {/* Main Viewport */}
      <main className="flex-1 py-4 sm:py-6">
        {currentTab === 'presentation' && (
          <SlideDeck
            currentSlideIndex={currentSlideIndex}
            onSlideChange={setCurrentSlideIndex}
            onGoToLab={handleGoToLab}
          />
        )}

        {currentTab === 'lab' && <InteractiveLab />}

        {currentTab === 'quiz' && (
          <QuizSection
            onGoToLab={handleGoToLab}
            onGoToPresentation={handleGoToPresentation}
          />
        )}
      </main>

      {/* Persistent Applet Footer */}
      <footer className="border-t border-[#E6E0D2] bg-[#FAF9F5] py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#1E293B]">Time-Series Toolkit</span>
            <span>·</span>
            <span>Moving Average Methods (SMA · Centered · WMA · EMA)</span>
          </div>

          <div className="flex items-center gap-4">
            <span>
              Presented by <strong>{PRESENTER_INFO.presenters[0].name}</strong> ({PRESENTER_INFO.presenters[0].rollNo}) & <strong>{PRESENTER_INFO.presenters[1].name}</strong> ({PRESENTER_INFO.presenters[1].rollNo})
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
