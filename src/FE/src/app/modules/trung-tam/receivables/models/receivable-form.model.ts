import type { FormControl, FormGroup } from '@angular/forms';

import type { ManualPaymentSource } from './receivable.model';

/**
 * Hình dạng form của các hộp Học phí — MỘT nơi khai để store và component hộp cùng nói về chúng mà component không phải
 * import store (ADR-0049 điều 4). Tên control trùng tên trường của request (fe-ui-conventions.md §6.1). Ô số tiền là chuỗi
 * chữ số (ô `numeric`), đổi thành số lúc gửi.
 */
export type CreateMonthlyForm = FormGroup<{
  /** Ngày đầu tháng `yyyy-MM-01`. */
  month: FormControl<string>;
  /** `null` = mọi lớp. */
  classId: FormControl<string | null>;
}>;

export type PaymentForm = FormGroup<{
  amount: FormControl<string>;
  paidDate: FormControl<string | null>;
  source: FormControl<ManualPaymentSource>;
  note: FormControl<string>;
}>;

export type EditAmountForm = FormGroup<{
  amount: FormControl<string>;
  reason: FormControl<string>;
}>;

/** Form của hai hộp chỉ có một ô lý do: Đánh dấu đã thanh toán và Huỷ giao dịch. */
export type ReasonForm = FormGroup<{ reason: FormControl<string> }>;

/** Câu lỗi dưới từng ô — `null` là chưa có lỗi để hiện. Khoá là tên control. */
export interface CreateMonthlyFormErrors {
  readonly month: string | null;
  readonly classId: string | null;
}

export interface PaymentFormErrors {
  readonly amount: string | null;
  readonly paidDate: string | null;
  readonly source: string | null;
  readonly note: string | null;
}

export interface EditAmountFormErrors {
  readonly amount: string | null;
  readonly reason: string | null;
}

export interface ReasonFormErrors {
  readonly reason: string | null;
}

/** Một lựa chọn của ô `core-combobox`. */
export interface ReceivableOption {
  readonly key: string;
  readonly label: string;
  readonly description?: string;
}

/** Một tháng của ô `select`: `value` là ngày đầu tháng, `label` là `MM/yyyy`. */
export interface MonthOption {
  readonly value: string;
  readonly label: string;
}
