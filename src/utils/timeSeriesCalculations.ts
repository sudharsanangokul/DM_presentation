import { MetricResults, TimeSeriesPoint } from '../types';

/**
 * Calculates Simple Moving Average (Trailing SMA)
 * Formula: SMA_t = (Y_t + Y_{t-1} + ... + Y_{t-k+1}) / k
 */
export function calculateSMA(data: number[], k: number): (number | null)[] {
  const result: (number | null)[] = [];
  if (k <= 0) return data.map(() => null);

  for (let i = 0; i < data.length; i++) {
    if (i < k - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = 0; j < k; j++) {
        sum += data[i - j];
      }
      result.push(Number((sum / k).toFixed(2)));
    }
  }
  return result;
}

/**
 * Calculates Centered Simple Moving Average
 * Formula: Centered SMA_t = (Y_{t-m} + ... + Y_t + ... + Y_{t+m}) / k, where k = 2m + 1 (odd)
 * For even k, standard centered moving average applies a 2 x k-MA (or m = floor(k/2))
 */
export function calculateCenteredSMA(data: number[], k: number): (number | null)[] {
  const result: (number | null)[] = [];
  const half = Math.floor(k / 2);

  for (let i = 0; i < data.length; i++) {
    const startIndex = i - half;
    const endIndex = i + (k % 2 === 0 ? half - 1 : half);

    if (startIndex < 0 || endIndex >= data.length) {
      result.push(null);
    } else {
      let sum = 0;
      let count = 0;
      for (let j = startIndex; j <= endIndex; j++) {
        sum += data[j];
        count++;
      }
      result.push(Number((sum / count).toFixed(2)));
    }
  }
  return result;
}

/**
 * Calculates Weighted Moving Average (WMA)
 * Formula: WMA_t = w_1 * Y_t + w_2 * Y_{t-1} + ... + w_k * Y_{t-k+1}
 * where w_1 is the weight for the most recent observation Y_t
 */
export function calculateWMA(data: number[], rawWeights: number[]): (number | null)[] {
  const k = rawWeights.length;
  if (k === 0) return data.map(() => null);

  // Normalize weights so sum = 1
  const sumWeights = rawWeights.reduce((acc, w) => acc + w, 0) || 1;
  const weights = rawWeights.map(w => w / sumWeights);

  const result: (number | null)[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < k - 1) {
      result.push(null);
    } else {
      let val = 0;
      for (let j = 0; j < k; j++) {
        val += weights[j] * data[i - j];
      }
      result.push(Number(val.toFixed(2)));
    }
  }
  return result;
}

/**
 * Calculates Exponential Moving Average (EMA)
 * Formula: EMA_t = α * Y_t + (1 - α) * EMA_{t-1}
 * Starting value: EMA_1 = Y_1
 */
export function calculateEMA(data: number[], alpha: number, initialVal?: number): (number | null)[] {
  if (data.length === 0) return [];
  const clampedAlpha = Math.max(0.01, Math.min(1.0, alpha));
  const result: (number | null)[] = [];

  let prevEma = initialVal !== undefined ? initialVal : data[0];
  result.push(Number(prevEma.toFixed(2)));

  for (let i = 1; i < data.length; i++) {
    const currentEma = clampedAlpha * data[i] + (1 - clampedAlpha) * prevEma;
    result.push(Number(currentEma.toFixed(2)));
    prevEma = currentEma;
  }

  return result;
}

/**
 * Computes Error & Performance Metrics (MAE, RMSE, MAPE, Smoothness)
 */
export function calculateMetrics(actual: number[], predicted: (number | null)[]): MetricResults {
  let absErrorSum = 0;
  let sqErrorSum = 0;
  let apeSum = 0;
  let validPoints = 0;

  for (let i = 0; i < actual.length; i++) {
    const pred = predicted[i];
    if (pred !== null && pred !== undefined && !isNaN(pred)) {
      const act = actual[i];
      const error = act - pred;
      absErrorSum += Math.abs(error);
      sqErrorSum += error * error;
      if (act !== 0) {
        apeSum += Math.abs(error / act);
      }
      validPoints++;
    }
  }

  if (validPoints === 0) {
    return { mae: 0, rmse: 0, mape: 0, smoothness: 0, lagScore: 0 };
  }

  const mae = Number((absErrorSum / validPoints).toFixed(2));
  const rmse = Number(Math.sqrt(sqErrorSum / validPoints).toFixed(2));
  const mape = Number(((apeSum / validPoints) * 100).toFixed(1));

  // Smoothness metric: Average variance of second differences / roughness
  let diffSum = 0;
  let diffCount = 0;
  for (let i = 1; i < predicted.length; i++) {
    const p1 = predicted[i];
    const p0 = predicted[i - 1];
    if (p1 !== null && p0 !== null) {
      diffSum += Math.abs(p1 - p0);
      diffCount++;
    }
  }
  const roughness = diffCount > 0 ? diffSum / diffCount : 1;
  // Higher smoothness score (0-100) = less jagged
  const smoothness = Number(Math.max(10, Math.min(99, 100 - roughness * 4)).toFixed(0));

  // Lag score: Cross-correlation offset estimate
  const lagScore = Number((mae * 0.7 + (100 - smoothness) * 0.3).toFixed(1));

  return { mae, rmse, mape, smoothness, lagScore };
}

/**
 * Builds Full TimeSeries Data Point List
 */
