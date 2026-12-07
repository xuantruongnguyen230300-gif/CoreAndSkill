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
import { giaTriToken } from '../../../../core/theme/do-token.testing';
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

@Component({
  imports: [CoreStat],
  template: `
    <core-stat
      id="rut-gon"
      label="Đã thu"
      value="204,6"
      unit="triệu ₫"
      fullValue="204.612.345 đồng"
    />
    <core-stat id="thuong" label="Còn nợ" value="40.000" unit="₫" />
    <core-stat id="chi-chu-thich" label="Học sinh đang học" value="100" caption="Số hiện tại" />
  `,
})
class StatFullValueHost {}

describe('CoreStat — fullValue (Card.md, input fullValue)', () => {
  function setup() {
    const fixture = TestBed.createComponent(StatFullValueHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      rutGon: root.querySelector<HTMLElement>('#rut-gon')!,
      thuong: root.querySelector<HTMLElement>('#thuong')!,
      chiChuThich: root.querySelector<HTMLElement>('#chi-chu-thich')!,
    };
  }

  it('có fullValue: số rút gọn nhìn thấy là aria-hidden, chữ ẩn mang số đủ — trình đọc màn hình nghe số đủ (TC-AC-01.10)', () => {
    const { rutGon } = setup();
    const hienThi = rutGon.querySelector<HTMLElement>('.core-stat__figure > [aria-hidden="true"]')!;
    expect(hienThi.textContent!.replace(/\s+/g, ' ').trim()).toBe('204,6 triệu ₫');
    expect(
      rutGon.querySelector('.core-stat__figure > .core-visually-hidden')!.textContent!.trim(),
    ).toBe('204.612.345 đồng');
  });

  it('có fullValue: phần giá trị mang lời chú (coreTooltip) là chính số đủ', () => {
    const { rutGon } = setup();
    const figure = rutGon.querySelector<HTMLElement>('.core-stat__figure')!;
    expect(figure.hasAttribute('data-core-tooltip')).toBe(true);
  });

  it('không fullValue: không lời chú, không chữ ẩn, giá trị đọc như cũ (TC-AC-01.11)', () => {
    const { thuong } = setup();
    expect(thuong.querySelector('.core-stat__figure')).toBeNull();
    expect(thuong.querySelector('.core-stat__value [aria-hidden]')).toBeNull();
    expect(
      thuong.querySelector('.core-stat__value')!.textContent!.replace(/\s+/g, ' ').trim(),
    ).toBe('40.000 ₫');
  });

  it('caption đứng một mình khi không có delta: chú thích dưới số, không icon xu hướng (TC-AC-01.6)', () => {
    const { chiChuThich } = setup();
    const dong = chiChuThich.querySelector<HTMLElement>('.core-stat__delta')!;
    expect(dong.querySelector('.core-stat__caption')!.textContent).toBe('Số hiện tại');
    expect(dong.querySelector('core-icon')).toBeNull();
    expect(dong.hasAttribute('data-tone')).toBe(false);
  });

  it('không delta, không caption: không dòng nào dưới số', () => {
    const { thuong } = setup();
    expect(thuong.querySelector('.core-stat__delta')).toBeNull();
  });
});

/**
 * Chín tông ô biểu tượng của `core-stat` (Card.md bảng *Tông ô biểu tượng*, ADR-0170) và tông của dải nền: tên token ngữ nghĩa
 * của đầu dải ô icon, cuối dải ô icon, đầu dải nền thẻ, cuối dải nền thẻ.
 */
const TONG_O_BIEU_TUONG: readonly (readonly [string, string, string, string, string])[] = [
  'brand',
  'accent',
  'cat-1',
  'cat-2',
  'cat-3',
  'cat-4',
  'cat-5',
  'cat-6',
  'danger',
].map(
  (t) =>
    [
      t,
      `--core-color-bg-stat-icon-${t}`,
      `--core-color-bg-stat-icon-${t}-end`,
      `--core-color-bg-stat-${t}`,
      `--core-color-bg-stat-${t}-end`,
    ] as const,
);

