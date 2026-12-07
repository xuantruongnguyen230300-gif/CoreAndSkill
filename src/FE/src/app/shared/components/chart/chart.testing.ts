import { type ChartEngineLoader, setChartEngineLoader } from './src/chart-engine';

/**
 * Thay đường nạp thư viện bằng bản giả trong spec (không nạp ECharts thật); gọi không đối số để trả lại đường thật.
 * Chỉ dành cho test — không có trong `public-api.ts`.
 */
export function thayDuongNapBieuDo(loader?: ChartEngineLoader): void {
  setChartEngineLoader(loader);
}

export type { ChartEngine, ChartInstance } from './src/chart-engine';