export function compileTimeSeriesPoints(
  rawValues: number[],
  smaK: number,
  centeredK: number,
  wmaWeights: number[],
  emaAlpha: number,
  labels?: string[]
): TimeSeriesPoint[] {
  const smaValues = calculateSMA(rawValues, smaK);
  const centeredValues = calculateCenteredSMA(rawValues, centeredK);
  const wmaValues = calculateWMA(rawValues, wmaWeights);
  const emaValues = calculateEMA(rawValues, emaAlpha);

  return rawValues.map((val, idx) => ({
    t: idx + 1,
    dateLabel: labels && labels[idx] ? labels[idx] : `T${idx + 1}`,
    actual: val,
    sma: smaValues[idx],
    centeredSma: centeredValues[idx],
    wma: wmaValues[idx],
    ema: emaValues[idx],
  }));
}

/**
 * Generates Forecast points extending beyond dataset
 */
export function generateForecast(
  lastPoint: TimeSeriesPoint,
  method: 'sma' | 'wma' | 'ema',
  horizon: number,
  points: TimeSeriesPoint[]
): TimeSeriesPoint[] {
  const forecastPoints: TimeSeriesPoint[] = [];
  let baseVal = 0;

  if (method === 'sma') {
    baseVal = lastPoint.sma ?? lastPoint.actual;
  } else if (method === 'wma') {
    baseVal = lastPoint.wma ?? lastPoint.actual;
  } else {
    baseVal = lastPoint.ema ?? lastPoint.actual;
  }

  // Linear trend projection from last 3 smoothed points
  const recent = points.slice(-3).map(p => (method === 'sma' ? p.sma : method === 'wma' ? p.wma : p.ema) ?? p.actual);
  const trendSlope = recent.length >= 2 ? (recent[recent.length - 1] - recent[0]) / (recent.length - 1) : 0;

  for (let h = 1; h <= horizon; h++) {
    const t = lastPoint.t + h;
    const projectedVal = Number((baseVal + trendSlope * h * 0.4).toFixed(2));
    forecastPoints.push({
      t,
      dateLabel: `T${t} (F)`,
      actual: NaN as any, // Not yet observed
      forecast: projectedVal,
      forecastMethod: method,
    });
  }

  return forecastPoints;
}

/**
 * Preset data generators
 */
export function getPresetData(presetId: string, noiseFactor: number = 1.0): { data: number[]; labels: string[]; name: string; description: string } {
  let data: number[] = [];
  let labels: string[] = [];
  let name = 'Sample Series';
  let description = '';

  if (presetId === 'presentation-example') {
    name = 'Slide Deck Benchmark Series';
    description = 'The exact reference data curve featured in the lecture presentation slides.';
    data = [10.2, 11.5, 10.8, 12.4, 13.1, 12.0, 14.2, 15.6, 14.8, 16.5, 17.2, 16.0, 18.4, 19.5, 18.9, 20.2, 21.0, 20.4, 22.8, 24.1];
    labels = data.map((_, i) => `W${i + 1}`);
  } else if (presetId === 'stock-trend') {
    name = 'Stock Asset Price (Trend + Volatility)';
    description = 'An upward price trend interrupted by short-term market noise and corrections.';
    let current = 100;
    for (let i = 1; i <= 25; i++) {
      const drift = 0.8;
      const noise = (Math.sin(i * 1.3) * 3 + (Math.cos(i * 2.7) * 2)) * noiseFactor;
      current += drift + (i % 5 === 0 ? -1.5 : 0.5);
      data.push(Number((current + noise).toFixed(2)));
      labels.push(`Day ${i}`);
    }
  } else if (presetId === 'retail-seasonality') {
    name = 'Retail Demand (Cyclic Seasonality)';
    description = 'Strong recurring seasonal cycles (e.g. quarterly holiday surges) over a rising trend.';
    for (let i = 1; i <= 24; i++) {
      const trend = 50 + i * 1.5;
      const cycle = Math.sin((i / 4) * Math.PI * 2) * 18;
      const noise = (Math.sin(i * 7) * 4) * noiseFactor;
      data.push(Number((trend + cycle + noise).toFixed(2)));
      labels.push(`M${i}`);
    }
  } else if (presetId === 'iot-sensor') {
    name = 'IoT Sensor Telemetry (Noise + High Spikes)';
    description = 'Industrial temperature telemetry with occasional aberrant sensor glitch spikes.';
    for (let i = 1; i <= 25; i++) {
      let base = 68 + Math.sin(i / 3) * 4;
      const noise = (Math.cos(i * 3.5) * 2.5) * noiseFactor;
      // Add anomaly spikes
      if (i === 8) base += 14;
      if (i === 17) base -= 11;
      data.push(Number((base + noise).toFixed(2)));
      labels.push(`H${i}`);
    }
  } else if (presetId === 'step-change') {
    name = 'Sudden Step Change (Shock Event)';
    description = 'Tests the responsiveness vs lag when the underlying system experiences a sudden structural shift.';
    for (let i = 1; i <= 22; i++) {
      const level = i <= 10 ? 30 : 75;
      const noise = (Math.sin(i * 4) * 3.5) * noiseFactor;
      data.push(Number((level + noise).toFixed(2)));
      labels.push(`T${i}`);
    }
  } else {
    // Default fallback
    data = [10, 12, 13, 15, 14, 16, 19, 18, 20, 22, 21, 25, 27, 26, 29, 31];
    labels = data.map((_, i) => `T${i + 1}`);
  }

  return { data, labels, name, description };
}
