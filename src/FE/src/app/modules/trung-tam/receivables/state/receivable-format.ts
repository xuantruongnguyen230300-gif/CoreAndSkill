import {
  ApiFailure,
  ApiFailureError,
  type MessageParams,
} from '../../../../core/http/api-result.model';
import { displayMoney } from '../../../../shared/pipes/format/format-number';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../classes/state/class-fee-lookup';

/** "800.000 ₫" theo mặc định định dạng của ứng dụng. */
export function moneyText(value: number, format: FormatDefaults): string {
  return displayMoney(value, { locale: format.locale, currency: format.currency });
}

/** Số đồng từ ô `numeric`: chỉ chữ số mới là số; trống, chữ, số âm hay số lẻ là `null`. */
export function parseMoney(raw: string | null | undefined): number | null {
  const v = (raw ?? '').trim();
  return /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : null;
}

/**
 * Đổi `messageParams` của lỗi Học phí sang dạng đọc được trước khi dịch câu: BE gửi khoá PascalCase với giá trị thô —
 * `MaxMonth` là ngày đầu tháng `yyyy-MM-dd` (thành `MM/yyyy`), `Paid` và `Remaining` là số đồng (thành tiền có phân cách).
 * Khoá khác giữ nguyên. Lỗi không mang tham số trả lại chính nó. Dùng trước `applyFormFailure`/`dichLoi`, nên câu của mọi
 * `loi.TRUNGTAM.*` đọc đúng chỗ giữ `{{MaxMonth}}`, `{{Paid}}`, `{{Remaining}}`.
 */
export function withReadableParams(err: ApiFailureError, format: FormatDefaults): ApiFailureError {
  const body = err.body;
  const params = body?.error.messageParams;
  if (!body || !params) return err;
  const readable: Record<string, string> = { ...params };
  const maxMonth = params['MaxMonth'];
  if (maxMonth !== undefined) readable['MaxMonth'] = monthLabel(maxMonth) || maxMonth;
  for (const key of ['Paid', 'Remaining'] as const) {
    const raw = params[key];
    if (raw !== undefined && raw !== '' && Number.isFinite(Number(raw))) {
      readable[key] = moneyText(Number(raw), format);
    }
  }
  const next: ApiFailure = {
    ...body,
    error: { ...body.error, messageParams: readable as MessageParams },
  };
  return new ApiFailureError(next, err.status);
}
