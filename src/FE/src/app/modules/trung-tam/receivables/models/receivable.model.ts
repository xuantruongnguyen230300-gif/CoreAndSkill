import type { CoreTone } from '../../../../shared/components/tag/public-api';

/** Ba trạng thái của một khoản, suy ra từ tổng đã thu so với số phải thu (HP-BR-05). Giá trị trùng mã trên dây. */
export type ReceivableStatus = 'unpaid' | 'partial' | 'paid';
/** Nguồn của giao dịch thu (HP-BR-07). `adjustment` chỉ do lệnh Đánh dấu đã thanh toán sinh ra. */
export type PaymentSource = 'cash' | 'bank_transfer' | 'adjustment';
/** Hai nguồn người dùng ghi tay ở hộp Ghi nhận thu tiền. */
export type ManualPaymentSource = 'cash' | 'bank_transfer';

/** Model màn hình của khoản phải thu — Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md, mục Học phí. */
export interface Receivable {
  readonly id: string;
  readonly studentId: string;
  readonly studentName: string;
  readonly classId: string;
  readonly className: string;
  /** Ngày đầu tháng `yyyy-MM-01`. */
  readonly billingMonth: string;
  readonly amount: number;
  readonly paid: number;
  readonly remaining: number;
  readonly status: ReceivableStatus;
  readonly referenceCode: string;
  /** Số giao dịch chưa huỷ — khác 0 thì khoá "Xoá khoản" (HP-TB-07). */
  readonly paymentCount: number;
  readonly note: string | null;
  /** Token đồng thời, chuỗi mờ — chỉ gửi lại khi sửa số phải thu. */
  readonly version: string;
}

/** Ba số của dải tổng — toàn bộ khoản khớp bộ lọc, mọi trang. */
export interface ReceivableTotals {
  readonly amount: number;
  readonly paid: number;
  readonly remaining: number;
}

export interface Payment {
  readonly id: string;
  readonly amount: number;
  /** `yyyy-MM-dd`, giờ trung tâm. */
  readonly paidDate: string;
  readonly source: PaymentSource;
  /** Có thì giao dịch đến từ ngân hàng 📐: không huỷ được (HP-BR-09). */
  readonly externalTxnId: string | null;
  readonly note: string | null;
  readonly recordedBy: string | null;
}

/** Trạng thái MỚI của khoản sau khi ghi nhận hay đánh dấu — nuôi toast HP-TB-05. */
export interface PaymentRecorded {
  readonly status: ReceivableStatus;
  readonly paid: number;
  readonly remaining: number;
}

/** Kết quả Tạo phiếu thu tháng (HP-TB-02). */
export interface MonthlyResult {
  readonly month: string;
  readonly createdCount: number;
  readonly existingCount: number;
  /** Lớp chưa tạo được: chưa có mức học phí hoặc chưa chạy ở tháng đó (HP-TB-01). */
  readonly skippedClasses: readonly { readonly classId: string; readonly className: string }[];
}

/** Mục của ô chọn Lớp: `subjectName` là mô tả. */
export interface ClassOption {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
}

/** Mục của ô chọn Học sinh: `birthDate`, `schoolClass` phân biệt trùng họ tên. */
export interface StudentOption {
  readonly id: string;
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
}

export const RECEIVABLE_STATUSES: readonly ReceivableStatus[] = ['unpaid', 'partial', 'paid'];
/** Hai trạng thái là "còn nợ" — ô Trạng thái của "xem ai còn nợ" (HP-AC-04.1). */
export const DEBT_STATUSES: readonly ReceivableStatus[] = ['unpaid', 'partial'];

export const STATUS_LABEL_KEY: Readonly<Record<ReceivableStatus, string>> = {
  unpaid: 'trungTam.receivables.status.unpaid',
  partial: 'trungTam.receivables.status.partial',
  paid: 'trungTam.receivables.status.paid',
};

/** Tông nhãn trạng thái — bảng tông của spec màn: Chưa đóng `warning`, Đóng một phần `info`, Đã đóng đủ `success`. */
export const STATUS_TONE: Readonly<Record<ReceivableStatus, CoreTone>> = {
  unpaid: 'warning',
  partial: 'info',
  paid: 'success',
};

export const SOURCE_LABEL_KEY: Readonly<Record<PaymentSource, string>> = {
  cash: 'trungTam.receivables.source.cash',
  bank_transfer: 'trungTam.receivables.source.bankTransfer',
  adjustment: 'trungTam.receivables.source.adjustment',
};

/** Tên tham số lọc trên URL và trên dây (card danh sách khoản) — tên trên URL = tên trên dây (fe-architecture.md §2.8 luật 2). */
export const RECEIVABLE_FILTER = {
  month: 'month',
  classId: 'classId',
  studentId: 'studentId',
  status: 'status',
} as const;

/** Trần độ dài: số tiền 15 chữ số (`numeric(18,0)` có dư), ghi chú `varchar(500)`. Chặn sớm, máy chủ vẫn phán quyết cuối. */
export const RECEIVABLE_MAX = { amount: 15, note: 500 } as const;

/** Mã lỗi riêng của module (`ReceivableErrors`, `ReceivableDomainErrors`) — câu ở `loi.<mã>` của `public/i18n-app/vi.json`. */
export const RECEIVABLE_ERROR = {
  notFound: 'TRUNGTAM.RECEIVABLE.NOT_FOUND',
  paymentNotFound: 'TRUNGTAM.PAYMENT.NOT_FOUND',
  classNotFound: 'TRUNGTAM.RECEIVABLE.CLASS_NOT_FOUND',
  monthTooFar: 'TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR',
  amountBelowPaid: 'TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID',
  amountExceedsRemaining: 'TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING',
  alreadyPaid: 'TRUNGTAM.RECEIVABLE.ALREADY_PAID',
  hasPayments: 'TRUNGTAM.RECEIVABLE.HAS_PAYMENTS',
  reasonRequired: 'TRUNGTAM.RECEIVABLE.REASON_REQUIRED',
  notCancellable: 'TRUNGTAM.PAYMENT.NOT_CANCELLABLE',
} as const;

/** Mã đồng thời của Core: lệnh ghi tiền đồng thời cùng một khoản → 409, màn tải lại khoản. */
export const CONCURRENCY_CONFLICT = 'CORE.CONCURRENCY.CONFLICT';
