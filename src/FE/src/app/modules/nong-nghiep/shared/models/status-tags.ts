import type { CoreTone } from '../../../../shared/components/tag/public-api';

/** Một trạng thái hiện bằng `core-tag`: tông và khoá dịch nhãn (luôn có chữ, không chỉ màu). */
export interface StatusTag {
  readonly tone: CoreTone;
  readonly labelKey: string;
}

/**
 * Tông nhãn trạng thái của Pha 2 — MỘT chỗ (spec màn 52, mục C3). Cùng tông ở danh sách, bộ lọc, chi tiết, hộp xem. Nguyên tắc:
 * đang chạy, dùng được `success`; chưa tới lượt, đang chờ `info`; cần người xử lý `warning`; trễ, bị từ chối, bị huỷ `danger`;
 * đã kết thúc `none`. Màn Pha 2 nào về thì thêm bảng của nó ở đây, không khai tông ở màn. Mọi dòng là mặc định chưa duyệt (spec
 * 52, *Cần chốt chung* 4).
 */

/** Quy trình sản xuất: Bản nháp `info` · Hoạt động `success` · Dừng hoạt động `none`. */
export const PROCESS_STATUS_TAGS = {
  draft: { tone: 'info', labelKey: 'nongNghiep.productionProcesses.status.draft' },
  active: { tone: 'success', labelKey: 'nongNghiep.productionProcesses.status.active' },
  stopped: { tone: 'none', labelKey: 'nongNghiep.productionProcesses.status.stopped' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Tag riêng "Chưa xuất bản" (`hasUnpublishedChanges`) — `warning`, đi cạnh tag trạng thái của quy trình Hoạt động hay Dừng hoạt động. */
export const PROCESS_UNPUBLISHED_TAG: StatusTag = {
  tone: 'warning',
  labelKey: 'nongNghiep.productionProcesses.unpublished.tag',
};

/** Quy định xử lý dịch bệnh: Hoạt động `success` · Ngừng hoạt động `none` — cùng bảng với danh mục (`CATALOG_STATUS_TONE`). */
export const REGULATION_STATUS_TAGS = {
  active: { tone: 'success', labelKey: 'nongNghiep.chung.trangThai.active' },
  inactive: { tone: 'none', labelKey: 'nongNghiep.chung.trangThai.inactive' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Mùa vụ: Khởi tạo `info` · Trong mùa vụ `success` · Hoàn thành `none` · Đã huỷ `danger`. */
export const SEASON_STATUS_TAGS = {
  created: { tone: 'info', labelKey: 'nongNghiep.seasons.status.created' },
  running: { tone: 'success', labelKey: 'nongNghiep.seasons.status.running' },
  completed: { tone: 'none', labelKey: 'nongNghiep.seasons.status.completed' },
  cancelled: { tone: 'danger', labelKey: 'nongNghiep.seasons.status.cancelled' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/**
 * Công việc: Chưa thực hiện `none` · Chờ duyệt `info` · Chờ duyệt phát sinh `info` · Yêu cầu làm lại `warning` · Quá hạn `danger` ·
 * Hoàn thành `success` (spec màn 52, C3). Quá hạn là nhãn TÍNH (`overdue`), không là trạng thái lưu.
 */
export const TASK_STATUS_TAGS = {
  todo: { tone: 'none', labelKey: 'nongNghiep.tasks.status.todo' },
  pending: { tone: 'info', labelKey: 'nongNghiep.tasks.status.pending' },
  pendingExtra: { tone: 'info', labelKey: 'nongNghiep.tasks.status.pendingExtra' },
  rework: { tone: 'warning', labelKey: 'nongNghiep.tasks.status.rework' },
  overdue: { tone: 'danger', labelKey: 'nongNghiep.tasks.status.overdue' },
  done: { tone: 'success', labelKey: 'nongNghiep.tasks.status.done' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Nhật ký, trạng thái yêu cầu cấp phát: Không yêu cầu `none` · Chờ phê duyệt `info` · Đã phê duyệt `success` · Từ chối `danger`. */
export const REQUISITION_STATUS_TAGS = {
  none: { tone: 'none', labelKey: 'nongNghiep.diseaseDiaries.requisition.none' },
  pending: { tone: 'info', labelKey: 'nongNghiep.diseaseDiaries.requisition.pending' },
  approved: { tone: 'success', labelKey: 'nongNghiep.diseaseDiaries.requisition.approved' },
  rejected: { tone: 'danger', labelKey: 'nongNghiep.diseaseDiaries.requisition.rejected' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Kỳ dự báo: Chưa diễn ra `info` · Đang diễn ra `success` · Đã đóng `none`. */
export const FORECAST_STATUS_TAGS = {
  upcoming: { tone: 'info', labelKey: 'nongNghiep.yieldForecasts.status.upcoming' },
  running: { tone: 'success', labelKey: 'nongNghiep.yieldForecasts.status.running' },
  closed: { tone: 'none', labelKey: 'nongNghiep.yieldForecasts.status.closed' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/**
 * Pha 3 — kho vật tư (spec màn 61, CT9). Phiếu nhập, xuất: Khởi tạo `info` · Đã ghi sổ `success`; điều chuyển: Khởi tạo `info` ·
 * Đã điều chuyển `success` (nhãn `POSTED` khai ở màn). Mọi dòng là mặc định chưa duyệt (spec màn 61, *Cần chốt chung* 3).
 */
export const STOCK_DOC_STATUS_TAGS = {
  draft: { tone: 'info', labelKey: 'nongNghiep.chung.chungTu.trangThai.khoiTao' },
  posted: { tone: 'success', labelKey: 'nongNghiep.chung.chungTu.trangThai.daGhiSo' },
  /** Pha 5 — phiếu nhập nông sản chờ kho nhận duyệt `warning`, bị kho nhận từ chối `danger` (spec màn 70, NS6). */
  pendingReceipt: { tone: 'warning', labelKey: 'nongNghiep.chung.nongSan.trangThai.choDuyetKhoNhan' },
  rejected: { tone: 'danger', labelKey: 'nongNghiep.chung.nongSan.trangThai.tuChoi' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Kiểm kê: Đang kiểm kê `info` · Đã cân bằng `success`. */
export const STOCKTAKE_STATUS_TAGS = {
  counting: { tone: 'info', labelKey: 'nongNghiep.materialStocktakes.status.counting' },
  balanced: { tone: 'success', labelKey: 'nongNghiep.materialStocktakes.status.balanced' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Tồn đầu kỳ: Chưa chốt sổ `info` · Đã chốt sổ `success`. */
export const OPENING_STOCK_STATUS_TAGS = {
  draft: { tone: 'info', labelKey: 'nongNghiep.materialOpeningStocks.status.draft' },
  closed: { tone: 'success', labelKey: 'nongNghiep.materialOpeningStocks.status.closed' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Yêu cầu cấp phát: Chờ phê duyệt `info` · Đã phê duyệt `success` · Từ chối `danger`. */
export const MATERIAL_REQUISITION_STATUS_TAGS = {
  pending: { tone: 'info', labelKey: 'nongNghiep.materialRequisitions.status.pending' },
  approved: { tone: 'success', labelKey: 'nongNghiep.materialRequisitions.status.approved' },
  rejected: { tone: 'danger', labelKey: 'nongNghiep.materialRequisitions.status.rejected' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/**
 * Pha 4 — thu mua, thu hoạch (spec màn 66, P2). Kế hoạch thu mua: Khởi tạo `info` · Đang tiến hành `success` · Hoàn thành `none`.
 * Mọi dòng là mặc định chưa duyệt (spec màn 66, *Cần chốt chung* 3).
 */
export const PROCUREMENT_PLAN_STATUS_TAGS = {
  created: { tone: 'info', labelKey: 'nongNghiep.procurementPlans.status.draft' },
  inProgress: { tone: 'success', labelKey: 'nongNghiep.procurementPlans.status.inProgress' },
  completed: { tone: 'none', labelKey: 'nongNghiep.procurementPlans.status.done' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Lần thu hoạch (tính theo ngày, không có nút chuyển): Chưa diễn ra `info` · Đang tiến hành `success` · Hoàn thành `none`. */
export const HARVEST_STATUS_TAGS = {
  upcoming: { tone: 'info', labelKey: 'nongNghiep.harvests.status.upcoming' },
  running: { tone: 'success', labelKey: 'nongNghiep.harvests.status.inProgress' },
  completed: { tone: 'none', labelKey: 'nongNghiep.harvests.status.done' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Phiếu thu mua: Lưu nháp `info` · Hoàn thành `success`. */
export const PURCHASE_ORDER_STATUS_TAGS = {
  draft: { tone: 'info', labelKey: 'nongNghiep.purchaseOrders.status.draft' },
  completed: { tone: 'success', labelKey: 'nongNghiep.purchaseOrders.status.done' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Phiếu yêu cầu bán hàng: Chờ tiếp nhận `info` · Đã xác nhận `success` · Đã từ chối `danger`. */
export const SALE_REQUEST_STATUS_TAGS = {
  pending: { tone: 'info', labelKey: 'nongNghiep.saleRequests.status.pending' },
  confirmed: { tone: 'success', labelKey: 'nongNghiep.saleRequests.status.confirmed' },
  rejected: { tone: 'danger', labelKey: 'nongNghiep.saleRequests.status.rejected' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Kế hoạch kiểm soát nội bộ (spec màn 76): Mới `info` · Chờ đánh giá `warning` · Đang đánh giá `success` · Hoàn thành `none` · Hủy `danger`. */
export const CONTROL_PLAN_STATUS_TAGS = {
  new: { tone: 'info', labelKey: 'nongNghiep.controlPlans.status.new' },
  pending: { tone: 'warning', labelKey: 'nongNghiep.controlPlans.status.waiting' },
  inProgress: { tone: 'success', labelKey: 'nongNghiep.controlPlans.status.inProgress' },
  completed: { tone: 'none', labelKey: 'nongNghiep.controlPlans.status.done' },
  cancelled: { tone: 'danger', labelKey: 'nongNghiep.controlPlans.status.cancelled' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Phiếu đánh giá: Chưa làm `info` · Đang làm `warning` · Đã hoàn thành `success`; kết quả Đạt `success` · Không đạt `danger`. */
export const CONTROL_ASSESSMENT_STATUS_TAGS = {
  notStarted: { tone: 'info', labelKey: 'nongNghiep.controlAssessments.status.todo' },
  inProgress: { tone: 'warning', labelKey: 'nongNghiep.controlAssessments.status.doing' },
  completed: { tone: 'success', labelKey: 'nongNghiep.controlAssessments.status.done' },
} as const satisfies Readonly<Record<string, StatusTag>>;

export const CONTROL_RESULT_TAGS = {
  passed: { tone: 'success', labelKey: 'nongNghiep.controlAssessments.result.passed' },
  failed: { tone: 'danger', labelKey: 'nongNghiep.controlAssessments.result.failed' },
} as const satisfies Readonly<Record<string, StatusTag>>;

/** Thông báo hệ thống: Nháp `info` · Đã gửi `success`. Lịch sử: Thành công `success` · Thất bại `danger`. */
export const SYSTEM_NOTICE_STATUS_TAGS = {
  draft: { tone: 'info', labelKey: 'nongNghiep.systemNotices.status.draft' },
  sent: { tone: 'success', labelKey: 'nongNghiep.systemNotices.status.sent' },
} as const satisfies Readonly<Record<string, StatusTag>>;

export const NOTICE_LOG_STATUS_TAGS = {
  success: { tone: 'success', labelKey: 'nongNghiep.noticeHistory.status.success' },
  failed: { tone: 'danger', labelKey: 'nongNghiep.noticeHistory.status.failed' },
} as const satisfies Readonly<Record<string, StatusTag>>;
