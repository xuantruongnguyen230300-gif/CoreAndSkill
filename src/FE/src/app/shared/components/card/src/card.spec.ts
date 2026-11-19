import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { giaTriToken } from '../../do-token.testing';
import { CoreCard, CoreCardState, CoreStat } from './card';

// Chữ mặc định của thẻ và chỉ số đi qua khoá `chung.card.*`, `chung.stat.*` (luật F8).
const BAN_DICH: TranslationObject = {
  chung: {
    dangTai: 'Đang tải dữ liệu',
    card: {
      xemTatCa: 'Xem tất cả',
      demChu: 'Hiển thị {{count}} trên {{total}} mục',
      trong: 'Chưa có dữ liệu',
      loi: 'Không tải được dữ liệu. Hãy thử lại sau.',
    },
    stat: { tang: 'Tăng', giam: 'Giảm', khongDoi: 'Không đổi' },
  },
};

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

beforeEach(() =>
  TestBed.configureTestingModule({
    providers: [
      { provide: LOCALE_ID, useValue: 'vi' },
      provideTranslateService({
        lang: 'vi',
        fallbackLang: 'vi',
        loader: provideTranslateLoader(TranslateLoaderGia),
      }),
    ],
  }),
);

@Component({
  imports: [CoreCard],
  template: `
    <core-card
      #contracts
      title="Hợp đồng sắp hết hạn"
      subtitle="Trong 30 ngày tới · 4 hợp đồng"
      [headingLevel]="level()"
      padding="none"
    >
      <div class="scroll" role="region" tabindex="0" [attr.aria-labelledby]="contracts.headingId">
        Bảng hợp đồng
      </div>
    </core-card>
    <core-card title="Đơn chờ duyệt" region>12 đơn</core-card>
    <core-card region>Không có tiêu đề</core-card>
    <core-card role="note" aria-labelledby="note-title"><p id="note-title">Ghi chú</p></core-card>
  `,
})
class Host {
  readonly level = signal<2 | 3 | 4>(2);
}

describe('CoreCard', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const cards = [...el.querySelectorAll<HTMLElement>('core-card')];
    return { fixture, el, cards };
  }

  it('gives the title a stable id that content inside can point to', async () => {
    const { fixture, el, cards } = setup();
    const h2 = cards[0].querySelector('h2')!;
    expect(h2.id).toMatch(/^core-card-\d+-title$/);
    expect(el.querySelector('.scroll')!.getAttribute('aria-labelledby')).toBe(h2.id);
    // Same id at every heading level.
    fixture.componentInstance.level.set(3);
    await fixture.whenStable();
    expect(cards[0].querySelector('h3')!.id).toBe(h2.id);
    fixture.componentInstance.level.set(4);
    await fixture.whenStable();
    expect(cards[0].querySelector('h4')!.id).toBe(h2.id);
  });

  it('every card has its own heading id', () => {
    const { cards } = setup();
    expect(cards[0].querySelector('h2')!.id).not.toBe(cards[1].querySelector('h2')!.id);
  });

  it('has no role by default', () => {
    const { cards } = setup();
    expect(cards[0].hasAttribute('role')).toBe(false);
    expect(cards[0].hasAttribute('aria-labelledby')).toBe(false);
    expect(cards[0].hasAttribute('title')).toBe(false);
  });

  it('region: a landmark named by its title', () => {
    const { cards } = setup();
    expect(cards[1].getAttribute('role')).toBe('region');
    expect(cards[1].getAttribute('aria-labelledby')).toBe(cards[1].querySelector('h2')!.id);
  });

  it('region without a title is not a landmark (it would have no name)', () => {
    const { cards } = setup();
    expect(cards[2].hasAttribute('role')).toBe(false);
    expect(cards[2].hasAttribute('aria-labelledby')).toBe(false);
  });

  it('keeps a role and aria-labelledby written on the host', () => {
    const { cards } = setup();
    expect(cards[3].getAttribute('role')).toBe('note');
    expect(cards[3].getAttribute('aria-labelledby')).toBe('note-title');
  });
});

@Component({
  imports: [CoreStat],
  template: `<core-stat
    label="Tỷ lệ nghỉ việc"
    value="1,8"
    unit="%"
    delta="0,4 điểm"
    trend="down"
    deltaTone="positive"
    caption="so với tháng 9"
  />`,
})
class StatHost {}

describe('CoreStat', () => {
  it('says the trend in words, not only with colour and icon', () => {
    const fixture = TestBed.createComponent(StatHost);
    fixture.detectChanges();
    const delta = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.core-stat__delta',
    )!;
    expect(delta.dataset['tone']).toBe('positive');
    expect(delta.querySelector('.core-visually-hidden')!.textContent).toBe('Giảm');
    expect(delta.textContent).toContain('0,4 điểm');
  });
});

