import {
  DOCUMENT,
  DestroyRef,
  EnvironmentProviders,
  Injectable,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';

import { CORE_I18N } from '../config/core-i18n';

/**
 * Những thứ phải đổi theo ngôn ngữ mà không nằm trong template của app (wiki-core/fe/08-i18n.md
 * §7 bảng "dễ quên", §8):
 *   - ngôn ngữ ban đầu và ngôn ngữ dự phòng — đọc từ seam `CORE_I18N.defaultLanguage`, không viết
 *     cứng ở `app.config.ts`;
 *   - thuộc tính `lang` của `<html>` — trình đọc màn hình chọn giọng, trình duyệt gợi ý dịch theo nó.
 */
@Injectable({ providedIn: 'root' })
export class DongBoNgonNgu {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  private readonly i18n = inject(CORE_I18N);
  private readonly destroyRef = inject(DestroyRef);

  batDau(): void {
    const macDinh = this.i18n.defaultLanguage;
    // Cả hai lệnh tự đăng ký nạp tệp dịch bên trong ngx-translate — không cần subscribe, và không
    // chặn khởi động chờ tệp dịch (fe-routing-guard.md §3.6).
    this.translate.setFallbackLang(macDinh);
    this.translate.use(macDinh);
    this.datLang(this.translate.getCurrentLang() ?? macDinh);

    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((e) => this.datLang(e.lang));
  }

  private datLang(ma: string): void {
    this.document.documentElement.lang = ma;
  }
}

/** Đăng ký ở `app.config.ts`, sau `provideCoreI18n` và `provideTranslateService`. */
export function provideDongBoNgonNgu(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => inject(DongBoNgonNgu).batDau());
}
