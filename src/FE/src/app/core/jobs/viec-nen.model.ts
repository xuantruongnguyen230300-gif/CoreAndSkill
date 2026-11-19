import { BusinessCode, MessageParams } from '../http/api-result.model';

/** Đúng tập giá trị cột `status` của `core.job` (jobs.md §1). `cancelled` là giá trị dành sẵn — v1 chưa có đường nào đặt nó. */
export type TrangThaiViecNen = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';

const TRANG_THAI_CUOI: ReadonlySet<TrangThaiViecNen> = new Set([
  'succeeded',
  'failed',
  'cancelled',
]);

/** Trạng thái sau đó việc không đổi nữa — FE dừng hỏi (jobs.md §1 *Ghi chú*). */
export function laTrangThaiCuoi(status: TrangThaiViecNen): boolean {
  return TRANG_THAI_CUOI.has(status);
}

/** Lý do việc `failed`. `code` là một trong ba mã `CORE.JOB.*` — dịch bằng `dichLoi`, không đọc `message`. */
export interface LoiViecNen {
  readonly code: BusinessCode;
  readonly message: string;
  readonly messageParams: MessageParams | null;
}

/** Một lần đọc trạng thái việc nền. */
export interface ViecNen<TKetQua> {
  readonly id: string;
  /** Loại việc, do luồng khởi tạo đặt (cột `type`). */
  readonly kind: string;
  readonly status: TrangThaiViecNen;
  /** 0–100. */
  readonly progress: number;
  readonly createdAt: Date | null;
  readonly finishedAt: Date | null;
  /** Chỉ có khi `succeeded`. */
  readonly result: TKetQua | null;
  readonly resultFileId: string | null;
  /** Chỉ có khi `failed`. */
  readonly error: LoiViecNen | null;
  /** `traceId` của phản hồi lần hỏi này — việc nền không có mã theo dõi riêng. */
  readonly traceId: string;
}
