import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreTab, CoreTabs } from './tabs';

// Chữ của nút "Xem thêm" đi qua khoá `chung.tabs.*` (luật F8).
class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { tabs: { xemThem: 'Xem thêm', xemThemSo: 'Xem thêm {{so}} tab' } } });
  }
}

function cauHinhDich(): void {
  TestBed.configureTestingModule({
    providers: [
      provideTranslateService({
        lang: 'vi',
        fallbackLang: 'vi',
        loader: provideTranslateLoader(TranslateLoaderGia),
      }),
    ],
  });
}

@Component({
  imports: [CoreTabs, CoreTab],
  template: `
    <core-tabs label="Hồ sơ nhân viên" [(value)]="value" [panels]="panels()" [busy]="busy()">
      <core-tab value="Thông tin chung" label="Thông tin chung">Họ tên, ngày sinh</core-tab>
      <core-tab value="Hợp đồng" label="Hợp đồng" [count]="2">Hợp đồng lao động</core-tab>
      <core-tab value="Bảo hiểm" label="Bảo hiểm" disabled>Sổ BHXH</core-tab>
      <core-tab value="Tài liệu" label="Tài liệu">CCCD, bằng cấp</core-tab>
    </core-tabs>
  `,
})
class Host {
  readonly value = signal<string | undefined>(undefined);
  readonly panels = signal(true);
  readonly busy = signal(false);
}

