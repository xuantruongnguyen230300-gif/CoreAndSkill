import { DatePipe } from '@angular/common';
import localeEn from '@angular/common/locales/en';
import localeVi from '@angular/common/locales/vi';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  provideTranslateLoader,
  provideTranslateService,
  type TranslationObject,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { provideCoreI18n } from '../../../core/config/core-i18n';
import { EMPTY_DISPLAY } from './format-core';
import { displayDate } from './format-date';
import { displayNumber } from './format-number';
import { FORMAT_PIPES } from './format-label-pipes';
import { FORMAT_DEFAULTS, provideFormat } from './format-pipes';

const S = ' ';
const NOW = new Date(2026, 10, 6, 9, 30);

const BAN_DICH: Record<string, TranslationObject> = {
  vi: {
    chung: {
      dinhDang: {
        tu: 'Từ',
        den: 'Đến',
        vuaXong: 'Vừa xong',
        gio: 'giờ',
        phut: 'phút',
        soGon: { nghin: 'nghìn', trieu: 'triệu', trieuNgan: 'tr', ty: 'tỷ', nghinTy: 'nghìn tỷ' },
      },
    },
  },
  en: {
    chung: {
      dinhDang: {
        tu: 'From',
        den: 'To',
        vuaXong: 'Just now',
        gio: 'h',
        phut: 'min',
        soGon: { nghin: 'K', trieu: 'M', trieuNgan: 'M', ty: 'B', nghinTy: 'T' },
      },
    },
  },
};

class LoaderGia extends TranslateLoader {
  getTranslation(lang: string): Observable<TranslationObject> {
    return of(BAN_DICH[lang] ?? {});
  }
}

@Component({
  imports: [FORMAT_PIPES, DatePipe],
  template: `
    <p id="number">{{ 1590000.99 | coreNumber }}</p>
    <p id="money">{{ luong() | coreMoney }}</p>
    <p id="cell">{{ luong() | coreMoney: { display: 'none' } }}</p>
    <p id="money-compact">{{ 18640000000 | coreMoney: { compact: true } }}</p>
    <p id="percent">{{ 0.022 | corePercent }}</p>
    <p id="compact">{{ 3400000000 | coreCompact }}</p>
    <p id="compact-short">{{ 1600000 | coreCompact: { display: 'short' } }}</p>
    <p id="unit">{{ 12.5 | coreUnit: 'kg' }}</p>
    <p id="size">{{ 1536 | coreFileSize }}</p>
    <p id="duration">{{ 510 | coreDuration }}</p>
    <p id="date">{{ ngay | coreDate }}</p>
    <p id="datetime">{{ ngay | coreDate: { time: true } }}</p>
    <p id="time">{{ ngay | coreTime }}</p>
    <p id="range">{{ ngay | coreDateRange: cuoi }}</p>
    <p id="range-open">{{ ngay | coreDateRange: null }}</p>
    <p id="trange">{{ ngay | coreTimeRange: ngay }}</p>
    <p id="relative">{{ ngay | coreRelative: { now: now } }}</p>
    <p id="just-now">{{ now | coreRelative: { now: now } }}</p>
    <p id="list">{{ thanhPho | coreList }}</p>
    <p id="text">{{ '  Kế toán  ' | coreText }}</p>
    <p id="empty">{{ null | coreDate }}</p>
    <p id="legacy">{{ ngay | date }}</p>
  `,
})
class PipesHost {
  readonly luong = signal<number | null>(18_500_000);
  readonly ngay = new Date(2026, 10, 4, 14, 5);
  readonly cuoi = new Date(2026, 10, 6);
  readonly now = NOW;
  readonly thanhPho = ['Hà Nội', 'Đà Nẵng', 'TP.HCM'];
}

function dung(extra: unknown[] = []) {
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
        ],
        defaultLanguage: 'vi',
        sources: [],
      }),
      provideTranslateService({ lang: 'vi', loader: provideTranslateLoader(LoaderGia) }),
      ...(extra as never[]),
    ],
  });
  const fixture = TestBed.createComponent(PipesHost);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const text = (id: string): string => el.querySelector(`#${id}`)!.textContent!.trim();
  return { fixture, text };
}

