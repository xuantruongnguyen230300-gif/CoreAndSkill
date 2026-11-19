import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * Hàm dịch khoá của chính khung — gọi trong ngữ cảnh inject. Không có `TranslateService` (mã sinh dựng khung trong
 * test của nó mà không cấp dịch) thì trả lại khoá. `instant` đọc trạng thái dịch qua signal: `computed` hay template
 * gọi hàm này tính lại khi bảng dịch về.
 */
export function taoDichKhung(): (khoa: string) => string {
  const dich = inject(TranslateService, { optional: true });
  return (khoa) => (dich ? String(dich.instant(khoa)) : khoa);
}