// ---------- overview-page card: link, counter, states (2026-11-06) ----------

@Component({ template: '' })
class Blank {}

@Component({
  imports: [CoreCard, CoreStat],
  template: `
    <core-card
      id="list"
      title="Đơn chờ duyệt"
      subtitle="Sắp xếp theo hạn duyệt"
      link="/don-tu"
      [queryParams]="{ 'trang-thai': 'cho-duyet' }"
      [count]="count()"
      [total]="total()"
      [state]="state()"
      viewAllLabel="Xem tất cả 12 đơn"
      emptyText="Không có đơn chờ duyệt"
    >
      <ul>
        <li>Lê Minh Anh</li>
      </ul>
      <button coreCardStateAction type="button">Thử lại</button>
    </core-card>
    <core-card
      id="kpi"
      title="Tổng nhân sự"
      subtitle="Tháng 10/2026 | người"
      link="/nhan-vien"
      clickable
    >
      <span coreCardStatus>Ổn định</span>
      <core-stat coreCardKpi value="1.284" delta="2,1%" trend="up" caption="so với tháng 9" />
    </core-card>
    <core-card id="plain" title="Thông tin hợp đồng">Nội dung</core-card>
  `,
})
class OverviewHost {
  readonly count = signal<number | undefined>(5);
  readonly total = signal<number | undefined>(12);
  readonly state = signal<CoreCardState>('ready');
}

