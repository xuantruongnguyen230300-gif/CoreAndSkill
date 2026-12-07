import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { CoreCardState } from '../../../../../shared/components/card/public-api';
import { SummaryStripComponent, type SummaryItem } from './summary-strip.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const ITEMS: SummaryItem[] = [
  { key: 'seasons', label: 'Tổng mùa vụ', value: '12', icon: 'appointment-2' },
  { key: 'area', label: 'Tổng diện tích', value: '48,25', unit: 'ha', icon: 'map-2' },
  {
    key: 'yield',
    label: 'Tổng sản lượng dự kiến',
    value: '-',
    caption: 'Nhiều đơn vị tính',
    icon: 'bar-chart',
  },
];

describe('SummaryStripComponent — dải tổng (spec màn 52, C2)', () => {
  let fixture: ComponentFixture<SummaryStripComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryStripComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SummaryStripComponent);
    fixture.componentRef.setInput('label', 'Tổng theo bộ lọc đang xem');
    fixture.componentRef.setInput('items', ITEMS);
  });

  async function ve(state: CoreCardState = 'ready'): Promise<void> {
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('một thẻ nhóm có tên (role group), mỗi mục một core-stat với nhãn, số, đơn vị và chữ phụ', async () => {
    await ve();
    const group = root().querySelector('core-card');
    expect(group?.getAttribute('role')).toBe('group');
    expect(group?.getAttribute('aria-label')).toBe('Tổng theo bộ lọc đang xem');
    const stats = Array.from(root().querySelectorAll('core-stat')).map((s) =>
      (s.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
    expect(stats).toHaveLength(3);
    expect(stats[0]).toContain('Tổng mùa vụ');
    expect(stats[0]).toContain('12');
    expect(stats[1]).toContain('48,25');
    expect(stats[1]).toContain('ha');
    expect(stats[2]).toContain('Nhiều đơn vị tính');
  });

  it('không `aria-live` (vùng báo kết quả của lưới đã đọc việc đổi kết quả)', async () => {
    await ve();
    expect(root().querySelector('[aria-live]')).toBeNull();
  });

  it('lần đầu `loading`: thẻ bận, không thanh số; lỗi riêng thì có nút thử lại và phát `retry`', async () => {
    await ve('loading');
    expect(root().querySelector('core-card')?.getAttribute('aria-busy')).toBe('true');

    let retried = 0;
    fixture.componentInstance.retry.subscribe(() => retried++);
    await ve('error');
    const button = root().querySelector<HTMLButtonElement>('.core-card__state-action button');
    expect(button).not.toBeNull();
    button?.click();
    expect(retried).toBe(1);
  });
});
