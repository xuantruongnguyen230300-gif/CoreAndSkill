import type {
  ChartCategory,
  ChartLegendMode,
  ChartSeries,
  ChartTone,
  ChartTooltipRow,
} from '../../../../shared/components/chart/public-api';

/** Một môn trong chú giải riêng của khối theo lớp: chấm màu và tên (Screens/43 — chú giải liệt kê các môn có mặt). */
export interface HomeLegendSubject {
  readonly name: string;
  readonly tone: ChartTone;
}

/** Bốn khối biểu đồ của trang, theo tên. */
export interface HomeChartBlocks {
  readonly revenue: HomeChartBlock;
  readonly bySubject: HomeChartBlock;
  readonly byClass: HomeChartBlock;
  readonly attendance: HomeChartBlock;
}

/**
 * Mọi thứ một khối biểu đồ của trang chủ cần để vẽ: chữ đã dịch (tiêu đề, phụ đề của thẻ do màn đặt, hiện ngay cả khi chưa có số), dữ liệu đã ánh xạ sang kiểu của `core-chart`, hàm định
 * dạng. Dựng ở `state/home-charts.ts` (hàm thuần) — component chỉ chuyển nó xuống `core-card` và `core-chart`.
 */
export interface HomeChartBlock {
  readonly id: 'revenue' | 'by-subject' | 'by-class' | 'attendance';
  /** Tên biểu đồ (nhãn khung, tiêu đề hộp "Xem bảng số"). */
  readonly label: string;
  /** Câu kết luận tính từ chính dữ liệu đang vẽ (WCAG 1.1.1). */
  readonly summary: string;
  readonly categories: readonly ChartCategory[];
  readonly series: readonly ChartSeries[];
  readonly horizontal: boolean;
  readonly legend: ChartLegendMode;
  readonly valueFormat: (value: number) => string;
  readonly axisFormat: (value: number) => string;
  readonly legendValues: ((categoryIndex: number) => string | null) | null;
  readonly tooltipRows: (categoryIndex: number) => readonly ChartTooltipRow[];
  readonly highlightIndex: number | null;
  readonly highlightLabel: string | null;
  /** Nhãn HTML giữa vòng của `pie` (tổng Đã thu); `null` ở khối không phải vòng. */
  readonly center: string | null;
  /** Chú giải môn riêng của khối theo lớp (chú giải của `core-chart` chỉ liệt kê chuỗi, không liệt kê môn); rỗng ở khối khác. */
  readonly subjectLegend: readonly HomeLegendSubject[];
  /** Không có gì để vẽ — thẻ chứa hiện `state="empty"` với câu `emptyText` (CH-TB-09). */
  readonly empty: boolean;
  readonly emptyText: string;
}
