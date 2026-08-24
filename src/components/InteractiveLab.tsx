import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';
import {
  Sliders,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Activity,
  Calculator,
  Download,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BarChart2,
  Table as TableIcon,
  Zap,
  Info,
} from 'lucide-react';
import {
  compileTimeSeriesPoints,
  calculateMetrics,
  generateForecast,
  getPresetData,
} from '../utils/timeSeriesCalculations';
import { TimeSeriesPoint, SmoothingMethodType } from '../types';

export const InteractiveLab: React.FC = () => {
  // Preset & Data state
  const [selectedPreset, setSelectedPreset] = useState<string>('stock-trend');
  const [noiseIntensity, setNoiseIntensity] = useState<number>(1.0);
  const [customInputString, setCustomInputString] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  // Hyperparameters
  const [smaK, setSmaK] = useState<number>(4);
  const [centeredK, setCenteredK] = useState<number>(5);
  const [wmaWeightsType, setWmaWeightsType] = useState<'linear' | 'front-heavy' | 'custom'>('linear');
  const [wmaK, setWmaK] = useState<number>(3);
  const [customWmaWeights, setCustomWmaWeights] = useState<string>('0.5, 0.3, 0.2');
  const [emaAlpha, setEmaAlpha] = useState<number>(0.3);

  // Method visibility toggles
  const [showRaw, setShowRaw] = useState<boolean>(true);
  const [showSma, setShowSma] = useState<boolean>(true);
  const [showCentered, setShowCentered] = useState<boolean>(true);
  const [showWma, setShowWma] = useState<boolean>(true);
  const [showEma, setShowEma] = useState<boolean>(true);
  const [showForecast, setShowForecast] = useState<boolean>(true);
  const [forecastMethod, setForecastMethod] = useState<'sma' | 'wma' | 'ema'>('ema');
  const [forecastHorizon, setForecastHorizon] = useState<number>(4);

  // View tabs
  const [viewMode, setViewMode] = useState<'chart' | 'table' | 'residuals'>('chart');
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);

  // Parse WMA weights
  const parsedWmaWeights = useMemo(() => {
    if (wmaWeightsType === 'linear') {
      // Linear decreasing: e.g. k=3 => 3/6, 2/6, 1/6
      const weights: number[] = [];
      const sum = (wmaK * (wmaK + 1)) / 2;
      for (let i = wmaK; i >= 1; i--) {
        weights.push(i / sum);
      }
      return weights;
    } else if (wmaWeightsType === 'front-heavy') {
      if (wmaK === 3) return [0.6, 0.3, 0.1];
      if (wmaK === 4) return [0.5, 0.25, 0.15, 0.1];
      return [0.7, 0.3];
    } else {
      const parts = customWmaWeights.split(',').map((s) => parseFloat(s.trim())).filter((n) => !isNaN(n) && n > 0);
      return parts.length > 0 ? parts : [0.5, 0.3, 0.2];
    }
  }, [wmaWeightsType, wmaK, customWmaWeights]);

  // Load raw series
  const activeDataset = useMemo(() => {
    if (isCustomMode && customInputString) {
      const parsed = customInputString
        .split(/[,\s]+/)
        .map((s) => parseFloat(s))
        .filter((n) => !isNaN(n));
      if (parsed.length >= 3) {
        return {
          data: parsed,
          labels: parsed.map((_, i) => `T${i + 1}`),
          name: 'Custom User Series',
          description: 'User-specified time-series sequence.',
        };
      }
    }
    return getPresetData(selectedPreset, noiseIntensity);
  }, [selectedPreset, noiseIntensity, isCustomMode, customInputString]);

  // Compile points
  const points = useMemo(() => {
    return compileTimeSeriesPoints(
      activeDataset.data,
      smaK,
      centeredK,
      parsedWmaWeights,
      emaAlpha,
      activeDataset.labels
    );
  }, [activeDataset, smaK, centeredK, parsedWmaWeights, emaAlpha]);

  // Generate forecast points
  const combinedPointsWithForecast = useMemo(() => {
    if (!showForecast || points.length === 0) return points;
    const last = points[points.length - 1];
    const forecasts = generateForecast(last, forecastMethod, forecastHorizon, points);
    return [...points, ...forecasts];
  }, [points, showForecast, forecastMethod, forecastHorizon]);

  // Performance metrics for each method
  const metrics = useMemo(() => {
    const raw = activeDataset.data;
    const smaValues = points.map((p) => p.sma ?? null);
    const centeredValues = points.map((p) => p.centeredSma ?? null);
    const wmaValues = points.map((p) => p.wma ?? null);
    const emaValues = points.map((p) => p.ema ?? null);

    return {
      sma: calculateMetrics(raw, smaValues),
      centered: calculateMetrics(raw, centeredValues),
      wma: calculateMetrics(raw, wmaValues),
      ema: calculateMetrics(raw, emaValues),
    };
  }, [activeDataset, points]);

  // Calculate residuals for chart
  const residualData = useMemo(() => {
    return points.map((p) => ({
      t: p.dateLabel,
      raw: 0,
      smaRes: p.sma !== null && p.sma !== undefined ? Number((p.actual - p.sma).toFixed(2)) : null,
      wmaRes: p.wma !== null && p.wma !== undefined ? Number((p.actual - p.wma).toFixed(2)) : null,
      emaRes: p.ema !== null && p.ema !== undefined ? Number((p.actual - p.ema).toFixed(2)) : null,
    }));
  }, [points]);

  // Handle click on chart point
  const handleChartClick = (e: any) => {
    if (e && e.activeTooltipIndex !== undefined) {
      setSelectedPointIndex(e.activeTooltipIndex);
    }
  };

  const selectedPoint = selectedPointIndex !== null && selectedPointIndex < points.length ? points[selectedPointIndex] : points[points.length - 1];

  // Download CSV
  const handleExportCSV = () => {
    let csv = 'Timestamp,Raw_Observation,SMA,Centered_SMA,WMA,EMA\n';
    points.forEach((p) => {
      csv += `${p.dateLabel},${p.actual},${p.sma ?? ''},${p.centeredSma ?? ''},${p.wma ?? ''},${p.ema ?? ''}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `moving-averages-${selectedPreset}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-6">
      {/* Top Banner / Hero Intro */}
      <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-800">
              Interactive Time-Series Sandbox
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B] font-display">
            Moving Average Live Simulation Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
            Test and contrast SMA, Centered SMA, WMA, and EMA against live noise, seasonal oscillations, and forecasting horizons.
          </p>
        </div>

        {/* Dataset Preset Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'stock-trend', label: '📈 Stock Trend' },
            { id: 'retail-seasonality', label: '📦 Seasonality' },
            { id: 'iot-sensor', label: '⚡ Sensor Glitches' },
            { id: 'step-change', label: '📉 Shock Shift' },
            { id: 'presentation-example', label: '🎓 Lecture Deck' },
          ].map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setSelectedPreset(preset.id);
                setIsCustomMode(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedPreset === preset.id && !isCustomMode
                  ? 'bg-[#1E293B] text-white shadow-xs'
                  : 'bg-white border border-[#DDD7CB] text-[#475569] hover:bg-[#F2EDE2]'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            onClick={() => setIsCustomMode(!isCustomMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              isCustomMode
                ? 'bg-[#E05A47] text-white shadow-xs'
                : 'bg-white border border-[#DDD7CB] text-[#475569] hover:bg-[#F2EDE2]'
            }`}
          >
            ✏️ Custom Data
          </button>
        </div>
      </div>

      {/* Custom Data Input Drawer if active */}
      {isCustomMode && (
        <div className="bg-[#FAF8F3] border border-[#E6E0D2] rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold text-[#1E293B]">
              Enter Custom Time-Series Values (comma or space-separated):
            </span>
            <span className="text-[11px] text-[#64748B]">e.g. 10, 12, 11, 15, 14, 18, 20, 19, 23, 25</span>
          </div>
          <input
            type="text"
            placeholder="10, 12, 14, 13, 16, 19, 18, 22, 25, 24, 28, 30"
            value={customInputString}
            onChange={(e) => setCustomInputString(e.target.value)}
            className="w-full bg-white border border-[#DDD7CB] rounded-xl px-4 py-2 text-sm font-mono focus:border-[#E05A47] outline-none"
          />
        </div>
      )}

      {/* Main Studio Grid: Left Canvas + Right Hyperparameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center (8 cols): Interactive Chart & Analytics */}
        <div className="lg:col-span-8 space-y-4">
          {/* Chart Header Bar */}
          <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              {/* Method Visibility Checkbox Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                <button
                  onClick={() => setShowRaw(!showRaw)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showRaw ? 'bg-slate-700 text-white' : 'bg-[#EFECE3] text-slate-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                  <span>Raw Series</span>
                </button>

                <button
                  onClick={() => setShowSma(!showSma)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showSma ? 'bg-[#EA580C] text-white' : 'bg-orange-100 text-orange-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>SMA (k={smaK})</span>
                </button>

                <button
                  onClick={() => setShowCentered(!showCentered)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showCentered ? 'bg-[#6366F1] text-white' : 'bg-indigo-100 text-indigo-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>Centered (k={centeredK})</span>
                </button>

                <button
                  onClick={() => setShowWma(!showWma)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showWma ? 'bg-[#059669] text-white' : 'bg-emerald-100 text-emerald-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>WMA</span>
                </button>

                <button
                  onClick={() => setShowEma(!showEma)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showEma ? 'bg-[#0284C7] text-white' : 'bg-sky-100 text-sky-400'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>EMA (α={emaAlpha})</span>
                </button>

                <button
                  onClick={() => setShowForecast(!showForecast)}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    showForecast ? 'bg-[#D97706] text-white' : 'bg-amber-100 text-amber-500'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white" />
                  <span>Forecast (+{forecastHorizon})</span>
                </button>
              </div>

              {/* View Switcher: Chart vs Residuals vs Table */}
              <div className="flex items-center bg-[#EDE8DC] p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('chart')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    viewMode === 'chart' ? 'bg-white text-[#1E293B] shadow-2xs' : 'text-[#64748B]'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Smoothed</span>
                </button>
                <button
                  onClick={() => setViewMode('residuals')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    viewMode === 'residuals' ? 'bg-white text-[#1E293B] shadow-2xs' : 'text-[#64748B]'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>Residuals</span>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    viewMode === 'table' ? 'bg-white text-[#1E293B] shadow-2xs' : 'text-[#64748B]'
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Data Grid</span>
                </button>
              </div>
            </div>

            {/* Dynamic Canvas Container */}
            {viewMode === 'chart' && (
              <div className="h-80 sm:h-96 w-full bg-white rounded-xl p-3 border border-[#E7E2D6] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={combinedPointsWithForecast}
                    onClick={handleChartClick}
                    margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1EFEA" vertical={false} />
                    <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E293B',
                        borderRadius: '10px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />

                    {showRaw && (
                      <Line
                        type="monotone"
                        dataKey="actual"
                        name="Raw Data (Y_t)"
                        stroke="#64748B"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        dot={{ r: 3, fill: '#64748B' }}
                        activeDot={{ r: 5 }}
                      />
                    )}
                    {showSma && (
                      <Line
                        type="monotone"
                        dataKey="sma"
                        name={`SMA (k=${smaK})`}
                        stroke="#EA580C"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    )}
                    {showCentered && (
                      <Line
                        type="monotone"
                        dataKey="centeredSma"
                        name={`Centered SMA (k=${centeredK})`}
                        stroke="#6366F1"
                        strokeWidth={2.5}
                        strokeDasharray="2 2"
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    )}
                    {showWma && (
                      <Line
                        type="monotone"
                        dataKey="wma"
                        name="WMA (Weighted)"
                        stroke="#059669"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    )}
                    {showEma && (
                      <Line
                        type="monotone"
                        dataKey="ema"
                        name={`EMA (α=${emaAlpha})`}
                        stroke="#0284C7"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    )}
                    {showForecast && (
                      <Line
                        type="monotone"
                        dataKey="forecast"
                        name={`Forecast (${forecastMethod.toUpperCase()})`}
                        stroke="#D97706"
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        dot={{ r: 4, fill: '#D97706' }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Residuals Error Mode */}
            {viewMode === 'residuals' && (
              <div className="h-80 sm:h-96 w-full bg-white rounded-xl p-3 border border-[#E7E2D6] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={residualData} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1EFEA" vertical={false} />
                    <XAxis dataKey="t" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} domain={['auto', 'auto']} />
                    <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1.5} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E293B',
                        borderRadius: '10px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {showSma && <Line type="monotone" dataKey="smaRes" name="SMA Error (Y - SMA)" stroke="#EA580C" strokeWidth={2} dot={{ r: 2 }} />}
                    {showWma && <Line type="monotone" dataKey="wmaRes" name="WMA Error (Y - WMA)" stroke="#059669" strokeWidth={2} dot={{ r: 2 }} />}
                    {showEma && <Line type="monotone" dataKey="emaRes" name="EMA Error (Y - EMA)" stroke="#0284C7" strokeWidth={2} dot={{ r: 2 }} />}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Data Grid Table View */}
            {viewMode === 'table' && (
              <div className="h-80 sm:h-96 w-full bg-white rounded-xl border border-[#E7E2D6] overflow-y-auto">
                <table className="w-full text-xs font-mono text-left">
                  <thead className="bg-[#F8F6F0] sticky top-0 border-b border-[#E6E0D2] text-[#475569]">
                    <tr>
                      <th className="p-2.5">Time</th>
                      <th className="p-2.5">Raw (Y_t)</th>
                      <th className="p-2.5 text-[#EA580C]">SMA ({smaK})</th>
                      <th className="p-2.5 text-[#6366F1]">Centered ({centeredK})</th>
                      <th className="p-2.5 text-[#059669]">WMA</th>
                      <th className="p-2.5 text-[#0284C7]">EMA ({emaAlpha})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEA]">
                    {points.map((p) => (
                      <tr key={p.t} className="hover:bg-[#FAF8F3]">
                        <td className="p-2.5 font-bold text-[#1E293B]">{p.dateLabel}</td>
                        <td className="p-2.5">{p.actual}</td>
                        <td className="p-2.5 text-[#EA580C]">{p.sma ?? '—'}</td>
                        <td className="p-2.5 text-[#6366F1]">{p.centeredSma ?? '—'}</td>
                        <td className="p-2.5 text-[#059669]">{p.wma ?? '—'}</td>
                        <td className="p-2.5 text-[#0284C7]">{p.ema ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-between mt-3 text-xs text-[#64748B]">
              <span className="italic">💡 Click any point on the chart to inspect its step-by-step formula math!</span>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1 bg-white border border-[#DDD7CB] rounded-lg text-[#1E293B] hover:bg-[#F2EDE2] font-semibold transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Interactive Calculation Breakdown Card for Selected Point */}
          {selectedPoint && (
            <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#E05A47]" />
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E293B]">
                    Step-by-Step Formula Expansion at {selectedPoint.dateLabel} (Actual = {selectedPoint.actual})
                  </h4>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EFECE3] text-[#475569]">
                  t = {selectedPoint.t}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                {/* SMA Calculation */}
                <div className="bg-white p-3 rounded-xl border border-[#E2DDD0]">
                  <span className="text-[10px] uppercase font-bold text-[#EA580C] block mb-1">
                    SMA (k={smaK})
                  </span>
                  <p className="text-[#334155] leading-relaxed">
                    SMA_{selectedPoint.t} = (Sum of last {smaK} points) / {smaK}
                  </p>
                  <p className="text-sm font-bold text-[#EA580C] mt-2">
                    = {selectedPoint.sma ?? 'Boundary null (t < k)'}
                  </p>
                </div>

                {/* WMA Calculation */}
                <div className="bg-white p-3 rounded-xl border border-[#E2DDD0]">
                  <span className="text-[10px] uppercase font-bold text-[#059669] block mb-1">
                    WMA ({parsedWmaWeights.map((w) => w.toFixed(2)).join(', ')})
                  </span>
                  <p className="text-[#334155] leading-relaxed">
                    WMA_{selectedPoint.t} = Σ (w_i × Y_{`{t-i+1}`})
                  </p>
                  <p className="text-sm font-bold text-[#059669] mt-2">
                    = {selectedPoint.wma ?? 'Boundary null (t < k)'}
                  </p>
                </div>

                {/* EMA Calculation */}
                <div className="bg-white p-3 rounded-xl border border-[#E2DDD0]">
                  <span className="text-[10px] uppercase font-bold text-[#0284C7] block mb-1">
                    EMA (α={emaAlpha})
                  </span>
                  <p className="text-[#334155] leading-relaxed">
                    EMA_{selectedPoint.t} = {emaAlpha} × {selectedPoint.actual} + {(1 - emaAlpha).toFixed(2)} × EMA_{`{t-1}`}
                  </p>
                  <p className="text-sm font-bold text-[#0284C7] mt-2">
                    = {selectedPoint.ema ?? '—'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Hyperparameters & Accuracy Leaderboard */}
        <div className="lg:col-span-4 space-y-4">
          {/* Hyperparameter Tuning Box */}
          <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#EDE8DC] pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#E05A47]" />
                <h3 className="text-sm font-bold text-[#1E293B] font-display">Hyperparameter Tuning</h3>
              </div>
              <button
                onClick={() => {
                  setSmaK(4);
                  setCenteredK(5);
                  setEmaAlpha(0.3);
                  setNoiseIntensity(1.0);
                  setForecastHorizon(4);
                }}
                className="text-[11px] text-[#64748B] hover:text-[#1E293B] flex items-center gap-1"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Noise Injection Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#475569]">Stochastic Noise Factor:</span>
                <span className="font-bold text-[#1E293B]">{(noiseIntensity * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="2.5"
                step="0.1"
                value={noiseIntensity}
                onChange={(e) => setNoiseIntensity(parseFloat(e.target.value))}
                className="w-full accent-[#E05A47] cursor-pointer"
              />
            </div>

            {/* SMA Window k */}
            <div className="pt-2 border-t border-[#EDE8DC]">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#EA580C] font-semibold">SMA Window (k):</span>
                <span className="font-bold text-[#1E293B]">{smaK} periods</span>
              </div>
              <input
                type="range"
                min="2"
                max="12"
                step="1"
                value={smaK}
                onChange={(e) => setSmaK(parseInt(e.target.value))}
                className="w-full accent-[#EA580C] cursor-pointer"
              />
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                {smaK <= 3 ? '⚡ High responsiveness' : smaK >= 8 ? '🛡️ Strong smoothing, higher lag' : 'Balanced'}
              </span>
            </div>

            {/* Centered SMA Window */}
            <div className="pt-2 border-t border-[#EDE8DC]">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#6366F1] font-semibold">Centered SMA (k):</span>
                <span className="font-bold text-[#1E293B]">{centeredK} points</span>
              </div>
              <input
                type="range"
                min="3"
                max="11"
                step="2"
                value={centeredK}
                onChange={(e) => setCenteredK(parseInt(e.target.value))}
                className="w-full accent-[#6366F1] cursor-pointer"
              />
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Boundary loss: loses {Math.floor((centeredK - 1) / 2)} points on each end.
              </span>
            </div>

            {/* WMA Weight Scheme */}
            <div className="pt-2 border-t border-[#EDE8DC]">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#059669] font-semibold">WMA Weights:</span>
                <span className="font-bold text-[#1E293B]">{wmaWeightsType}</span>
              </div>
              <div className="flex gap-1.5 mb-2">
                {(['linear', 'front-heavy', 'custom'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setWmaWeightsType(mode)}
                    className={`flex-1 py-1 text-[10px] font-semibold rounded-lg capitalize transition-all ${
                      wmaWeightsType === mode
                        ? 'bg-[#059669] text-white shadow-2xs'
                        : 'bg-white border border-[#DDD7CB] text-[#475569]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              {wmaWeightsType === 'custom' && (
                <input
                  type="text"
                  value={customWmaWeights}
                  onChange={(e) => setCustomWmaWeights(e.target.value)}
                  placeholder="0.5, 0.3, 0.2"
                  className="w-full bg-white border border-[#DDD7CB] rounded px-2 py-1 text-xs font-mono outline-none"
                />
              )}
            </div>

            {/* EMA Alpha */}
            <div className="pt-2 border-t border-[#EDE8DC]">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#0284C7] font-semibold">EMA Smoothing (α):</span>
                <span className="font-bold text-[#1E293B]">{emaAlpha.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.95"
                step="0.05"
                value={emaAlpha}
                onChange={(e) => setEmaAlpha(parseFloat(e.target.value))}
                className="w-full accent-[#0284C7] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#64748B] mt-0.5">
                <span>0.05 (Smooth)</span>
                <span>0.95 (Fast)</span>
              </div>
            </div>

            {/* Forecasting Controls */}
            <div className="pt-2 border-t border-[#EDE8DC]">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-[#D97706] font-semibold">Forecast Steps (h):</span>
                <span className="font-bold text-[#1E293B]">+{forecastHorizon}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={forecastHorizon}
                  onChange={(e) => setForecastHorizon(parseInt(e.target.value))}
                  className="w-full accent-[#D97706] cursor-pointer"
                />
                <select
                  value={forecastMethod}
                  onChange={(e) => setForecastMethod(e.target.value as any)}
                  className="bg-white border border-[#DDD7CB] rounded-lg px-2 py-1 text-xs font-mono font-bold text-[#1E293B]"
                >
                  <option value="ema">EMA</option>
                  <option value="wma">WMA</option>
                  <option value="sma">SMA</option>
                </select>
              </div>
            </div>
          </div>

          {/* Statistical Performance Metrics Leaderboard */}
          <div className="bg-[#FAF9F5] border border-[#E6E0D2] rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E293B]">
                Holdout Error & Accuracy Benchmark
              </h3>
              <span className="text-[10px] text-[#64748B]">Lower error is better</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              {/* SMA Card */}
              <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#EA580C]">SMA (k={smaK})</span>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    Smoothness: {metrics.sma.smoothness}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#1E293B]">MAE: {metrics.sma.mae}</div>
                  <div className="text-[11px] text-[#64748B]">RMSE: {metrics.sma.rmse}</div>
                </div>
              </div>

              {/* WMA Card */}
              <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#059669]">WMA</span>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    Smoothness: {metrics.wma.smoothness}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#1E293B]">MAE: {metrics.wma.mae}</div>
                  <div className="text-[11px] text-[#64748B]">RMSE: {metrics.wma.rmse}</div>
                </div>
              </div>

              {/* EMA Card */}
              <div className="bg-white p-3 rounded-xl border border-[#E2DDD0] flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#0284C7]">EMA (α={emaAlpha})</span>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    Smoothness: {metrics.ema.smoothness}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#1E293B]">MAE: {metrics.ema.mae}</div>
                  <div className="text-[11px] text-[#64748B]">RMSE: {metrics.ema.rmse}</div>
                </div>
              </div>
            </div>

            {/* Optimal Method Badge */}
            <div className="bg-[#F0EBE0] p-3 rounded-xl border border-[#DFD8C8] text-xs text-[#334155] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#1E293B]">Diagnostic Recommendation:</span>
                <p className="text-[11px] text-[#475569] mt-0.5">
                  {metrics.ema.rmse < metrics.sma.rmse && metrics.ema.rmse < metrics.wma.rmse
                    ? 'EMA currently achieves the lowest Root Mean Squared Error (RMSE) on this series due to continuous exponential recency weighting.'
                    : metrics.wma.rmse < metrics.sma.rmse
                    ? 'WMA provides superior responsiveness on current turns by emphasizing latest observation weights.'
                    : 'SMA provides clean baseline noise suppression with equal weights.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
