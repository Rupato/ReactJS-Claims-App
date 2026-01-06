export interface PerformanceMetric {
  name: string;
  value: string;
  status: 'good' | 'warning' | 'poor';
  description: string;
}

export interface UserTiming {
  name: string;
  startTime: number;
  duration: number;
  type: 'mark' | 'measure';
}

export interface PerformanceTab {
  id: 'metrics' | 'timings' | 'resources';
  label: string;
  count: number;
}

export interface BundleAnalysis {
  mainBundle: string;
  vendorLibraries: string;
  cssBundle: string;
}

export interface CachePerformance {
  hitRate: string;
  cacheSize: string;
  networkRequests: number;
}