describe('CoreCard (overview page)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
  });

  function setup() {
    const fixture = TestBed.createComponent(OverviewHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const card = (id: string) => el.querySelector<HTMLElement>(`#${id}`)!;
    return { fixture, el, card, host: fixture.componentInstance };
  }

  it('link: a "Xem tất cả" footer link to the pre-filtered list, named with the card title', () => {
    const { card } = setup();
    const link = card('list').querySelector<HTMLAnchorElement>('.core-card__footer a')!;
    expect(link.getAttribute('href')).toBe('/don-tu?trang-thai=cho-duyet');
    expect(link.textContent!.trim()).toBe('Xem tất cả 12 đơn');
    const [textId, headingId] = link.getAttribute('aria-labelledby')!.split(' ');
    expect(card('list').querySelector(`#${textId}`)!.textContent).toBe('Xem tất cả 12 đơn');
    expect(headingId).toBe(card('list').querySelector('h2')!.id);
    // Not clickable: the title stays a plain heading.
    expect(card('list').querySelector('h2 a')).toBeNull();
    expect(card('list').hasAttribute('data-clickable')).toBe(false);
  });

  it('no link: no footer link', () => {
    const { card } = setup();
    expect(card('plain').querySelector('.core-card__footer')).toBeNull();
    expect(card('plain').querySelector('a')).toBeNull();
  });

  it('clickable: one link inside the heading, described by subtitle, status and KPI; no footer link', () => {
    const { card } = setup();
    const kpi = card('kpi');
    expect(kpi.getAttribute('data-clickable')).toBe('true');
    const links = kpi.querySelectorAll('a');
    expect(links.length).toBe(1);
    const link = links[0];
    expect(link.parentElement!.tagName).toBe('H2');
    expect(link.textContent!.trim()).toBe('Tổng nhân sự');
    expect(link.getAttribute('href')).toBe('/nhan-vien');
    const described = link
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => kpi.querySelector(`#${id}`)!.textContent!.trim());
    expect(described[0]).toBe('Tháng 10/2026 | người');
    expect(described[1]).toBe('Ổn định');
    expect(described[2]).toContain('1.284');
    expect(kpi.querySelector('.core-card__footer')).toBeNull();
  });

  it('Enter on the focused title link activates it and the router navigates', async () => {
    const { card, fixture } = setup();
    const router = TestBed.inject(Router);
    const link = card('kpi').querySelector('a')!;
    link.focus();
    expect(document.activeElement).toBe(link);
    // The browser turns Enter on a focused link into a click; jsdom does not, so the click is dispatched here.
    link.click();
    await fixture.whenStable();
    expect(router.url).toBe('/nhan-vien');
  });

  it('counter: "5/12" with full hidden text, hidden when everything is shown', async () => {
    const { card, host, fixture } = setup();
    const count = () => card('list').querySelector<HTMLElement>('.core-card__count');
    expect(count()!.querySelector('[aria-hidden="true"]')!.textContent).toBe('5/12');
    expect(count()!.querySelector('.core-visually-hidden')!.textContent).toBe(
      'Hiển thị 5 trên 12 mục',
    );
    host.total.set(1240);
    await fixture.whenStable();
    expect(count()!.querySelector('[aria-hidden="true"]')!.textContent).toBe('5/1.240');
    host.count.set(1240);
    await fixture.whenStable();
    expect(count()).toBeNull();
    host.count.set(undefined);
    await fixture.whenStable();
    expect(count()).toBeNull();
  });

  it('loading: aria-busy, skeleton and hidden text; body, counter and state action hidden', async () => {
    const { card, host, fixture } = setup();
    host.state.set('loading');
    await fixture.whenStable();
    const list = card('list');
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(list.dataset['state']).toBe('loading');
    expect(list.querySelector<HTMLElement>('.core-card__body')!.hidden).toBe(true);
    // The bars wait 1000 ms (Skeleton.md, Timing): none at first, then decorative bars.
    expect(list.querySelector('.core-card__skeleton')).toBeNull();
    await new Promise((r) => setTimeout(r, 1050));
    await fixture.whenStable();
    expect(list.querySelector('.core-card__skeleton')!.getAttribute('aria-hidden')).toBe('true');
    expect(list.querySelector('.core-card__state .core-visually-hidden')!.textContent).toBe(
      'Đang tải dữ liệu',
    );
    expect(list.querySelector('.core-card__count')).toBeNull();
    expect(list.querySelector('.core-card__state [coreCardStateAction]')).toBeNull();
    // The destination list can still be opened.
    expect(list.querySelector('.core-card__footer a')).not.toBeNull();
  });

  it('loading shorter than 1000 ms shows no bars; once shown they stay at least 500 ms with the body hidden', async () => {
    const { card, host, fixture } = setup();
    const list = card('list');
    const body = () => list.querySelector<HTMLElement>('.core-card__body')!;
    host.state.set('loading');
    await fixture.whenStable();
    host.state.set('ready');
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 1050));
    await fixture.whenStable();
    expect(list.querySelector('.core-card__skeleton')).toBeNull();
    expect(body().hidden).toBe(false);
    host.state.set('loading');
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 1050));
    await fixture.whenStable();
    expect(list.querySelector('.core-card__skeleton')).not.toBeNull();
    host.state.set('ready');
    await fixture.whenStable();
    expect(list.querySelector('.core-card__skeleton')).not.toBeNull();
    expect(body().hidden).toBe(true);
    await new Promise((r) => setTimeout(r, 550));
    await fixture.whenStable();
    expect(list.querySelector('.core-card__skeleton')).toBeNull();
    expect(body().hidden).toBe(false);
  });

  it('loading hides the KPI of a numeric header but keeps its room (the card does not change height)', async () => {
    @Component({
      imports: [CoreCard, CoreStat],
      template: `<core-card title="Tổng nhân sự" state="loading"
        ><core-stat coreCardKpi value="1.284"
      /></core-card>`,
    })
    class LoadingKpiHost {}
    const fixture = TestBed.createComponent(LoadingKpiHost);
    fixture.detectChanges();
    const kpi = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.core-card__kpi',
    )!;
    expect(kpi.hasAttribute('data-hidden')).toBe(true);
    expect(getComputedStyle(kpi).visibility).toBe('hidden');
    expect(kpi.getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it('empty: message and state action; counter and footer link hidden', async () => {
    const { card, host, fixture } = setup();
    host.state.set('empty');
    await fixture.whenStable();
    const list = card('list');
    expect(list.hasAttribute('aria-busy')).toBe(false);
    expect(list.querySelector('.core-card__message')!.textContent!.trim()).toBe(
      'Không có đơn chờ duyệt',
    );
    expect(list.querySelector('.core-card__state-action [coreCardStateAction]')).not.toBeNull();
    expect(list.querySelector('.core-card__count')).toBeNull();
    // Chân giữ chỗ nhưng ẩn (visibility): không đổi chiều cao thẻ, liên kết ra khỏi cây truy cập.
    expect(getComputedStyle(list.querySelector('.core-card__footer')!).visibility).toBe('hidden');
  });

  it('error: default message, state action, footer link kept; ready again shows the body', async () => {
    const { card, host, fixture } = setup();
    host.state.set('error');
    await fixture.whenStable();
    const list = card('list');
    expect(list.querySelector('.core-card__state')!.getAttribute('data-state')).toBe('error');
    expect(list.querySelector('.core-card__message')!.textContent!.trim()).toBe(
      'Không tải được dữ liệu. Hãy thử lại sau.',
    );
    expect(list.querySelector('.core-card__state [coreCardStateAction]')!.textContent).toBe(
      'Thử lại',
    );
    expect(list.querySelector('.core-card__footer a')).not.toBeNull();
    host.state.set('ready');
    await fixture.whenStable();
    expect(list.querySelector<HTMLElement>('.core-card__body')!.hidden).toBe(false);
    expect(list.querySelector('.core-card__state')).toBeNull();
  });
});

