import localeVi from '@angular/common/locales/vi';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, firstValueFrom, of } from 'rxjs';

import { provideCoreI18n } from '../config/core-i18n';
import { provideDongBoNgonNgu } from './dong-bo-ngon-ngu';

/** Hai ngôn ngữ giả — đủ để thấy ngôn ngữ nào đang dùng và `<html lang>` theo nó. */
const HAI_NGON_NGU: Readonly<Record<string, TranslationObject>> = {
  vi: { chao: 'Xin chào' },
  xx: { chao: 'XX-chao' },
};

class HaiNgonNguLoader extends TranslateLoader {
  getTranslation(lang: string): Observable<TranslationObject> {
    return of(HAI_NGON_NGU[lang] ?? {});
  }
}

function cauHinh(ngonNguMacDinh: string, loader: new () => TranslateLoader): void {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideCoreI18n({
        languages: [
          {
            code: 'vi',
            nativeName: 'Tiếng Việt',
            dateTimeFormat: 'HH:mm dd/MM/y',
            localeData: localeVi,
          },
          { code: 'xx', nativeName: 'XX', dateTimeFormat: 'HH:mm dd/MM/y', localeData: localeVi },
        ],
        defaultLanguage: ngonNguMacDinh,
        sources: ['/i18n/'],
      }),
      // KHÔNG khai `lang`/`fallbackLang` ở đây: ngôn ngữ phải đến từ seam CORE_I18N (luật F13 của
      // lượt review — không viết cứng 'vi' ở hai nơi).
      provideTranslateService({ loader: provideTranslateLoader(loader) }),
      provideDongBoNgonNgu(),
    ],
  });
}

describe('provideDongBoNgonNgu — ngôn ngữ đến từ CORE_I18N (wiki-core/fe/08-i18n.md §7, §8)', () => {
  beforeEach(() => {
    document.documentElement.lang = 'en';
  });

  it('ngôn ngữ đang dùng và ngôn ngữ dự phòng lấy từ CORE_I18N.defaultLanguage, không viết cứng', () => {
    cauHinh('xx', HaiNgonNguLoader);
    const translate = TestBed.inject(TranslateService);
    expect(translate.getCurrentLang()).toBe('xx');
    expect(translate.getFallbackLang()).toBe('xx');
  });

  it('<html lang> theo ngôn ngữ đang dùng, và đổi theo khi đổi ngôn ngữ', async () => {
    cauHinh('vi', HaiNgonNguLoader);
    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('vi'));
    expect(document.documentElement.lang).toBe('vi');

    await firstValueFrom(translate.use('xx'));
    expect(document.documentElement.lang).toBe('xx');
  });
});
