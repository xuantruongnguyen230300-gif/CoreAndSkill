import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * Hàm dịch khoá của Filter — gọi trong ngữ cảnh inject. `TranslateService` tiêm tuỳ chọn: không có thì trả lại
 * chính khoá (Filter.md, mục Khoá i18n). `instant` đọc trạng thái dịch qua signal nên `computed` và template gọi hàm
 * này tính lại khi bảng dịch về.
 */
export function taoDichLoc(): (khoa: string, thamSo?: Record<string, unknown>) => string {
  const dich = inject(TranslateService, { optional: true });
  return (khoa, thamSo) => (dich ? String(dich.instant(khoa, thamSo)) : khoa);
}
