import type { TranslateService } from '@ngx-translate/core';

import {
  type ApiFailure,
  ApiFailureError,
  type ApiFieldError,
} from '../../../../../core/http/api-result.model';
import { applyFormFailure } from '../../../../../shared/forms/apply-form-failure';
import type { CatalogForm } from '../models/catalog-form.model';

/**
 * Khoá lỗi của dòng lặp trên dây là `Stages[2].Name`, `Items[0].Code` (card `crop-species.md` §3, `agri-products.md` §3);
 * đường dẫn control của form là `stages.2.name`. Hàm này đổi `[n]` thành đoạn `.n` để `applyFieldErrors` tìm đúng ô của
 * đúng dòng (nó chỉ cắt đoạn theo dấu chấm và hạ chữ đầu mỗi đoạn).
 */
export function rowFieldErrorKey(key: string): string {
  return key.replace(/\[(\d+)\]/g, '.$1');
}

/** Bản của lỗi với khoá `fieldErrors` đã đổi sang đường dẫn của form; lỗi không mang `fieldErrors` giữ nguyên. */
export function withRowKeys(err: ApiFailureError): ApiFailureError {
  const body = err.body;
  const fieldErrors = body?.error.fieldErrors;
  if (!body || !fieldErrors) return err;
  const mapped: Record<string, readonly ApiFieldError[]> = {};
  for (const [key, list] of Object.entries(fieldErrors)) {
    mapped[rowFieldErrorKey(key)] = [...(mapped[rowFieldErrorKey(key)] ?? []), ...list];
  }
  const next: ApiFailure = { ...body, error: { ...body.error, fieldErrors: mapped } };
  return new ApiFailureError(next, err.status);
}

/**
 * Gắn lỗi của phản hồi thất bại vào form của màn danh mục và trả câu cho khu lỗi chung (`null` = không cần). Một luật duy
 * nhất của `applyFormFailure`; thêm bước đổi khoá dòng lặp.
 */
export function applyCatalogFailure(
  form: CatalogForm,
  err: ApiFailureError,
  translate: TranslateService,
): string | null {
  return applyFormFailure(form, withRowKeys(err), translate);
}
