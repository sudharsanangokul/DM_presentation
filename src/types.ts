export type SmoothingMethodType = 'raw' | 'sma' | 'centeredSma' | 'wma' | 'ema';

export interface TimeSeriesPoint {
  t: number;
  dateLabel: string;
  actual: number;
  sma?: number | null;
  centeredSma?: number | null;
  wma?: number | null;
  ema?: number | null;
  forecast?: number | null;
  forecastMethod?: SmoothingMethodType;
}

export interface MetricResults {
  mae: number;
  rmse: number;
  mape: number;
  smoothness: number;
  lagScore: number;
}

export interface DatasetPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  generate: () => number[];
}

export interface SlideData {
  id: number;
  numberStr: string;
  sectionTag?: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  formulaTitle?: string;
  formulaLatex?: string;
  formulaNote?: string;
  interactiveType?: 'intro' | 'noise-filter' | 'sma-calc' | 'centered-timeline' | 'wma-weights' | 'ema-decay' | 'multi-chart-read' | 'parameter-matrix' | 'best-practices' | 'sources-summary';
  highlightBox?: {
    title: string;
    text: string;
  };
  sources?: {
    author: string;
    book: string;
    edition: string;
    year: string;
    publisher: string;
  }[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
