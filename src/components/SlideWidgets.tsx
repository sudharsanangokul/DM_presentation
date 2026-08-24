import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  Sparkles,
  Sliders,
  Calculator,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Activity,
  Layers,
  Clock,
  Zap,
} from 'lucide-react';
import { calculateSMA, calculateCenteredSMA, calculateWMA, calculateEMA } from '../utils/timeSeriesCalculations';

interface WidgetProps {
  onGoToLab?: () => void;
}

// ----------------------------------------------------------------------
// Slide 1: Intro Widget
// ----------------------------------------------------------------------
export const IntroWidget: React.FC<WidgetProps> = ({ onGoToLab }) => {
  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-6 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E05A47] animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#E05A47]">
            Interactive Syllabus
          </span>
        </div>

        <h3 className="text-xl font-bold text-[#1E293B] mb-2 font-display">
          Mastering Time-Series Smoothing
        </h3>
        <p className="text-sm text-[#475569] leading-relaxed mb-5">
          Explore mathematical foundations, real-time visual interpretations, recursive weighting, and predictive forecasting for moving average techniques.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white border border-[#E5E0D5] p-3 rounded-xl">
            <span className="text-xs font-mono font-semibold text-[#EA580C]">01 · SMA</span>
            <p className="text-xs text-[#334155] font-medium mt-0.5">Equal sliding window weights</p>
          </div>
          <div className="bg-white border border-[#E5E0D5] p-3 rounded-xl">
            <span className="text-xs font-mono font-semibold text-[#6366F1]">02 · Centered SMA</span>
            <p className="text-xs text-[#334155] font-medium mt-0.5">Zero phase lag decomposition</p>
          </div>
          <div className="bg-white border border-[#E5E0D5] p-3 rounded-xl">
            <span className="text-xs font-mono font-semibold text-[#059669]">03 · WMA</span>
            <p className="text-xs text-[#334155] font-medium mt-0.5">Custom recent recency bias</p>
          </div>
          <div className="bg-white border border-[#E5E0D5] p-3 rounded-xl">
            <span className="text-xs font-mono font-semibold text-[#0284C7]">04 · EMA</span>
            <p className="text-xs text-[#334155] font-medium mt-0.5">Infinite memory exponential decay</p>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E8E2D5] flex items-center justify-between">
        <span className="text-xs text-[#64748B] font-mono">10 Educational Slides + Live Lab</span>
        {onGoToLab && (
          <button
            id="intro-launch-demo-btn"
            onClick={onGoToLab}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E293B] text-white text-xs font-semibold hover:bg-[#334155] transition-all shadow-sm"
          >
            <span>Launch Live Demo Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 2: Noise Filter Interactive Widget
// ----------------------------------------------------------------------
export const NoiseFilterWidget: React.FC = () => {
  const [noiseLevel, setNoiseLevel] = useState<number>(0.8);
  const [showSmoothed, setShowSmoothed] = useState<boolean>(true);
  const [showRaw, setShowRaw] = useState<boolean>(true);

  // Generate synthetic signal with noise
  const baseSignal = [10, 12, 11, 14, 15, 14, 17, 19, 18, 21, 23, 22, 25, 27, 26, 29, 31, 30, 33, 35];
  const chartData = baseSignal.map((val, idx) => {
    const noise = Math.sin(idx * 2.8) * 3.5 * noiseLevel;
    const rawVal = Number((val + noise).toFixed(2));
    return {
      t: `T${idx + 1}`,
      raw: rawVal,
      underlying: val,
    };
  });

  const rawValues = chartData.map((d) => d.raw);
  const smoothedValues = calculateSMA(rawValues, 4);

  const mergedData = chartData.map((d, i) => ({
    ...d,
    smoothed: smoothedValues[i],
  }));

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
            Interactive Filter Canvas
          </h4>
          <p className="text-xs text-[#334155]">Adjust stochastic noise and observe trend extraction</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-[#475569] flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showRaw}
              onChange={(e) => setShowRaw(e.target.checked)}
              className="rounded text-[#E05A47] focus:ring-[#E05A47]"
            />
            <span>Raw Observations</span>
          </label>
          <label className="text-xs font-medium text-[#475569] flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showSmoothed}
              onChange={(e) => setShowSmoothed(e.target.checked)}
              className="rounded text-[#059669] focus:ring-[#059669]"
            />
            <span className="font-semibold text-[#059669]">Smoothed (k=4)</span>
          </label>
        </div>
      </div>

      <div className="h-44 w-full bg-white rounded-xl p-2 border border-[#E7E2D6] mb-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mergedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1EFEA" vertical={false} />
            <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#94A3B8' }} />
            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1E293B',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '11px',
                border: 'none',
              }}
            />
            {showRaw && (
              <Line
                type="monotone"
                dataKey="raw"
                name="Raw Noisy Series"
                stroke="#94A3B8"
                strokeWidth={1.5}
                dot={{ r: 2, fill: '#94A3B8' }}
              />
            )}
            {showSmoothed && (
              <Line
                type="monotone"
                dataKey="smoothed"
                name="Smoothed Signal"
                stroke="#E05A47"
                strokeWidth={2.5}
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 bg-[#F2EDE2] px-3 py-2 rounded-xl">
        <span className="text-xs font-mono font-medium text-[#475569] whitespace-nowrap">
          Noise Intensity: {Math.round(noiseLevel * 100)}%
        </span>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={noiseLevel}
          onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
          className="w-full accent-[#E05A47] cursor-pointer"
        />
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 3: SMA Calculator Widget
// ----------------------------------------------------------------------
export const SmaCalcWidget: React.FC = () => {
  const [val1, setVal1] = useState<number>(10);
  const [val2, setVal2] = useState<number>(12);
  const [val3, setVal3] = useState<number>(13);

  const values = [val1, val2, val3];
  const sum = values.reduce((a, b) => a + b, 0);
  const sma = (sum / 3).toFixed(2);

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Interactive SMA Evaluator (k = 3)
        </span>
        <span className="text-xs px-2 py-0.5 rounded bg-[#EAE5D9] text-[#1E293B] font-mono font-semibold">
          Equal Weight = 33.3% each
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="bg-white border border-[#E2DDD0] rounded-xl p-2.5 text-center">
          <span className="text-[10px] font-mono text-[#64748B] block mb-1">Y_{`{t-2}`}</span>
          <input
            type="number"
            value={val1}
            onChange={(e) => setVal1(Number(e.target.value) || 0)}
            className="w-full text-center text-lg font-bold text-[#1E293B] font-mono bg-[#F9F7F2] rounded py-1 border border-transparent focus:border-[#E05A47] outline-none"
          />
        </div>
        <div className="bg-white border border-[#E2DDD0] rounded-xl p-2.5 text-center">
          <span className="text-[10px] font-mono text-[#64748B] block mb-1">Y_{`{t-1}`}</span>
          <input
            type="number"
            value={val2}
            onChange={(e) => setVal2(Number(e.target.value) || 0)}
            className="w-full text-center text-lg font-bold text-[#1E293B] font-mono bg-[#F9F7F2] rounded py-1 border border-transparent focus:border-[#E05A47] outline-none"
          />
        </div>
        <div className="bg-white border border-[#E2DDD0] rounded-xl p-2.5 text-center">
          <span className="text-[10px] font-mono text-[#64748B] block mb-1">Y_t (Current)</span>
          <input
            type="number"
            value={val3}
            onChange={(e) => setVal3(Number(e.target.value) || 0)}
            className="w-full text-center text-lg font-bold text-[#1E293B] font-mono bg-[#F9F7F2] rounded py-1 border border-transparent focus:border-[#E05A47] outline-none"
          />
        </div>
        <div className="bg-[#E05A47] text-white rounded-xl p-2.5 text-center flex flex-col justify-center shadow-sm">
          <span className="text-[10px] font-mono text-white/80 uppercase font-semibold">SMA Result</span>
          <span className="text-xl font-bold font-mono">{sma}</span>
        </div>
      </div>

      <div className="bg-white p-3 rounded-xl border border-[#E3DDD1] font-mono text-xs text-[#334155]">
        <p className="text-[#64748B] text-[11px] mb-1">Arithmetic Step Breakdown:</p>
        <p className="font-semibold">
          SMA_t = ({val1} + {val2} + {val3}) / 3 = {sum} / 3 = <span className="text-[#E05A47] font-bold">{sma}</span>
        </p>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 4: Centered vs Trailing Timeline Widget
// ----------------------------------------------------------------------
export const CenteredTimelineWidget: React.FC = () => {
  const [hoverIndex, setHoverIndex] = useState<number>(3); // time index t (1 to 5)

  const points = [
    { t: 't-2', val: 10, isPast: true },
    { t: 't-1', val: 12, isPast: true },
    { t: 't (Now)', val: 13, isCurrent: true },
    { t: 't+1', val: 15, isFuture: true },
    { t: 't+2', val: 18, isFuture: true },
  ];

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Timeline Window Comparison (3-Point Window)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        {/* Trailing Window Card */}
        <div className="bg-white border border-[#DDD7CB] rounded-xl p-3 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#1E293B]">Trailing Window [t-2, t-1, t]</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
              Live Real-Time
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-y border-[#F0ECE1] my-2">
            <span className="text-xs font-mono px-2 py-1 bg-[#F5F2EB] rounded text-[#334155]">t-2 (10)</span>
            <span className="text-xs font-mono px-2 py-1 bg-[#F5F2EB] rounded text-[#334155]">t-1 (12)</span>
            <span className="text-xs font-mono px-2 py-1 bg-[#E05A47]/15 text-[#E05A47] font-bold rounded">
              t (13)
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] leading-tight">
            Only looks backward. Available at moment t for alerts & rolling forecasts.
          </p>
        </div>

        {/* Centered Window Card */}
        <div className="bg-white border border-[#DDD7CB] rounded-xl p-3 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#1E293B]">Centered Window [t-1, t, t+1]</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
              Retrospective Only
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-y border-[#F0ECE1] my-2">
            <span className="text-xs font-mono px-2 py-1 bg-[#F5F2EB] rounded text-[#334155]">t-1 (12)</span>
            <span className="text-xs font-mono px-2 py-1 bg-[#6366F1]/15 text-[#6366F1] font-bold rounded">
              t (13)
            </span>
            <span className="text-xs font-mono px-2 py-1 bg-amber-100 text-amber-900 border border-amber-300 font-semibold rounded">
              t+1 (Future)
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] leading-tight">
            Requires observation t+1! Cannot calculate for the newest timestamp without lag.
          </p>
        </div>
      </div>

      <div className="p-2.5 bg-[#F2EDE2] rounded-xl text-xs text-[#334155] flex items-center gap-2">
        <Clock className="w-4 h-4 text-[#E05A47] flex-shrink-0" />
        <span>
          <strong>Key Rule:</strong> Centered averages eliminate phase shift for historical analysis, but lose
          (k-1)/2 data points at the newest end.
        </span>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 5: WMA Weights Interactive Widget
// ----------------------------------------------------------------------
export const WmaWeightsWidget: React.FC = () => {
  const [w1, setW1] = useState<number>(0.5);
  const [w2, setW2] = useState<number>(0.3);
  const [w3, setW3] = useState<number>(0.2);

  const yT = 13;
  const yT1 = 12;
  const yT2 = 10;

  const totalSum = w1 + w2 + w3;
  const isSumValid = Math.abs(totalSum - 1.0) < 0.01;

  // Normalized weights
  const nw1 = totalSum > 0 ? w1 / totalSum : 0.33;
  const nw2 = totalSum > 0 ? w2 / totalSum : 0.33;
  const nw3 = totalSum > 0 ? w3 / totalSum : 0.33;

  const wmaResult = nw1 * yT + nw2 * yT1 + nw3 * yT2;
  const smaResult = (yT + yT1 + yT2) / 3;

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Interactive WMA Weight Allocator
        </span>
        <span
          className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
            isSumValid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          Sum of Weights: {totalSum.toFixed(2)} {isSumValid ? '✓' : '(Auto-normalized)'}
        </span>
      </div>

      <div className="space-y-2 mb-4 bg-white p-3 rounded-xl border border-[#E2DDD0]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[#1E293B]">w_1 (Most Recent Y_t = 13):</span>
          <span className="font-mono font-bold text-[#E05A47]">{(nw1 * 100).toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min="0.05"
          max="0.8"
          step="0.05"
          value={w1}
          onChange={(e) => setW1(parseFloat(e.target.value))}
          className="w-full accent-[#E05A47] cursor-pointer"
        />

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="font-mono text-[#1E293B]">w_2 (Prior Y_{`{t-1}`} = 12):</span>
          <span className="font-mono font-bold text-[#64748B]">{(nw2 * 100).toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min="0.05"
          max="0.8"
          step="0.05"
          value={w2}
          onChange={(e) => setW2(parseFloat(e.target.value))}
          className="w-full accent-[#64748B] cursor-pointer"
        />

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="font-mono text-[#1E293B]">w_3 (Oldest Y_{`{t-2}`} = 10):</span>
          <span className="font-mono font-bold text-[#94A3B8]">{(nw3 * 100).toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min="0.05"
          max="0.8"
          step="0.05"
          value={w3}
          onChange={(e) => setW3(parseFloat(e.target.value))}
          className="w-full accent-[#94A3B8] cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-3 rounded-xl border border-[#E3DDD1]">
          <span className="text-[10px] font-mono text-[#64748B] block">Equal Weight (SMA)</span>
          <span className="text-base font-bold text-[#1E293B] font-mono">{smaResult.toFixed(2)}</span>
          <span className="text-[10px] text-[#64748B] block mt-0.5">33.3% on all points</span>
        </div>
        <div className="bg-[#E05A47]/10 p-3 rounded-xl border border-[#E05A47]/30">
          <span className="text-[10px] font-mono text-[#E05A47] block font-semibold">Weighted (WMA)</span>
          <span className="text-base font-bold text-[#E05A47] font-mono">{wmaResult.toFixed(2)}</span>
          <span className="text-[10px] text-[#E05A47] block mt-0.5">
            Reacts faster ({wmaResult > smaResult ? '+ Higher recency' : 'Custom'})
          </span>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 6: EMA Decay Interactive Widget
// ----------------------------------------------------------------------
export const EmaDecayWidget: React.FC = () => {
  const [alpha, setAlpha] = useState<number>(0.3);
  const [currentY, setCurrentY] = useState<number>(20);
  const [prevEma, setPrevEma] = useState<number>(17);

  const calculatedEma = (alpha * currentY + (1 - alpha) * prevEma).toFixed(2);

  // Exponential weights for previous 5 steps: alpha * (1-alpha)^i
  const decayWeights = [0, 1, 2, 3, 4].map((lag) => ({
    lag: `Lag ${lag}`,
    weight: Number((alpha * Math.pow(1 - alpha, lag) * 100).toFixed(1)),
  }));

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Alpha (α) Decay Simulator
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-mono font-bold text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded">
            α = {alpha.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-[11px] font-mono text-[#475569] mb-1">
          <span className="flex items-center gap-1 text-[#059669] font-medium">
            <Zap className="w-3 h-3" /> α ↑ Highly Responsive (Low Lag)
          </span>
          <span className="flex items-center gap-1 text-[#0284C7] font-medium">
            <ShieldCheckIcon className="w-3 h-3" /> α ↓ Highly Smooth (Stable)
          </span>
        </div>
        <input
          type="range"
          min="0.05"
          max="0.95"
          step="0.05"
          value={alpha}
          onChange={(e) => setAlpha(parseFloat(e.target.value))}
          className="w-full accent-[#0284C7] cursor-pointer"
        />
      </div>

      {/* Decay Weights Mini Chart */}
      <div className="h-28 w-full bg-white rounded-xl p-2 border border-[#E5E0D5] mb-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={decayWeights} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="2 2" stroke="#F1EFEA" vertical={false} />
            <XAxis dataKey="lag" tick={{ fontSize: 9, fill: '#64748B' }} />
            <YAxis tick={{ fontSize: 9, fill: '#64748B' }} />
            <Tooltip
              formatter={(val: any) => [`${val}%`, 'Weight in History']}
              contentStyle={{ backgroundColor: '#1E293B', borderRadius: '6px', color: '#fff', fontSize: '11px' }}
            />
            <Bar dataKey="weight" fill="#0284C7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-3 rounded-xl border border-[#E3DDD1] font-mono text-xs text-[#334155] flex items-center justify-between">
        <div>
          <span className="text-[10px] text-[#64748B] block">Recursive Step:</span>
          <span>
            {alpha} × {currentY} + (1 - {alpha}) × {prevEma} =
          </span>
        </div>
        <span className="text-base font-bold text-[#0284C7] font-mono bg-[#E0F2FE] px-3 py-1 rounded-lg">
          {calculatedEma}
        </span>
      </div>
    </div>
  );
};

function ShieldCheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

// ----------------------------------------------------------------------
// Slide 7: Multi-Chart Visualization Read Widget
// ----------------------------------------------------------------------
export const MultiChartReadWidget: React.FC = () => {
  const [activeMethods, setActiveMethods] = useState({
    raw: true,
    sma: true,
    wma: true,
    ema: true,
  });

  const rawData = [10.2, 11.5, 10.8, 12.4, 13.1, 12.0, 14.2, 15.6, 14.8, 16.5, 17.2, 16.0, 18.4, 19.5, 18.9, 20.2];
  const sma = calculateSMA(rawData, 3);
  const wma = calculateWMA(rawData, [0.5, 0.3, 0.2]);
  const ema = calculateEMA(rawData, 0.35);

  const chartData = rawData.map((val, i) => ({
    t: `T${i + 1}`,
    raw: val,
    sma: sma[i],
    wma: wma[i],
    ema: ema[i],
  }));

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          4 Smoothers on One Canvas
        </span>
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setActiveMethods((p) => ({ ...p, raw: !p.raw }))}
            className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
              activeMethods.raw ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            Raw
          </button>
          <button
            onClick={() => setActiveMethods((p) => ({ ...p, sma: !p.sma }))}
            className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
              activeMethods.sma ? 'bg-[#EA580C] text-white' : 'bg-orange-100 text-orange-400'
            }`}
          >
            SMA (3)
          </button>
          <button
            onClick={() => setActiveMethods((p) => ({ ...p, wma: !p.wma }))}
            className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
              activeMethods.wma ? 'bg-[#059669] text-white' : 'bg-emerald-100 text-emerald-400'
            }`}
          >
            WMA
          </button>
          <button
            onClick={() => setActiveMethods((p) => ({ ...p, ema: !p.ema }))}
            className={`px-2 py-0.5 rounded font-mono font-medium transition-all ${
              activeMethods.ema ? 'bg-[#0284C7] text-white' : 'bg-sky-100 text-sky-400'
            }`}
          >
            EMA (0.35)
          </button>
        </div>
      </div>

      <div className="h-44 w-full bg-white rounded-xl p-2 border border-[#E7E2D6] mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1EFEA" vertical={false} />
            <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#94A3B8' }} />
            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
            />
            {activeMethods.raw && (
              <Line
                type="monotone"
                dataKey="raw"
                name="Raw Observation"
                stroke="#94A3B8"
                strokeWidth={1.5}
                dot={{ r: 2 }}
              />
            )}
            {activeMethods.sma && (
              <Line
                type="monotone"
                dataKey="sma"
                name="SMA (Equal weights)"
                stroke="#EA580C"
                strokeWidth={2}
                dot={false}
              />
            )}
            {activeMethods.wma && (
              <Line
                type="monotone"
                dataKey="wma"
                name="WMA (Recent weights)"
                stroke="#059669"
                strokeWidth={2}
                dot={false}
              />
            )}
            {activeMethods.ema && (
              <Line
                type="monotone"
                dataKey="ema"
                name="EMA (Exponential decay)"
                stroke="#0284C7"
                strokeWidth={2}
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[11px] text-[#64748B] italic">
        Hover over the lines to inspect how WMA and EMA turn earlier than SMA during steep climbs.
      </p>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 8: Parameter Choice & Decision Tree Widget
// ----------------------------------------------------------------------
export const ParameterMatrixWidget: React.FC = () => {
  const [selectedGoal, setSelectedGoal] = useState<'monitor' | 'trend' | 'forecast'>('monitor');

  const goalData = {
    monitor: {
      title: 'Fast Anomaly & Alert Monitoring',
      rec: 'WMA (Short k=3) or EMA (High α = 0.5–0.7)',
      reason: 'Minimizes phase lag so abrupt spikes or drops trigger immediate business actions.',
      color: 'border-[#EA580C]',
    },
    trend: {
      title: 'Macro Trend Visibility & Description',
      rec: 'SMA (Long k=7–12) or Centered SMA',
      reason: 'Maximizes noise suppression, creating a stable smooth baseline for executive dashboards.',
      color: 'border-[#6366F1]',
    },
    forecast: {
      title: 'Short-Horizon Forecasting (t+1)',
      rec: 'EMA (Moderate α = 0.2–0.35) or WMA',
      reason: 'Maintains long memory while reacting to recent momentum drift.',
      color: 'border-[#0284C7]',
    },
  };

  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold">
          Decision Framework Matrix
        </span>
      </div>

      <div className="flex gap-2 mb-3">
        {(['monitor', 'trend', 'forecast'] as const).map((g) => (
          <button
            key={g}
            onClick={() => setSelectedGoal(g)}
            className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold capitalize transition-all ${
              selectedGoal === g
                ? 'bg-[#1E293B] text-white shadow-sm'
                : 'bg-white text-[#475569] border border-[#DDD7CB] hover:bg-[#F2EDE2]'
            }`}
          >
            {g === 'monitor' ? '🚨 Monitoring' : g === 'trend' ? '📈 Trend View' : '🔮 Forecast'}
          </button>
        ))}
      </div>

      <div className={`bg-white p-4 rounded-xl border-l-4 ${goalData[selectedGoal].color} border-y border-r border-[#E2DDD0]`}>
        <h4 className="text-sm font-bold text-[#1E293B] mb-1">{goalData[selectedGoal].title}</h4>
        <div className="my-2 p-2 bg-[#F7F5F0] rounded-lg">
          <span className="text-[10px] font-mono text-[#64748B] uppercase block">Recommended Technique:</span>
          <span className="text-xs font-bold text-[#1E293B]">{goalData[selectedGoal].rec}</span>
        </div>
        <p className="text-xs text-[#475569] leading-relaxed">{goalData[selectedGoal].reason}</p>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 9: Best Practices Widget
// ----------------------------------------------------------------------
export const BestPracticesWidget: React.FC = () => {
  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm space-y-3">
      <span className="text-xs font-mono uppercase tracking-wider text-[#64748B] font-bold block mb-1">
        The 3 Cardinal Rules in Practice
      </span>

      <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
          1
        </div>
        <div>
          <h5 className="text-xs font-bold text-[#1E293B]">Make the Signal Visible</h5>
          <p className="text-[11px] text-[#475569]">
            Never present a smoothed line without the underlying raw scatter/line. Transparency prevents false certainty.
          </p>
        </div>
      </div>

      <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
          2
        </div>
        <div>
          <h5 className="text-xs font-bold text-[#1E293B]">Make the Choice Explicit</h5>
          <p className="text-[11px] text-[#475569]">
            Always document hyperparameters in chart titles (e.g. "SMA (k=7)" or "EMA (α=0.3)"), never generic "Smoothed Trend".
          </p>
        </div>
      </div>

      <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
          3
        </div>
        <div>
          <h5 className="text-xs font-bold text-[#1E293B]">Make the Test Honest</h5>
          <p className="text-[11px] text-[#475569]">
            Back-test errors (MAE, RMSE) on holdout sample data rather than tuning parameters until it "looks nice".
          </p>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Slide 10: Sources & Summary Widget
// ----------------------------------------------------------------------
export const SourcesSummaryWidget: React.FC<WidgetProps> = ({ onGoToLab }) => {
  return (
    <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-5 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-[#E05A47]" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E293B]">
            Foundational Literature
          </span>
        </div>

        <div className="space-y-2.5 mb-4">
          <div className="bg-white p-2.5 rounded-xl border border-[#E2DDD0]">
            <p className="text-xs font-bold text-[#1E293B]">Hyndman & Athanasopoulos (2021)</p>
            <p className="text-[11px] text-[#475569] italic">Forecasting: Principles and Practice (3rd ed.)</p>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#E2DDD0]">
            <p className="text-xs font-bold text-[#1E293B]">Chris Chatfield (2003)</p>
            <p className="text-[11px] text-[#475569] italic">The Analysis of Time Series: An Introduction (6th ed.)</p>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-[#E2DDD0]">
            <p className="text-xs font-bold text-[#1E293B]">Montgomery, Jennings & Kulahci (2015)</p>
            <p className="text-[11px] text-[#475569] italic">Introduction to Time Series Analysis and Forecasting (2nd ed.)</p>
          </div>
        </div>
      </div>

      {onGoToLab && (
        <div className="pt-3 border-t border-[#E8E2D5]">
          <button
            id="summary-open-lab-cta"
            onClick={onGoToLab}
            className="w-full py-2.5 px-4 rounded-xl bg-[#E05A47] text-white text-xs font-bold hover:bg-[#c94d3c] transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Full Interactive Simulation Studio</span>
          </button>
        </div>
      )}
    </div>
  );
};
