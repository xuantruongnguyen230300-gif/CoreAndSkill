// Kiểu công khai của `core-chart` — Design/Components/Chart.md mục *API*. Không kiểu nào của ECharts lộ ra đây
// (ADR-0174 quyết định 3): dữ liệu là mảng thường của Core, màu là tên tông trong danh sách đóng.

/** Tông màu — danh sách đóng (Chart.md mục *Bảng màu biểu đồ*). Nơi dùng không truyền mã màu hay tên biến CSS. */
export type ChartTone =
  | 'series-1'
  | 'series-2'
  | 'series-3'
  | 'series-4'
  | 'series-5'
  | 'series-6'
  | 'positive'
  | 'warning'
  | 'negative'
  | 'info'
  | 'neutral';

/** Loại vẽ của một chuỗi. `pie` luôn là vòng rỗng. */
export type ChartSeriesKind = 'bar' | 'line' | 'pie';

/** Một vị trí trên trục phân loại (với `pie`: một phần của vòng). */
export interface ChartCategory {
  readonly id: string;
  /** Nhãn đã dịch. */
  readonly label: string;
}

export interface ChartSeries {
  readonly id: string;
  /** Nhãn đã dịch. */
  readonly label: string;
  readonly kind: ChartSeriesKind;
  readonly tone: ChartTone;
  /** Tô theo điểm (`pie`, cột ngang) — thắng `tone`. */
  readonly pointTones?: readonly ChartTone[];
  /** Cùng độ dài `categories`. `null` là *chưa có dữ liệu*, không bao giờ là `0`. */
  readonly values: readonly (number | null)[];
}

/** Hàng phụ của chú thích nổi — chỉ chữ, đã thoát HTML khi vẽ. */
export interface ChartTooltipRow {
  readonly label: string;
  readonly value: string;
}

export type ChartLegendMode = 'none' | 'list' | 'toggle';

/** `data-state` của khung: `loading` gồm cả lúc thư viện đang nạp. */
export type ChartState = 'ready' | 'loading' | 'empty' | 'error';
