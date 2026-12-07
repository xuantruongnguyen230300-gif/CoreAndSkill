// Ranh giới giữa `core-chart` và thư viện vẽ (ADR-0174 quyết định 3, 4, 12): phần còn lại của component chỉ thấy hai
// giao diện nhỏ này. Thư viện nạp bằng `import()` động MỘT tệp (`echarts-nap.ts`); không nơi nào import tĩnh nó.

export interface ChartInstance {
  /** `replace`: thay toàn bộ cấu hình (không hoạt cảnh gộp) — đổi cấu trúc, đổi theme. */
  setOption(option: Record<string, unknown>, replace: boolean): void;
  resize(): void;
  dispose(): void;
}

export interface ChartEngine {
  create(element: HTMLElement): ChartInstance;
}

export type ChartEngineLoader = () => Promise<ChartEngine>;

const loadReal: ChartEngineLoader = () => import('./echarts-nap').then((m) => m.engine);

let loader: ChartEngineLoader = loadReal;
let pending: Promise<ChartEngine> | null = null;

/** Nạp một lần; nạp hỏng thì lần gọi sau (nút "Thử lại") nạp lại. */
export function loadChartEngine(): Promise<ChartEngine> {
  pending ??= loader().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}

/** Cho test thay đường nạp (gắn `chart.testing.ts`); gọi không đối số để trả lại đường thật. */
export function setChartEngineLoader(next?: ChartEngineLoader): void {
  loader = next ?? loadReal;
  pending = null;
}
