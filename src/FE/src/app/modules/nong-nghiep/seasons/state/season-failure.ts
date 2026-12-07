import { type ApiFieldError, ApiFailureError } from '../../../../core/http/api-result.model';
import { dateText } from '../../shared/models/date-text';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Ngày trong `messageParams` (`EndDate`, `From`, `To`) đi `yyyy-MM-dd` trên dây; câu hiện cho người dùng là `dd/MM/yyyy`. */
function localizeParams(
  params: Readonly<Record<string, string>> | null,
): Readonly<Record<string, string>> | null {
  if (params === null) return null;
  return Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, ISO_DATE.test(v) ? dateText(v) : v]),
  );
}

/**
 * Chuẩn hoá lỗi ghi mùa vụ trước khi đưa vào form (card `seasons.md` §5): khoá `PlotIds[i]` (vườn thứ i đang bị mùa vụ khác
 * giữ) gộp về `PlotIds` để hiện MỘT chỗ dưới khối vườn (spec màn 55); ngày trong tham số đổi sang `dd/MM/yyyy`. Lỗi khác giữ
 * nguyên. Trả lại đúng lỗi nhận được khi không có gì để đổi.
 */
export function normalizeSeasonFailure(err: unknown): unknown {
  if (!(err instanceof ApiFailureError)) return err;
  const fieldErrors = err.body?.error.fieldErrors;
  if (!err.body || !fieldErrors) return err;
  const next: Record<string, ApiFieldError[]> = {};
  for (const [key, list] of Object.entries(fieldErrors)) {
    const name = key.replace(/\[\d+\]$/, '');
    const mapped = list.map((l) => ({ ...l, messageParams: localizeParams(l.messageParams) }));
    next[name] = [...(next[name] ?? []), ...mapped];
  }
  return new ApiFailureError(
    { ...err.body, error: { ...err.body.error, fieldErrors: next } },
    err.status,
  );
}
