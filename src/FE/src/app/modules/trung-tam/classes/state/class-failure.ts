import { ApiFailureError } from '../../../../core/http/api-result.model';

/**
 * Khoá `fieldErrors` của một dòng lịch có thể mang chỉ số dạng `Schedules[1].EndTime`; `FormGroup.get` đọc đường dẫn
 * `schedules.1.endTime`. Một bước đổi, ở đây, trước khi `applyFormFailure` gắn lỗi vào ô — khoá không có chỉ số không đổi.
 */
export function withDottedIndexKeys(err: ApiFailureError): ApiFailureError {
  const body = err.body;
  const fieldErrors = body?.error.fieldErrors;
  if (!body || !fieldErrors) return err;
  const converted = Object.fromEntries(
    Object.entries(fieldErrors).map(([khoa, loi]) => [khoa.replace(/\[(\d+)\]/g, '.$1'), loi]),
  );
  return new ApiFailureError(
    { ...body, error: { ...body.error, fieldErrors: converted } },
    err.status,
  );
}
