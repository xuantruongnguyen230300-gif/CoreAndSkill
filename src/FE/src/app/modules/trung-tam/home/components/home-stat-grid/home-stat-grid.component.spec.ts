import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { HomeBlockView } from '../../models/home.model';
import type { HomeStatCards, StatCardModel } from '../../state/home-stats';
import { HomeStatGridComponent } from './home-stat-grid.component';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: { thuLai: 'Thử lại', stat: { tang: 'Tăng', giam: 'Giảm', khongDoi: 'Không đổi' } },
      trungTam: {
        trangChu: {
          stat: {
            paid: 'Đã thu',
            receivable: 'Phải thu',
            debt: 'Còn nợ',
            studying: 'Học sinh đang học',
            attendance: 'Tỉ lệ đi học',
            vsPrev: 'so với tháng trước',
            debtVsPrev: 'so với số hôm nay của tháng trước',
            studyingNote: 'Số hiện tại, không đổi theo tháng chọn',
          },
          error: { block: 'Không tải được số liệu của khối này.' },
        },
      },
    });
  }
}

const KHONG_DELTA = { delta: null, trend: 'flat', deltaTone: 'neutral' } as const;
const the = (over: Partial<StatCardModel> = {}): StatCardModel => ({
  value: '1',
  unit: null,
  fullValue: null,
  ...KHONG_DELTA,
  ...over,
});

const CARDS: HomeStatCards = {
  paid: the({
    value: '7,5',
    unit: 'triệu ₫',
    fullValue: '7.500.000 đồng',
    delta: '25%',
    trend: 'up',
    deltaTone: 'positive',
  }),
  receivable: the({
    value: '10,0',
    unit: 'triệu ₫',
    fullValue: '10.000.000 đồng',
    delta: '10%',
    trend: 'up',
  }),
  debt: the({
    value: '2,5',
    unit: 'triệu ₫',
    fullValue: '2.500.000 đồng',
    delta: '25%',
    trend: 'up',
    deltaTone: 'negative',
  }),
  studying: the({ value: '100' }),
  attendance: the({ value: 'Chưa có dữ liệu' }),
};

@Component({
  imports: [HomeStatGridComponent],
  template: `<app-home-stat-grid
    [cards]="cards()"
    [view]="view()"
    [busy]="busy()"
    (retry)="retry()"
  />`,
})
class Host {
  readonly cards = signal<HomeStatCards | null>(CARDS);
  readonly view = signal<HomeBlockView>('ready');
  readonly busy = signal(false);
  readonly retry = vi.fn();
}

describe('HomeStatGridComponent — năm thẻ số liệu (TC-US-01, Screens/43)', () => {
  async function dung(truoc?: (h: Host) => void) {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCALE_ID, useValue: 'vi' },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    truoc?.(fixture.componentInstance);
    const ve = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    };
    await ve();
    const root = fixture.nativeElement as HTMLElement;
    return { host: fixture.componentInstance, root, ve };
  }

  const text = (e: Element | null) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it('năm thẻ đúng thứ tự: Đã thu · Phải thu · Còn nợ · Học sinh đang học · Tỉ lệ đi học', async () => {
    const { root } = await dung();
    expect(
      Array.from(root.querySelectorAll('core-stat .core-stat__label')).map((l) => text(l)),
    ).toEqual(['Đã thu', 'Phải thu', 'Còn nợ', 'Học sinh đang học', 'Tỉ lệ đi học']);
    expect(root.querySelectorAll('core-card[data-state="ready"]')).toHaveLength(5);
  });

  it('thẻ tiền: số đủ đồng đi vào fullValue — chữ ẩn mang số đủ (TC-AC-01.10)', async () => {
    const { root } = await dung();
    const hidden = Array.from(
      root.querySelectorAll('core-stat .core-stat__figure .core-visually-hidden'),
    ).map((e) => text(e));
    expect(hidden).toEqual(['7.500.000 đồng', '10.000.000 đồng', '2.500.000 đồng']);
  });

  it('chú thích kỳ so sánh: chỉ khi có biến động; Còn nợ nói rõ "số hôm nay"; Học sinh đang học luôn có chú thích riêng', async () => {
    const { root } = await dung();
    const stats = Array.from(root.querySelectorAll('core-stat'));
    const caption = (i: number) => text(stats[i].querySelector('.core-stat__caption'));
    expect(caption(0)).toBe('so với tháng trước');
    expect(caption(2)).toBe('so với số hôm nay của tháng trước');
    expect(caption(3)).toBe('Số hiện tại, không đổi theo tháng chọn');
    // Tỉ lệ đi học chưa có dữ liệu → không biến động → không chú thích "so với tháng trước" lơ lửng (TC-AC-03.3).
    expect(stats[4].querySelector('.core-stat__caption')).toBeNull();
  });

  it('tông biến động theo thẻ: Còn nợ tăng là xấu, Phải thu trung tính, Đã thu tăng là tốt (TC-AC-03.4)', async () => {
    const { root } = await dung();
    const stats = Array.from(root.querySelectorAll('core-stat'));
    const tone = (i: number) =>
      stats[i].querySelector('.core-stat__delta')!.getAttribute('data-tone');
    expect([tone(0), tone(1), tone(2)]).toEqual(['positive', 'neutral', 'negative']);
  });

  it('chưa có số (lần đầu): cả năm thẻ loading; tải hỏng: cả năm thẻ error kèm "Thử lại" phát retry', async () => {
    const dau = await dung((h) => {
      h.cards.set(null);
      h.view.set('loading');
    });
    expect(dau.root.querySelectorAll('core-card[data-state="loading"]')).toHaveLength(5);
    TestBed.resetTestingModule();

    const loi = await dung((h) => {
      h.cards.set(null);
      h.view.set('error');
    });
    expect(loi.root.querySelectorAll('core-card[data-state="error"]')).toHaveLength(5);
    loi.root.querySelector<HTMLButtonElement>('core-card button')!.click();
    expect(loi.host.retry).toHaveBeenCalledTimes(1);
  });

  it('đổi tháng: giữ số cũ, dải mờ và aria-busy; hết bận thì gỡ', async () => {
    const { root, host, ve } = await dung();
    const chu = root.querySelector('app-home-stat-grid')!;
    host.busy.set(true);
    await ve();
    expect(chu.getAttribute('aria-busy')).toBe('true');
    expect(root.querySelectorAll('core-card[data-state="ready"]')).toHaveLength(5);
    host.busy.set(false);
    await ve();
    expect(chu.hasAttribute('aria-busy')).toBe(false);
  });
});
