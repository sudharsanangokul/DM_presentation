import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { HelpCircle, CheckCircle, XCircle, RotateCcw, Award, ArrowRight, BookOpen } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/presentationData';

interface QuizSectionProps {
  onGoToLab: () => void;
  onGoToPresentation: () => void;
}

export const QuizSection: React.FC<QuizSectionProps> = ({ onGoToLab, onGoToPresentation }) => {
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleCheckAnswers = () => {
    setSubmitted(true);
    // Count score
    let correct = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (userAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });

    if (correct >= 3) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // Safe fallback
      }
    }
  };

  const handleReset = () => {
    setUserAnswers({});
    setSubmitted(false);
  };

  const score = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (userAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const allAnswered = QUIZ_QUESTIONS.every((q) => userAnswers[q.id] !== undefined);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0284C7]">
              Knowledge Assessment
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] font-display">
            Moving Averages Concept Check
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Test your understanding of window weights, centering trade-offs, and exponential decay parameters.
          </p>
        </div>

        {submitted && (
          <div className="bg-white border border-[#E2DDD0] p-4 rounded-2xl shadow-xs text-center min-w-[140px]">
            <span className="text-xs font-mono text-[#64748B] block uppercase">Final Score</span>
            <span className="text-2xl font-extrabold text-[#1E293B] font-mono">
              {score} / {QUIZ_QUESTIONS.length}
            </span>
            <span className="text-[11px] font-semibold block mt-0.5 text-emerald-600">
              {score === QUIZ_QUESTIONS.length ? '🌟 Perfect Mastery!' : score >= 3 ? '🎉 Great Job!' : 'Keep Reviewing'}
            </span>
          </div>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {QUIZ_QUESTIONS.map((q, qIndex) => {
          const isSelected = userAnswers[q.id] !== undefined;
          const selectedOption = userAnswers[q.id];
          const isCorrect = submitted && selectedOption === q.correctIndex;
          const isWrong = submitted && selectedOption !== q.correctIndex;

          return (
            <div
              key={q.id}
              className={`bg-[#FAF9F5] border rounded-2xl p-5 sm:p-6 transition-all ${
                submitted
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/20'
                    : 'border-rose-300 bg-rose-50/20'
                  : 'border-[#E6E0D2]'
              }`}
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="w-7 h-7 rounded-xl bg-[#1E293B] text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0 mt-0.5">
                  0{qIndex + 1}
                </span>
                <h3 className="text-base font-bold text-[#1E293B] leading-snug">{q.question}</h3>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedOption === optIdx;
                  let btnStyle = 'bg-white border-[#DDD7CB] text-[#334155] hover:bg-[#F2EDE2]';

                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      btnStyle = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                    } else if (isThisSelected && optIdx !== q.correctIndex) {
                      btnStyle = 'bg-rose-600 text-white border-rose-600';
                    } else {
                      btnStyle = 'bg-white/60 border-[#E2DDD0] text-slate-400 opacity-60';
                    }
                  } else if (isThisSelected) {
                    btnStyle = 'bg-[#1E293B] text-white border-[#1E293B] font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      disabled={submitted}
                      className={`p-3 rounded-xl border text-xs sm:text-sm text-left transition-all flex items-start gap-2.5 ${btnStyle}`}
                    >
                      <span className="font-mono text-[11px] opacity-75 mt-0.5">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation Card upon submission */}
              {submitted && (
                <div className="mt-3 p-3 bg-white rounded-xl border border-[#E2DDD0] text-xs text-[#475569] leading-relaxed">
                  <span className="font-bold text-[#1E293B] block mb-0.5">Explanation:</span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {!submitted ? (
            <button
              onClick={handleCheckAnswers}
              disabled={!allAnswered}
              className="px-6 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold hover:bg-[#334155] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
            >
              Submit & Check Answers
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-white border border-[#DDD7CB] text-[#1E293B] text-xs font-semibold hover:bg-[#F2EDE2] flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Quiz</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoToPresentation}
            className="px-4 py-2 rounded-xl bg-white border border-[#DDD7CB] text-[#475569] text-xs font-semibold hover:bg-[#F2EDE2] transition-all"
          >
            Review Slides
          </button>
          <button
            onClick={onGoToLab}
            className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold hover:bg-[#0f766e] flex items-center gap-1.5 transition-all shadow-xs"
          >
            <span>Go to Live Demo Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
