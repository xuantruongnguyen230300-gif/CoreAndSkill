import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';

/**
 * Khoá `fieldErrors` có chỉ số của máy chủ (`Groups[0].Items[1].QuestionId`, `Options[2].Text`, `Answers[<id>]`) → khoá phân
 * cấp bằng dấu chấm (`Groups.0.Items.1.QuestionId`). `applyFormFailure` đổi chữ cái đầu mỗi đoạn thành chữ thường rồi tra
 * `form.get('groups.0.items.1.questionId')` — chạy với `FormArray` (chỉ số) và `FormGroup` đặt tên theo id (`answers.<id>`).
 * Khoá không có chỉ số giữ nguyên; lỗi không có envelope hay không có `fieldErrors` trả lại chính nó.
 */
export function withIndexedFieldKeys(err: unknown): unknown {
  if (!(err instanceof ApiFailureError) || err.body?.error.fieldErrors == null) return err;
  const entries = Object.entries(err.body.error.fieldErrors);
  if (!entries.some(([key]) => key.includes('['))) return err;
  const fieldErrors = Object.fromEntries(
    entries.map(([key, codes]) => [key.replace(/\[([^\]]+)\]/g, '.$1'), codes]),
  );
  const body: ApiFailure = {
    ...err.body,
    error: { ...err.body.error, fieldErrors },
  };
  return new ApiFailureError(body, err.status);
}
