import type {
  ChartCategory,
  ChartLegendMode,
  ChartSeries,
} from '../../../../shared/components/chart/public-api';

/**
 * Mọi thứ một khối biểu đồ của dashboard cần để vẽ: chữ đã dịch (tiêu đề, phụ đề của thẻ do màn đặt, hiện ngay cả khi chưa
 * có số), dữ liệu đã ánh xạ sang kiểu của `core-chart`, hàm định dạng. Dựng ở `state/home-charts.ts` (hàm thuần) —
 * component chỉ chuyển nó xuống `core-card` và `core-chart`.
 */
export interface HomeChartBlock {
  readonly id: 'tasks' | 'seasons' | 'diary';
  readonly title: string;
  readonly subtitle: string;
  /** Tên biểu đồ (nhãn khung, tiêu đề hộp "Xem bảng số"). */
  readonly label: string;
  /** Câu kết luận tính từ chính dữ liệu đang vẽ (WCAG 1.1.1). */
  readonly summary: string;
  readonly categories: readonly ChartCategory[];
  readonly series: readonly ChartSeries[];
  readonly legend: ChartLegendMode;
  readonly valueFormat: (value: number) => string;
  readonly axisFormat: (value: number) => string;
  readonly legendValues: ((categoryIndex: number) => string | null) | null;
  /** Không có gì để vẽ — thẻ chứa hiện `state="empty"` với câu `emptyText`. */
  readonly empty: boolean;
  readonly emptyText: string;
}