/** Design/Components/Format.md — pipe `app*`: cặp với hàm thuần, mặc định từ `LOCALE_ID` và khoá `chung.dinhDang.*`. */
describe('pipe định dạng', () => {
  it('mỗi pipe gọi hàm của nó với mặc định của ngôn ngữ vi', async () => {
    const { fixture, text } = dung();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('number')).toBe('1.590.000,99');
    expect(text('money')).toBe(`18.500.000${S}₫`);
    expect(text('cell')).toBe('18.500.000');
    expect(text('percent')).toBe('2,2%');
    expect(text('unit')).toBe(`12,5${S}kg`);
    expect(text('size')).toBe(`1,5${S}KB`);
    expect(text('date')).toBe('04/11/2026');
    expect(text('datetime')).toBe('14:05 04/11/2026');
    expect(text('time')).toBe('14:05');
    expect(text('trange')).toBe(`14:05${S}– 14:05`);
    expect(text('list')).toBe('Hà Nội, Đà Nẵng và TP.HCM');
    expect(text('text')).toBe('Kế toán');
    expect(text('empty')).toBe(EMPTY_DISPLAY);
  });

  it('pipe có nhãn lấy chữ từ khoá dịch chung.dinhDang.*', async () => {
    const { fixture, text } = dung();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('compact')).toBe(`3,4${S}tỷ`);
    expect(text('compact-short')).toBe(`1,6${S}tr`);
    expect(text('money-compact')).toBe(`18,6${S}tỷ${S}₫`);
    expect(text('duration')).toBe(`8${S}giờ 30${S}phút`);
    expect(text('range')).toBe(`04/11/2026${S}– 06/11/2026`);
    expect(text('range-open')).toBe('Từ 04/11/2026');
    expect(text('relative')).toBe('2 ngày trước');
    expect(text('just-now')).toBe('Vừa xong');
  });

  it('đổi ngôn ngữ giao diện lúc chạy thì nhãn của pipe có nhãn đổi theo', async () => {
    const { fixture, text } = dung();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('range-open')).toBe('Từ 04/11/2026');
    TestBed.inject(TranslateService).use('en');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('range-open')).toBe('From 04/11/2026');
    expect(text('duration')).toBe(`8${S}h 30${S}min`);
    expect(text('just-now')).toBe('Just now');
  });

  it('giá trị đổi thì kết quả đổi, kể cả thành rỗng', async () => {
    const { fixture, text } = dung();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentInstance.luong.set(null);
    fixture.detectChanges();
    expect(text('money')).toBe(EMPTY_DISPLAY);
  });

  it('provideFormat đổi mặc định của mọi pipe: ngôn ngữ, ký hiệu rỗng', async () => {
    const { fixture, text } = dung([provideFormat({ locale: 'en-US', empty: 'Chưa có' })]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('number')).toBe('1,590,000.99');
    expect(text('date')).toBe('11/04/2026');
    expect(text('empty')).toBe('Chưa có');
  });

  it('FORMAT_DEFAULTS mặc định lấy LOCALE_ID, ký hiệu rỗng và VND', () => {
    dung();
    expect(TestBed.inject(FORMAT_DEFAULTS)).toEqual({
      locale: 'vi',
      empty: EMPTY_DISPLAY,
      currency: 'VND',
    });
  });

  it('provideFormat đổi loại tiền cho coreMoney', async () => {
    const { fixture, text } = dung([provideFormat({ currency: 'USD' })]);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('money')).toBe(`18.500.000,00${S}US$`);
  });
});

/**
 * Hai đường ra chuỗi ngày giờ — `| date` đọc khuôn của seam, `coreDate` dựng bằng `Intl` — chỉ khớp nhau ở `vi` nhờ
 * ca này (Format.md hàng 1 bảng hành vi; fe-ui-conventions.md §5.5).
 */
describe('đối chiếu pipe date với coreDate ở ngôn ngữ vi', () => {
  it('| date không đối số và coreDate { time: true } cho cùng một chuỗi', async () => {
    const { fixture, text } = dung();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('legacy')).toBe(text('datetime'));
  });

  it('khớp với nhiều thời điểm: nửa đêm, buổi sáng một chữ số, cuối năm', () => {
    dung();
    const dateAngular = TestBed.runInInjectionContext(() => new DatePipe('vi'));
    for (const d of [
      new Date(2026, 0, 5, 0, 7),
      new Date(2026, 8, 10, 3, 12),
      new Date(2026, 11, 31, 23, 59),
    ]) {
      expect(displayDate(d, { locale: 'vi', time: true })).toBe(
        dateAngular.transform(d, 'HH:mm dd/MM/y'),
      );
    }
  });
});

/**
 * Luật F36, Format.md hàng 2 và 8: ngôn ngữ của pipe đến từ seam `CORE_I18N`, không từ một hằng trong thư mục này.
 * Seam cấp `defaultLanguage: 'en'` thì cùng một pipe ra số và ngày theo `en`, không rơi về `vi`.
 */
describe('ngôn ngữ của pipe theo seam CORE_I18N', () => {
  function dungTheoNgonNgu(defaultLanguage: 'vi' | 'en') {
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
            {
              code: 'en',
              nativeName: 'English',
              dateTimeFormat: 'MM/dd/y HH:mm',
              localeData: localeEn,
            },
          ],
          defaultLanguage,
          sources: [],
        }),
        provideTranslateService({
          lang: defaultLanguage,
          loader: provideTranslateLoader(LoaderGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(PipesHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return (id: string): string => el.querySelector(`#${id}`)!.textContent!.trim();
  }

  it('defaultLanguage en: displayNumber(1234) ra "1,234" và ngày theo en — pipe không cố định vi', () => {
    const text = dungTheoNgonNgu('en');
    expect(TestBed.inject(FORMAT_DEFAULTS).locale).toBe('en');
    expect(text('number')).toBe('1,590,000.99');
    expect(text('date')).toBe('11/04/2026');
    expect(text('datetime')).toBe('14:05 11/04/2026');
    expect(displayNumber(1234, TestBed.inject(FORMAT_DEFAULTS))).toBe('1,234');
  });

  it('defaultLanguage vi: cùng số 1234 ra "1.234" — chứng minh ca en không vô tình đúng', () => {
    dungTheoNgonNgu('vi');
    expect(displayNumber(1234, TestBed.inject(FORMAT_DEFAULTS))).toBe('1.234');
  });
});