@Component({
  imports: [CoreCard],
  template: `<core-card title="Đơn chờ duyệt" link="/don-tu" clickable
    ><button type="button">Duyệt</button></core-card
  >`,
})
class NestedHost {}

@Component({
  imports: [CoreCard],
  template: `<core-card title="Tổng nhân sự" clickable>1.284</core-card>`,
})
class NoLinkHost {}

@Component({
  imports: [CoreCard],
  template: `
    <core-card title="Hồ sơ"
      ><p>Thân</p>
      <div coreCardFooter><button type="button">Lưu</button></div></core-card
    >
    <core-card title="Không chân"><p>Thân</p></core-card>
  `,
})
class FooterHost {}

describe('CoreCard footer slot', () => {
  it('wraps projected footer content with a divider above and padding', () => {
    const fixture = TestBed.createComponent(FooterHost);
    fixture.detectChanges();
    const [withFooter] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-card'),
    ];
    const slot = withFooter.querySelector<HTMLElement>('.core-card__footer-slot')!;
    expect(slot.querySelector('[coreCardFooter] button')!.textContent).toBe('Lưu');
    const style = getComputedStyle(slot);
    expect(style.borderTopStyle).toBe('solid');
    expect(parseFloat(style.borderTopWidth)).toBeGreaterThan(0);
    expect(parseFloat(style.paddingTop)).toBeGreaterThan(0);
    expect(parseFloat(style.paddingLeft)).toBeGreaterThan(0);
  });

  it('draws nothing when no footer content is projected', () => {
    const fixture = TestBed.createComponent(FooterHost);
    fixture.detectChanges();
    const [, noFooter] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-card'),
    ];
    expect(
      getComputedStyle(noFooter.querySelector<HTMLElement>('.core-card__footer-slot')!).display,
    ).toBe('none');
  });
});

describe('CoreCard clickable guard', () => {
  it('warns in dev mode when a clickable card contains another interactive element', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toContain('clickable');
    warn.mockRestore();
  });

  it('clickable without link is not clickable (no link, no data-clickable)', () => {
    const fixture = TestBed.createComponent(NoLinkHost);
    fixture.detectChanges();
    const card = (fixture.nativeElement as HTMLElement).querySelector('core-card')!;
    expect(card.hasAttribute('data-clickable')).toBe(false);
    expect(card.querySelector('a')).toBeNull();
  });
});

@Component({
  imports: [CoreStat],
  template: `<core-stat
    value="96,4"
    unit="%"
    delta="0,8 điểm"
    trend="down"
    deltaTone="negative"
  />`,
})
class StatNoLabelHost {}

describe('CoreStat without label', () => {
  it('renders no label element (the card title names the metric)', () => {
    const fixture = TestBed.createComponent(StatNoLabelHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.core-stat__label')).toBeNull();
    expect(el.querySelector('.core-stat__value')!.textContent).toContain('96,4');
  });
});

@Component({
  imports: [CoreCard, CoreStat],
  template: `
    <core-card
      title="Đơn chờ duyệt"
      [state]="state()"
      style="--core-card-body-min-height: 8rem"
      padding="lg"
      id="giu-cho"
    >
      <core-stat coreCardKpi value="12" />
      <p>Nội dung ngắn</p>
    </core-card>
  `,
})
class GiuChoHost {
  readonly state = signal<CoreCardState>('ready');
}

describe('CoreCard — hình thức và giữ chỗ theo state', () => {
  async function dung() {
    const fixture = TestBed.createComponent(GiuChoHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#giu-cho')!;
    return { fixture, card };
  }

  it('không viền, bóng --core-elevation-card, bo --core-radius-container, nền --core-color-bg-surface', async () => {
    const { card } = await dung();
    const cs = getComputedStyle(card);
    expect(cs.borderTopWidth).toBe('0px');
    expect(cs.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-card'));
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-container'),
    );
    expect(cs.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-surface'));
    expect(cs.backdropFilter).toBe('none');
  });

  it('padding="lg" dùng --core-space-inset-xl cho thân', async () => {
    const { card } = await dung();
    const thanh = getComputedStyle(card.querySelector('.core-card__body')!);
    expect(thanh.paddingInlineStart).toBe(giaTriToken('paddingLeft', '--core-space-inset-xl'));
  });

  it('chiều cao thẻ KHÔNG đổi khi state đổi giữa ready, loading, empty, error (--core-card-body-min-height)', async () => {
    const { fixture, card } = await dung();
    const cao = () => card.getBoundingClientRect().height;
    const ready = cao();
    expect(ready).toBeGreaterThan(0);
    for (const s of ['loading', 'empty', 'error'] as const) {
      fixture.componentInstance.state.set(s);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(cao(), `state=${s}`).toBeCloseTo(ready, 1);
    }
  });
});
