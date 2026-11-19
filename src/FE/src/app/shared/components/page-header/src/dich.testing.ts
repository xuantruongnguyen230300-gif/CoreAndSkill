import type { Provider } from '@angular/core';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

/** Bản dịch giả của spec PageHeader: đúng hai khoá `chung.duongDan.*` mà component đọc (PageHeader.md mục *Khoá i18n*). */
class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { duongDan: { nhan: 'Đường dẫn trang', them: 'Thêm' } } });
  }
}

export function provideDichGia(): Provider[] {
  return [
    provideTranslateService({
      lang: 'vi',
      fallbackLang: 'vi',
      loader: provideTranslateLoader(TranslateLoaderGia),
    }),
  ];
}
