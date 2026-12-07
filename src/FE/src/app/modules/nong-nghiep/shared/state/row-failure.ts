import { ApiFailureError, type ApiFieldError } from '../../../../core/http/api-result.model';
import { withRowKeys } from '../catalog/state/catalog-failure';
import { dateText } from '../models/date-text';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Chuẩn hoá lỗi ghi của form có khối dòng lặp trước khi đưa vào `applyFormFailure`: khoá `Periods[2].Name` thành đường dẫn của
 * form `periods.2.name` (`withRowKeys`); ngày trong `messageParams` (`From`, `To`) đổi từ `yyyy-MM-dd` sang `dd/MM/yyyy` để câu
 * nêu đúng khoảng ngày. Lỗi không mang `fieldErrors` trả nguyên.
 */
export function normalizeRowFailure(err: unknown): unknown {
  if (!(err instanceof ApiFailureError)) return err;
  const mapped = withRowKeys(err);
  const fieldErrors = mapped.body?.error.fieldErrors;
  if (!mapped.body || !fieldErrors) return mapped;
  const next: Record<string, readonly ApiFieldError[]> = {};
  for (const [key, list] of Object.entries(fieldErrors)) {
    next[key] = list.map((l) =>
      l.messageParams === null
        ? l
        : {
            ...l,
            messageParams: Object.fromEntries(
              Object.entries(l.messageParams).map(([k, v]) => [
                k,
                typeof v === 'string' && ISO_DATE.test(v) ? dateText(v) : v,
              ]),
            ),
          },
    );
  }
  return new ApiFailureError(
    { ...mapped.body, error: { ...mapped.body.error, fieldErrors: next } },
    err.status,
  );
}