/** Màu đã tính của một cặp token, để so với dải `linear-gradient(…)` đã tính của component. */
function mauCapDau(dau: string, cuoi: string): readonly [string, string] {
  return [giaTriToken('backgroundColor', dau), giaTriToken('backgroundColor', cuoi)];
}

@Component({
  imports: [CoreStat],
  template: `
    <core-stat label="Mặc định" value="1" icon="alert" />
    <core-stat label="Accent" value="2" icon="alert" iconTone="accent" />
    <core-stat label="Cat 1" value="3" icon="alert" iconTone="cat-1" />
    <core-stat label="Cat 2" value="3" icon="alert" iconTone="cat-2" />
    <core-stat label="Cat 3" value="3" icon="alert" iconTone="cat-3" />
    <core-stat label="Cat 4" value="3" icon="alert" iconTone="cat-4" />
    <core-stat label="Cat 5" value="3" icon="alert" iconTone="cat-5" />
    <core-stat label="Cat 6" value="3" icon="alert" iconTone="cat-6" />
    <core-stat label="Danger" value="4" icon="alert" iconTone="danger" />
    <core-stat label="Không icon" value="5" iconTone="accent" />
  `,
})
class StatToneHost {}

describe('CoreStat — iconTone (Card.md, ADR-0170)', () => {
  function setup() {
    const fixture = TestBed.createComponent(StatToneHost);
    fixture.detectChanges();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-stat')];
  }

  it('defaults to brand when iconTone is not given, and reflects every tone to data-icon-tone', () => {
    const stats = setup();
    expect(stats.slice(0, 9).map((e) => e.dataset['iconTone'])).toEqual(
      TONG_O_BIEU_TUONG.map(([tong]) => tong),
    );
  });

  for (const [tong, dau, cuoi] of TONG_O_BIEU_TUONG) {
    it(`tone ${tong}: icon circle is a gradient from ${dau} to ${cuoi}, icon colour --core-color-icon-on-tone`, () => {
      const stats = setup();
      const e = stats[TONG_O_BIEU_TUONG.findIndex(([t]) => t === tong)];
      const o = getComputedStyle(e.querySelector('.core-stat__icon')!);
      const [mauDau, mauCuoi] = mauCapDau(dau, cuoi);
      expect(o.backgroundImage).toContain('linear-gradient');
      expect(o.backgroundImage).toContain(mauDau);
      expect(o.backgroundImage).toContain(mauCuoi);
      expect(o.color).toBe(giaTriToken('color', '--core-color-icon-on-tone'));
    });
  }

  it('the icon circles draw as many different gradients as the tokens give (a tone that falls back to brand would repeat)', () => {
    const ve = setup()
      .slice(0, 9)
      .map((e) => getComputedStyle(e.querySelector('.core-stat__icon')!).backgroundImage);
    const mong = TONG_O_BIEU_TUONG.map(([, d, c]) => mauCapDau(d, c).join('|'));
    expect(new Set(mong).size).toBeGreaterThan(1);
    expect(new Set(ve).size).toBe(new Set(mong).size);
  });

  it('the icon circle is round, `--core-radius-pill`', () => {
    const o = getComputedStyle(setup()[0].querySelector('.core-stat__icon')!);
    expect(o.borderTopLeftRadius).toBe(giaTriToken('borderTopLeftRadius', '--core-radius-pill'));
  });

  it('without icon there is no icon circle, whatever the tone', () => {
    const stats = setup();
    expect(stats[9].querySelector('.core-stat__icon')).toBeNull();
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

/** Chín thẻ số liệu đúng khuôn Card.md: `core-card` không `title`, thân chỉ một `core-stat`, mỗi tông một thẻ. */
@Component({
  imports: [CoreCard, CoreStat],
  template: `
    <core-card><core-stat value="1" icon="alert" /></core-card>
    <core-card><core-stat value="2" icon="alert" iconTone="accent" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-1" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-2" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-3" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-4" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-5" /></core-card>
    <core-card><core-stat value="3" icon="alert" iconTone="cat-6" /></core-card>
    <core-card><core-stat value="4" icon="alert" iconTone="danger" /></core-card>
  `,
})
class TheSoLieuHost {}

describe('CoreCard — hình thức và giữ chỗ theo state', () => {
  async function dung() {
    const fixture = TestBed.createComponent(GiuChoHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#giu-cho')!;
    return { fixture, card };
  }

  it('thẻ thường: không viền, bóng --core-elevation-card, bo --core-radius-container, nền trong mờ có làm mờ', async () => {
    const { card } = await dung();
    const cs = getComputedStyle(card);
    expect(cs.borderTopWidth).toBe('0px');
    expect(cs.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-card'));
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-container'),
    );
    expect(cs.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-translucent'),
    );
    expect(cs.backdropFilter).not.toBe('none');
    expect(cs.backdropFilter).toContain('blur(');
  });

  it('kính chỉ ở phần tử chủ: đầu thẻ, thân không có backdrop-filter riêng', async () => {
    const { card } = await dung();
    for (const con of card.querySelectorAll<HTMLElement>('.core-card__header, .core-card__body')) {
      expect(getComputedStyle(con).backdropFilter).toBe('none');
    }
  });

  it('thẻ số liệu (không tiêu đề, thân chỉ một core-stat): không làm mờ, nền dải chuyển sắc đặc theo tông', () => {
    const fixture = TestBed.createComponent(TheSoLieuHost);
    fixture.detectChanges();
    const cacThe = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-card'),
    ];
    for (const [i, [tong, , , dau, cuoi]] of TONG_O_BIEU_TUONG.entries()) {
      const cs = getComputedStyle(cacThe[i]);
      const [mauDau, mauCuoi] = mauCapDau(dau, cuoi);
      expect(cs.backdropFilter, `tông ${tong}`).toBe('none');
      expect(cs.backgroundImage, `tông ${tong}`).toContain('linear-gradient');
      expect(cs.backgroundImage, `tông ${tong}`).toContain(mauDau);
      expect(cs.backgroundImage, `tông ${tong}`).toContain(mauCuoi);
    }
  });

  it('thẻ có tiêu đề chứa core-stat (coreCardKpi) là thẻ thường — vẫn mờ, không dải chuyển sắc', async () => {
    const { card } = await dung();
    expect(card.querySelector('core-stat')).not.toBeNull();
    const cs = getComputedStyle(card);
    expect(cs.backdropFilter).not.toBe('none');
    expect(cs.backgroundImage).toBe('none');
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

/**
 * Mờ chéo skeleton → nội dung của thẻ (DESIGN.md §7 hàng *Skeleton → nội dung*, vai `skeleton-crossfade`; ADR-0173): thân
 * mờ vào cùng lúc khối trạng thái mờ ra, khối đó rời luồng tại chỗ nên thẻ không đổi cao. `animate.leave` tắt sẵn trong
 * TestBed nên bật `animationsEnabled` để hàm chiều ra của Core chạy thật. Đo thời gian bằng đồng hồ thật như các ca
 * `loading` ở trên (ngưỡng trễ 1000 ms, giữ tối thiểu 500 ms của `coreDeferredLoading`).
 */
describe('CoreCard — mờ chéo skeleton → nội dung', () => {
  beforeEach(() => TestBed.configureTestingModule({ animationsEnabled: true }));

  const nghi = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

  async function dung() {
    const fixture = TestBed.createComponent(GiuChoHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#giu-cho')!;
    const body = () => card.querySelector<HTMLElement>('.core-card__body')!;
    return { fixture, card, body, host: fixture.componentInstance };
  }

  /** Cho thẻ vào `loading` tới lúc thanh giữ chỗ đã hiện trên màn (sau ngưỡng 1000 ms). */
  async function denLucCoThanh(fixture: { whenStable(): Promise<unknown> }, host: GiuChoHost) {
    host.state.set('loading');
    await fixture.whenStable();
    await nghi(1050);
    await fixture.whenStable();
  }

  it('lần dựng đầu (không qua loading): không dấu mờ chéo, không khối trạng thái', async () => {
    const { card, fixture } = await dung();
    expect(card.hasAttribute('data-crossfade')).toBe(false);
    expect(card.querySelector('.core-card__state')).toBeNull();
    fixture.nativeElement.remove();
  });

  // Đã sửa (2026-11-26): chú thích của `vuaTaiXong` ở card.ts nói loading ngắn hơn ngưỡng
  // (chưa vẽ thanh nào) thì KHÔNG mờ chéo, nhưng nó đọc `view()` — mà `view()` trả `state()` ('loading') suốt quãng trễ vì
  // `showSkeleton()` còn false. Nên loading → ready dưới 1000 ms vẫn bật `data-crossfade` và thân (đang hidden) mờ vào từ 0
  // dù không có thanh nào mờ ra. Mong đợi theo chú thích: dấu chỉ bật khi thanh đã hiện.
  it('đối chứng: loading ngắn hơn ngưỡng 1000 ms (chưa vẽ thanh nào) rồi ready — KHÔNG mờ chéo', async () => {
    const { card, fixture, host } = await dung();
    host.state.set('loading');
    await fixture.whenStable();
    host.state.set('ready');
    await fixture.whenStable();
    await nghi(1050);
    await fixture.whenStable();
    expect(card.hasAttribute('data-crossfade')).toBe(false);
    fixture.nativeElement.remove();
  });

  it('đã vẽ thanh giữ chỗ rồi ready: dấu mờ chéo bật; thân mờ vào, khối trạng thái ra chồng lên (inert, rời luồng) — thẻ không đổi cao', async () => {
    const { card, body, fixture, host } = await dung();
    await denLucCoThanh(fixture, host);
    const khoi = card.querySelector<HTMLElement>('.core-card__state')!;
    expect(khoi).not.toBeNull();
    const caoKhiTai = card.getBoundingClientRect().height;

    host.state.set('ready');
    await fixture.whenStable();
    // `coreDeferredLoading` giữ thanh tối thiểu 500 ms: đợi tới lúc view đổi sang ready.
    await nghi(520);
    await fixture.whenStable();

    expect(card.hasAttribute('data-crossfade')).toBe(true);
    expect(body().hidden).toBe(false);
    expect(khoi.isConnected, 'khối trạng thái còn tới hết mờ ra').toBe(true);
    expect(khoi.hasAttribute('inert')).toBe(true);
    expect(khoi.hasAttribute('data-ra')).toBe(true);
    const cs = getComputedStyle(khoi);
    expect(cs.position).toBe('absolute');
    expect(cs.pointerEvents).toBe('none');
    expect(khoi.style.getPropertyValue('--_ra-tren')).not.toBe('');
    expect(khoi.style.getPropertyValue('--_ra-rong')).not.toBe('');
    expect(card.getBoundingClientRect().height).toBeCloseTo(caoKhiTai, 0);
    const vao = body()
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName?.endsWith('noi-dung-vao'));
    expect(vao, 'thân chạy keyframe mờ vào').toBeDefined();
    await Promise.allSettled(khoi.getAnimations().map((a) => a.finished));
    await nghi(0);
    expect(khoi.isConnected).toBe(false);
    fixture.nativeElement.remove();
  });

  it('dấu mờ chéo gỡ khi view rời ready (loading lại): lần tải sau không mang dấu cũ', async () => {
    const { card, fixture, host } = await dung();
    await denLucCoThanh(fixture, host);
    host.state.set('ready');
    await fixture.whenStable();
    await nghi(520);
    await fixture.whenStable();
    expect(card.hasAttribute('data-crossfade')).toBe(true);

    host.state.set('loading');
    await fixture.whenStable();
    expect(card.hasAttribute('data-crossfade')).toBe(false);
    fixture.nativeElement.remove();
  });

  it('đối chứng: chuyển từ empty sang ready không phải mờ chéo skeleton', async () => {
    const { card, fixture, host } = await dung();
    host.state.set('empty');
    await fixture.whenStable();
    host.state.set('ready');
    await fixture.whenStable();
    expect(card.hasAttribute('data-crossfade')).toBe(false);
    fixture.nativeElement.remove();
  });
});