describe('CoreTabs', () => {
  function setup() {
    cauHinhDich();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const tabs = () => [...el.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const key = async (k: string) => {
      el.querySelector('[role="tab"][tabindex="0"]')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true }),
      );
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, tabs, key };
  }

  it('selects the first tab by default and has a single Tab stop', () => {
    const { el, tabs } = setup();
    expect(el.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe(
      'Hồ sơ nhân viên',
    );
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(tabs().map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(el.querySelector('[role="tabpanel"]')!.textContent).toContain('Họ tên');
  });

  it('uses valid, space-free ids even when values are free text', () => {
    const { el, tabs } = setup();
    for (const t of tabs()) expect(t.id).toMatch(/^[\w-]+$/);
    const panel = el.querySelector('[role="tabpanel"]')!;
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs()[0].id);
    expect(tabs()[0].getAttribute('aria-controls')).toBe(panel.id);
  });

  it('moves with arrow keys (skipping disabled tabs), wraps, and focuses the selected tab', async () => {
    const { host, tabs, key, el } = setup();
    await key('ArrowRight');
    expect(host.value()).toBe('Hợp đồng');
    await key('ArrowRight');
    expect(host.value()).toBe('Tài liệu');
    expect(document.activeElement).toBe(tabs()[3]);
    await key('ArrowRight');
    expect(host.value()).toBe('Thông tin chung');
    await key('ArrowLeft');
    expect(host.value()).toBe('Tài liệu');
    expect(el.querySelector('[role="tabpanel"]')!.getAttribute('aria-labelledby')).toBe(
      tabs()[3].id,
    );
  });

  it('jumps with Home and End', async () => {
    const { host, key } = setup();
    await key('End');
    expect(host.value()).toBe('Tài liệu');
    await key('Home');
    expect(host.value()).toBe('Thông tin chung');
  });

  it('ignores clicks on a disabled tab and shows counts', async () => {
    const { fixture, host, tabs } = setup();
    expect(tabs()[2].disabled).toBe(true);
    tabs()[2].click();
    await fixture.whenStable();
    expect(host.value()).toBeUndefined();
    expect(tabs()[1].textContent).toContain('2');
  });

  it('keeps one Tab stop even when the value matches no tab or a disabled one', async () => {
    const { fixture, host, tabs } = setup();
    host.value.set('Không tồn tại');
    await fixture.whenStable();
    expect(tabs().filter((t) => t.tabIndex === 0)).toEqual([tabs()[0]]);
    host.value.set('Bảo hiểm');
    await fixture.whenStable();
    expect(tabs().filter((t) => t.tabIndex === 0)).toEqual([tabs()[0]]);
  });

  it('busy: aria-busy trên tabpanel, dải tab vẫn bấm được (không khoá)', async () => {
    const { fixture, host, el, tabs } = setup();
    expect(el.querySelector('[role="tabpanel"]')!.hasAttribute('aria-busy')).toBe(false);
    host.busy.set(true);
    await fixture.whenStable();
    expect(el.querySelector('[role="tabpanel"]')!.getAttribute('aria-busy')).toBe('true');
    expect(tabs().filter((t) => !t.disabled).length).toBe(3);
  });

  it('hình: đường trượt bo --core-radius-segment; núm của tab đang chọn bo --core-radius-segment-thumb, không vạch dưới', () => {
    const { el, tabs } = setup();
    const lt = getComputedStyle(el.querySelector('.core-tabs__list')!);
    expect(lt.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-segment'),
    );
    expect(lt.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-track'));
    expect(getComputedStyle(el.querySelector('.core-tabs__bar')!).borderBottomWidth).toBe('0px');
    // Nền, bo, bóng của tab đang chọn nằm ở núm chung `.core-tabs__thumb` (ADR-0173, vai `thumb`), không ở chính tab.
    const num = getComputedStyle(el.querySelector('.core-tabs__thumb')!);
    expect(num.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-thumb'));
    expect(num.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-segment-thumb'),
    );
    expect(num.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-xs'));
    expect(getComputedStyle(tabs()[0]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(tabs()[0], '::after').content).toBe('none');
    expect(getComputedStyle(tabs()[1]).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(tabs()[2]).opacity).toBe(
      giaTriToken('opacity', '--core-opacity-disabled'),
    );
  });

  describe('núm chung của tab đang chọn (.core-tabs__thumb)', () => {
    const thumb = (el: HTMLElement) => el.querySelector<HTMLElement>('.core-tabs__thumb')!;
    const viTri = (n: HTMLElement) => ({
      x: n.style.getPropertyValue('--_x'),
      sx: Number(n.style.getPropertyValue('--_sx')),
    });
    const trượtXong = (n: HTMLElement) =>
      Promise.allSettled(n.getAnimations().map((a) => a.finished));

    it('chỉ một núm, trang trí (aria-hidden), không là tab và không vào thứ tự đọc', () => {
      const { el, tabs } = setup();
      expect(el.querySelectorAll('.core-tabs__thumb')).toHaveLength(1);
      expect(thumb(el).getAttribute('aria-hidden')).toBe('true');
      expect(thumb(el).getAttribute('role')).toBeNull();
      expect(tabs()).not.toContain(thumb(el));
      expect(getComputedStyle(thumb(el)).pointerEvents).toBe('none');
    });

    it('lần vẽ đầu núm nằm thẳng trên tab đang chọn, không trượt từ góc', () => {
      const { el, tabs } = setup();
      const t = tabs()[0];
      expect(viTri(thumb(el)).x).toBe(`${t.offsetLeft}px`);
      expect(thumb(el).getAnimations().filter((a) => a instanceof CSSTransition)).toHaveLength(0);
      const m = new DOMMatrixReadOnly(getComputedStyle(thumb(el)).transform);
      expect(m.m41).toBeCloseTo(t.offsetLeft, 0);
      expect(m.m42).toBeCloseTo(t.offsetTop, 0);
      expect(thumb(el).getBoundingClientRect().height).toBeCloseTo(t.offsetHeight, 0);
    });

    it('chọn tab khác: núm trượt (transform chuyển tiếp) rồi dừng đúng chỗ tab đó, rộng đúng bề rộng tab', async () => {
      const { fixture, host, el, tabs } = setup();
      host.value.set('Tài liệu');
      fixture.detectChanges();
      await fixture.whenStable();
      const dich = tabs()[3];
      expect(viTri(thumb(el)).x).toBe(`${dich.offsetLeft}px`);
      await trượtXong(thumb(el));
      const nhan = thumb(el).getBoundingClientRect();
      const tab = dich.getBoundingClientRect();
      expect(nhan.left).toBeCloseTo(tab.left, 0);
      expect(nhan.width).toBeCloseTo(tab.width, 0);
    });

    it('trượt bằng transform, không bằng left/width: chỉ thuộc tính transform có chuyển tiếp', () => {
      const { el } = setup();
      expect(getComputedStyle(thumb(el)).transitionProperty).toBe('transform');
    });

    it('chọn bằng phím mũi tên cũng đưa núm tới tab mới (bỏ qua tab khoá)', async () => {
      const { host, el, tabs, key } = setup();
      await key('ArrowRight');
      expect(host.value()).toBe('Hợp đồng');
      expect(viTri(thumb(el)).x).toBe(`${tabs()[1].offsetLeft}px`);
      await key('ArrowRight');
      expect(viTri(thumb(el)).x).toBe(`${tabs()[3].offsetLeft}px`);
    });
  });

  it('renders no tabpanel (and no aria-controls) when panels is off', async () => {
    const { fixture, host, el, tabs } = setup();
    host.panels.set(false);
    await fixture.whenStable();
    expect(el.querySelector('[role="tabpanel"]')).toBeNull();
    expect(tabs()[0].hasAttribute('aria-controls')).toBe(false);
  });
});

@Component({
  imports: [CoreTabs, CoreTab],
  template: `
    <core-tabs label="Danh mục tổ chức" [panels]="false" [(value)]="value">
      @for (c of catalogs; track c) {
        <core-tab [value]="c" [label]="c" />
      }
    </core-tabs>
  `,
})
class ManyTabs {
  readonly catalogs = [
    'Chức danh',
    'Cấp bậc',
    'Phòng ban',
    'Loại hợp đồng',
    'Ca làm việc',
    'Lý do nghỉ việc',
  ];
  readonly value = signal<string | undefined>(undefined);
}

describe('CoreTabs overflow', () => {
  // No layout engine in the test DOM: give every tab 100px, the "Xem thêm" button 80px, the bar 350px.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const width = this.classList.contains('core-tabs__more')
        ? 80
        : this.classList.contains('core-tabs__tab')
          ? 100
          : 0;
      return {
        width,
        height: 40,
        top: 0,
        left: 0,
        right: width,
        bottom: 40,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect;
    });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('core-tabs__bar') ? 350 : 0;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  async function setup() {
    cauHinhDich();
    const fixture = TestBed.createComponent(ManyTabs);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const tabs = () => [...el.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const more = el.querySelector<HTMLButtonElement>('.core-tabs__more')!;
    return { fixture, host: fixture.componentInstance, el, tabs, more };
  }

  it('moves the tabs that do not fit under "Xem thêm", outside the tablist', async () => {
    const { tabs, more } = await setup();
    expect(
      tabs()
        .filter((t) => t.hasAttribute('data-overflow'))
        .map((t) => t.textContent!.trim()),
    ).toEqual(['Phòng ban', 'Loại hợp đồng', 'Ca làm việc', 'Lý do nghỉ việc']);
    expect(more.hasAttribute('data-hidden')).toBe(false);
    expect(more.getAttribute('aria-label')).toBe('Xem thêm 4 tab');
    expect(more.closest('[role="tablist"]')).toBeNull();
  });

  it('keeps the selected tab visible, and arrow keys only visit visible tabs', async () => {
    const { fixture, host, tabs, el } = await setup();
    host.value.set('Lý do nghỉ việc');
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    const visible = tabs()
      .filter((t) => !t.hasAttribute('data-overflow'))
      .map((t) => t.textContent!.trim());
    expect(visible).toEqual(['Chức danh', 'Lý do nghỉ việc']);
    el.querySelector('[role="tab"][tabindex="0"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await fixture.whenStable();
    expect(host.value()).toBe('Chức danh');
  });
});

@Component({
  imports: [CoreTabs, CoreTab],
  template: `
    <core-tabs label="Hồ sơ" [(value)]="value">
      <core-tab value="a" label="Thông tin chung"
        ><input class="note" aria-label="Ghi chú"
      /></core-tab>
      <core-tab value="b" label="Hợp đồng">Hợp đồng lao động</core-tab>
    </core-tabs>
  `,
})
class TabWithInput {
  readonly value = signal<string | undefined>('a');
}

describe('CoreTabs panel content', () => {
  it('keeps the content of a tab (and what was typed) when switching away and back', async () => {
    cauHinhDich();
    const fixture = TestBed.createComponent(TabWithInput);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLInputElement>('input.note')!.value = 'Đang nhập dở';
    fixture.componentInstance.value.set('b');
    await fixture.whenStable();
    expect(el.querySelector('input.note')).toBeNull();
    fixture.componentInstance.value.set('a');
    await fixture.whenStable();
    expect(el.querySelector<HTMLInputElement>('input.note')!.value).toBe('Đang nhập dở');
  });
});
