import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { SO_LIEU_DO, THE_DO } from '../../models/du-lieu-do-kinh.model';
import { DoThePage } from './do-the.page';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * Trang đo kính mờ ở thẻ (ADR-0171 quyết định 4): phép đo chỉ có nghĩa khi trang có CẢ thẻ mang kính (thẻ thường) lẫn thẻ không
 * kính (thẻ số liệu đúng khuôn Card.md) — nếu mọi thẻ đều mờ thì số đo lệch về phía khó đạt và nhánh "thẻ số liệu không kính"
 * không bao giờ được đi qua.
 */
describe('DoThePage', () => {
  let goc: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({ fallbackLang: 'vi' }),
        provideTranslateLoader(FakeTranslateLoader),
      ],
    });
    const fixture = TestBed.createComponent(DoThePage);
    fixture.detectChanges();
    await fixture.whenStable();
    goc = fixture.nativeElement as HTMLElement;
  });

  it('dựng đủ số thẻ thường và số thẻ số liệu của bộ dữ liệu đo', () => {
    expect(goc.querySelectorAll('core-card').length).toBe(THE_DO.length + SO_LIEU_DO.length);
  });

  it('có thẻ không kính: ít nhất một thẻ có backdropFilter tính ra none, và đủ số thẻ số liệu', () => {
    const khongKinh = [...goc.querySelectorAll<HTMLElement>('core-card')].filter(
      (e) => getComputedStyle(e).backdropFilter === 'none',
    );
    expect(khongKinh.length).toBeGreaterThan(0);
    expect(khongKinh.length).toBe(SO_LIEU_DO.length);
    for (const e of khongKinh) expect(e.querySelector('core-stat')).not.toBeNull();
  });

  it('có thẻ mang kính: ít nhất một thẻ có backdropFilter khác none, và đủ số thẻ thường', () => {
    const kinh = [...goc.querySelectorAll<HTMLElement>('core-card')].filter(
      (e) => getComputedStyle(e).backdropFilter !== 'none',
    );
    expect(kinh.length).toBeGreaterThan(0);
    expect(kinh.length).toBe(THE_DO.length);
  });

  it('thẻ số liệu đúng khuôn: không tiêu đề, không khe chỉ số đầu thẻ, core-stat là con duy nhất của thân', () => {
    const the = [...goc.querySelectorAll<HTMLElement>('core-card')].filter(
      (e) => getComputedStyle(e).backdropFilter === 'none',
    );
    for (const e of the) {
      expect(e.querySelector('.core-card__header')).toBeNull();
      expect(e.querySelector('.core-card__kpi')).toBeNull();
      expect(e.querySelector('.core-card__body')!.children.length).toBe(1);
    }
  });
});
