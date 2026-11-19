import { DATE_PIPE_DEFAULT_OPTIONS, registerLocaleData } from '@angular/common';
import {
  EnvironmentProviders,
  InjectionToken,
  LOCALE_ID,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';

/** Khai ở core vì CORE_I18N cấp nó; code: mã BCP 47, nativeName: tên viết bằng CHÍNH ngôn ngữ đó. */
export interface LanguageOption {
  readonly code: string;
  readonly nativeName: string;
  /**
   * Khuôn ngày giờ của pipe `date` khi template không nêu đối số (fe-ui-conventions.md §5.5), ví dụ
   * `HH:mm dd/MM/y`. Bắt buộc: thêm ngôn ngữ mà quên khuôn thì lỗi biên dịch, không phải khuôn
   * Anh-Mỹ lặng lẽ.
   */
  readonly dateTimeFormat: string;
  /**
   * Dữ liệu locale của chính mã trên — `import localeXx from '@angular/common/locales/<mã>'` ở
   * composition root. Không nạp được từ một chuỗi lúc chạy, nên mục ngôn ngữ mang nó theo
   * (ADR-0063, ADR-0057).
   */
  readonly localeData: unknown;
}

export interface CoreI18n {
  /** Một mục ⇒ bộ chọn ngôn ngữ không render (F2). */
  readonly languages: readonly LanguageOption[];
  /** MÃ — phải là `code` của một mục trong `languages`. */
  readonly defaultLanguage: string;
  /** Đường dẫn thư mục tệp dịch, TẦNG SAU ghi đè tầng trước. F0 chỉ có tầng Core. */
  readonly sources: readonly string[];
}

export const CORE_I18N = new InjectionToken<CoreI18n>('CORE_I18N');

/**
 * Mã ngôn ngữ hiện hành của ứng dụng — chính giá trị `provideCoreI18n` cấp. Code ngoài seam cần mã đó (hàm định
 * dạng ở `shared/pipes/format/`) đọc qua hàm này thay vì nêu token cấp nó: luật F36 giữ hai chuỗi của nó ở MỘT tệp,
 * nên chỗ thứ hai nói về mã ngôn ngữ chỉ là một lời gọi tới đây. Gọi trong ngữ cảnh inject.
 */
export function injectCoreLocale(): string {
  return inject(LOCALE_ID);
}

/**
 * Seam ngôn ngữ — luật F36, ADR-0063: `LOCALE_ID` và dữ liệu locale của pipe đến từ ĐÂY, không cấp
 * riêng ở `app.config.ts`. Ba chỗ cùng nói một mã ngôn ngữ mà không chỗ nào biết chỗ kia thì dự án
 * hạ nguồn đổi `defaultLanguage` sẽ có câu chữ một ngôn ngữ còn ngày tháng ngôn ngữ khác — pipe
 * không báo lỗi (08-i18n.md §6.2). Thêm một ngôn ngữ = thêm một mục ở đây, không sửa gì khác.
 */
export function provideCoreI18n(i18n: CoreI18n): EnvironmentProviders {
  const macDinh = i18n.languages.find((ngonNgu) => ngonNgu.code === i18n.defaultLanguage);
  if (macDinh === undefined) {
    throw new Error(
      `CORE_I18N.defaultLanguage '${i18n.defaultLanguage}' không có mục nào trong languages.`,
    );
  }
  // Angular chỉ đóng gói sẵn locale en-US: không đăng ký thì pipe date/number im lặng rơi về khuôn
  // Anh-Mỹ. Đăng ký cho MỌI ngôn ngữ đã khai, không riêng ngôn ngữ mặc định — bộ chọn ngôn ngữ
  // (F2) đổi được sang bất kỳ mục nào trong danh sách.
  for (const ngonNgu of i18n.languages) {
    registerLocaleData(ngonNgu.localeData, ngonNgu.code);
  }
  return makeEnvironmentProviders([
    { provide: CORE_I18N, useValue: i18n },
    { provide: LOCALE_ID, useValue: i18n.defaultLanguage },
    // Chỉ `dateFormat`, không `timezone`: múi giờ là của trình duyệt người dùng.
    { provide: DATE_PIPE_DEFAULT_OPTIONS, useValue: { dateFormat: macDinh.dateTimeFormat } },
  ]);
}
