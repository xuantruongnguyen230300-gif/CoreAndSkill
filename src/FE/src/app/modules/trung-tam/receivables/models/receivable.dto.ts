/**
 * Hình dạng trên dây của Học phí — card `docs/contracts/du-an/receivables.md`, `payments.md` (khớp `ReceivableDto.cs` của BE). Chỉ
 * `services/` được import tệp này (fe-api-client.md §4.1, luật F10). Tiền là số nguyên đồng; ngày `yyyy-MM-dd`.
 */
export type ReceivableStatusDto = 'unpaid' | 'partial' | 'paid';
export type PaymentSourceDto = 'cash' | 'bank_transfer' | 'adjustment';

/** Một hình dạng cho dòng danh sách và chi tiết. `paid`, `remaining`, `status`, `paymentCount` là số suy ra (HP-BR-05). */
export interface ReceivableDto {
  readonly id: string;
  readonly enrollmentId: string;
  readonly studentId: string;
  readonly studentName: string;
  readonly classId: string;
  readonly className: string;
  /** Ngày ĐẦU tháng học phí. */
  readonly billingMonth: string;
  readonly amount: number;
  readonly paid: number;
  readonly remaining: number;
  readonly status: ReceivableStatusDto;
  readonly referenceCode: string;
  readonly paymentCount: number;
  readonly note: string | null;
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

/** `GET receivables/totals`: ba tổng của TOÀN BỘ khoản khớp cùng bộ lọc với danh sách. */
export interface ReceivableTotalsDto {
  readonly count: number;
  readonly amount: number;
  readonly paid: number;
  readonly remaining: number;
}

/** Một giao dịch thu chưa huỷ. `paidDate` là ngày thu theo giờ trung tâm — màn hiện ngày này. */
export interface PaymentDto {
  readonly id: string;
  readonly amount: number;
  readonly paidAt: string;
  readonly paidDate: string;
  readonly source: PaymentSourceDto;
  readonly externalTxnId: string | null;
  readonly note: string | null;
  readonly recordedBy: string | null;
  readonly createdAt: string | null;
}

/** `data` của ghi nhận thu tiền và đánh dấu đã thanh toán: trạng thái MỚI của khoản. */
export interface PaymentRecordedDto {
  readonly paymentId: string;
  readonly status: ReceivableStatusDto;
  readonly paid: number;
  readonly remaining: number;
}

export interface SkippedClassDto {
  readonly classId: string;
  readonly className: string;
  /** `not_running` | `no_fee` — màn dùng chung một câu cho cả hai (HP-TB-01). */
  readonly reason: string;
}

/** `data` của Tạo phiếu thu tháng; `month` là ngày đầu tháng đã tạo. */
export interface MonthlyResultDto {
  readonly month: string;
  readonly createdCount: number;
  readonly existingCount: number;
  readonly skippedClasses: readonly SkippedClassDto[];
}

/** Mục của ô chọn Lớp — `GET receivables/class-options`, mảng trần. */
export interface ClassOptionDto {
  readonly id: string;
  readonly name: string;
  readonly subjectName: string;
}

/** Mục của ô chọn Học sinh — `GET receivables/student-options`, mảng trần, mọi trạng thái học sinh. */
export interface StudentOptionDto {
  readonly id: string;
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
}

/** Thân `POST receivables/monthly`: `classId` vắng = mọi lớp. */
export interface CreateMonthlyPayload {
  readonly month: string;
  readonly classId?: string;
}

/** Thân `POST receivables/{id}/payments` — chỉ `cash`, `bank_transfer` (HP-BR-07). */
export interface RecordPaymentPayload {
  readonly amount: number;
  readonly paidDate: string;
  readonly source: 'cash' | 'bank_transfer';
  readonly note?: string;
}

/** Thân `PUT receivables/{id}`. */
export interface UpdateAmountPayload {
  readonly amount: number;
  readonly reason: string;
  readonly version: string;
}
