import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { choChuyenDongXong, laDangRa } from '../../chuyen-dong.testing';
import { CoreFilter } from './filter';
import { CoreFilterChip, CoreFilterChips } from './filter-chips';
import { CoreFilterState } from './filter-state';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: {
        huy: 'Huỷ',
        xoaBoLoc: 'Xoá bộ lọc',
        loc: {
          nutLoc: 'Bộ lọc',
          nutLocCoDieuKien: 'Bộ lọc, {{soLuong}} điều kiện đang bật',
          tieuDe: 'Bộ lọc',
          apDung: 'Áp dụng',
          xoaHet: 'Xoá hết',
          nhomDangApDung: 'Bộ lọc đang áp dụng',
          conLai: 'Xem thêm {{soLuong}} điều kiện đang áp dụng',
        },
        locChip: { goKhongGiaTri: 'Gỡ lọc {{nhan}}' },
      },
    });
  }
}

const dich = () =>
  provideTranslateService({
    lang: 'vi',
    fallbackLang: 'vi',
    loader: provideTranslateLoader(FakeTranslateLoader),
  });

describe('CoreFilterState', () => {
  it('edits a draft and only applies it on apply()', () => {
    const f = new CoreFilterState({ status: 'all', groups: [] as string[] });
    expect(f.activeCount()).toBe(0);
    f.edit();
    f.set('status', 'inactive');
    f.toggle('groups', 'Quản lý', true);
    f.toggle('groups', 'Hỗ trợ', true);
    f.toggle('groups', 'Quản lý', false);
    expect(f.applied().status).toBe('all');
    f.apply();
    expect(f.applied()).toEqual({ status: 'inactive', groups: ['Hỗ trợ'] });
    expect(f.activeCount()).toBe(2);
    expect(f.isActive('groups')).toBe(true);
  });

  it('reset only touches the draft; clear and clearAll touch what is applied', () => {
    const f = new CoreFilterState({ status: 'all', groups: [] as string[] });
    f.set('status', 'active');
    f.set('groups', ['Chuyên môn']);
    f.apply();
    f.resetDraft();
    expect(f.draft()).toEqual(f.defaults);
    expect(f.activeCount()).toBe(2);
    f.clear('status');
    expect(f.activeCount()).toBe(1);
    f.clearAll();
    expect(f.activeCount()).toBe(0);
  });
});

@Component({
  imports: [CoreFilter, CoreFilterChips],
  template: `
    <button type="button" id="truoc">trước</button>
    <core-filter
      #filter
      title="Lọc chức danh"
      [panelId]="panelId()"
      [activeCount]="state.activeCount()"
      (opened)="state.edit()"
      (applied)="state.apply()"
      (reset)="state.resetDraft()"
    >
      <label
        ><input
          type="checkbox"
          class="inactive"
          [checked]="state.draft().status === 'inactive'"
          (change)="state.set('status', $any($event.target).checked ? 'inactive' : 'all')"
        />
        Ngừng sử dụng</label
      >
    </core-filter>
    <button type="button" id="sau">sau</button>
    <!-- Như các trang dùng: hàng chip gỡ cùng điều kiện cuối. -->
    @if (chips().length) {
      <div [style.inline-size.px]="rongHang()">
        <core-filter-chips
          [chips]="chips()"
          [returnFocusTo]="filter"
          (remove)="state.clear($any($event))"
          (clearAll)="state.clearAll()"
        />
      </div>
    }
  `,
})
class Host {
  readonly state = new CoreFilterState({ status: 'all', groups: [] as string[] });
  readonly panelId = signal<string | null>(null);
  readonly rongHang = signal(600);
  readonly chips = computed<CoreFilterChip[]>(() => [
    ...(this.state.isActive('status')
      ? [{ key: 'status', label: 'Trạng thái: Ngừng sử dụng' }]
      : []),
    ...(this.state.isActive('groups')
      ? [{ key: 'groups', label: `Nhóm: ${this.state.applied().groups.join(', ')}` }]
      : []),
  ]);
}

describe('CoreFilter + CoreFilterChips', () => {
  beforeEach(() =>
    // TestBed tắt `animate.leave` sẵn: bật để hàm chiều ra của Core chạy thật (ADR-0173 quyết định 10).
    TestBed.configureTestingModule({ animationsEnabled: true, providers: [dich()] }),
  );
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const trigger = el.querySelector<HTMLButtonElement>('.core-filter__trigger')!;
    const panel = () => document.querySelector<HTMLElement>('.core-filter__panel');
    const button = (name: string) =>
      [...panel()!.querySelectorAll('button')].find((b) => b.textContent!.trim() === name)!;
    const stable = async () => {
      await fixture.whenStable();
      await new Promise((r) => setTimeout(r));
      fixture.detectChanges();
    };
    /** Sau một lệnh đóng: chờ hết chiều ra rồi cho Angular gỡ bảng. */
    const sauDong = async () => {
      await stable();
      await choChuyenDongXong();
      fixture.detectChanges();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      el,
      trigger,
      panel,
      button,
      stable,
      sauDong,
    };
  }

  it('nút lọc chỉ có icon phễu, tên truy cập là aria-label, mở bảng hộp thoại KHÔNG modal có tên', async () => {
    const { trigger, panel, stable } = setup();
    expect(trigger.hasAttribute('data-icon-only')).toBe(true);
    expect(trigger.textContent!.trim()).toBe('');
    await stable();
    expect(trigger.getAttribute('aria-label')).toBe('Bộ lọc');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
    trigger.click();
    await stable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const dialog = panel()!.closest('[role="dialog"]')!;
    expect(dialog.id).toMatch(/^core-filter-\d+-panel$/);
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
    expect(dialog.hasAttribute('aria-modal')).toBe(false);
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Lọc chức danh',
    );
    expect(panel()!.querySelector('input.inactive')).not.toBeNull();
    expect(document.querySelector('.cdk-overlay-backdrop'), 'không lớp nền').toBeNull();
  });

  it('mở bảng: focus vào trường đầu; Esc đóng và trả focus về nút lọc, KHÔNG áp', async () => {
    const { host, trigger, panel, stable, sauDong } = setup();
    trigger.click();
    await stable();
    const truong = panel()!.querySelector<HTMLInputElement>('input.inactive')!;
    expect(document.activeElement).toBe(truong);
    truong.click();
    truong.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await stable();
    // Trạng thái và focus đổi NGAY lúc lệnh đóng; bảng còn ở chiều ra tới hết hoạt cảnh.
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    await sauDong();
    expect(panel()).toBeNull();
    expect(host.state.activeCount()).toBe(0);
  });

  describe('chiều ra (ADR-0173 quyết định 4.1: đóng bằng detach(), animate.leave giữ bảng)', () => {
    const be = (p: () => HTMLElement | null) => p()!.closest<HTMLElement>('.core-filter__surface')!;

    it('đóng bằng "Huỷ": bảng còn trong DOM mang inert và data-ra tới hết hoạt cảnh, rồi mới gỡ (bắt người sửa quay về dispose() trần)', async () => {
      const { trigger, panel, button, stable, sauDong } = setup();
      trigger.click();
      await stable();
      await choChuyenDongXong();
      const be1 = be(panel);
      button('Huỷ').click();
      await stable();
      expect(be1.isConnected, 'bảng còn tới hết chiều ra').toBe(true);
      expect(laDangRa(be1)).toBe(true);
      await sauDong();
      expect(be1.isConnected).toBe(false);
    });

    it('bảng đang ra không nhận focus: trường trong nó không focus được (inert)', async () => {
      const { trigger, panel, button, stable, sauDong } = setup();
      trigger.click();
      await stable();
      await choChuyenDongXong();
      const truong = panel()!.querySelector<HTMLInputElement>('input.inactive')!;
      button('Huỷ').click();
      await stable();
      truong.focus();
      expect(document.activeElement).not.toBe(truong);
      await sauDong();
    });

    it('mở lại lúc bảng cũ còn đang ra: bảng cũ gỡ ngay, chỉ còn một bảng đang mở, không inert', async () => {
      const { trigger, button, stable, sauDong } = setup();
      trigger.click();
      await stable();
      await choChuyenDongXong();
      button('Huỷ').click();
      await stable();
      expect(document.querySelectorAll('.core-filter__surface')).toHaveLength(1);

      trigger.click();
      await stable();

      const be2 = document.querySelectorAll<HTMLElement>('.core-filter__surface');
      expect(be2).toHaveLength(1);
      expect(laDangRa(be2[0])).toBe(false);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      await choChuyenDongXong();
      expect(document.querySelectorAll('.core-filter__surface')).toHaveLength(1);
      await sauDong();
    });
  });

  it('không bẫy focus: Tab ra khỏi trường cuối đóng bảng và đi tiếp sau nút lọc; Shift+Tab ở trường đầu dừng ở nút', async () => {
    const { trigger, panel, button, stable, sauDong } = setup();
    trigger.click();
    await stable();
    const ap = button('Áp dụng');
    ap.focus();
    ap.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    await sauDong();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger);
    trigger.click();
    await stable();
    const dau = panel()!.querySelector<HTMLInputElement>('input.inactive')!;
    const ev = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    dau.dispatchEvent(ev);
    await sauDong();
    expect(ev.defaultPrevented).toBe(true);
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('bảng co chiều rộng tối đa của màn khi hẹp', async () => {
    const { trigger, panel, stable } = setup();
    trigger.click();
    await stable();
    const rong = panel()!.getBoundingClientRect().width;
    expect(rong).toBeLessThanOrEqual(window.innerWidth);
    expect(rong).toBeGreaterThan(0);
  });

  it('applies on "Áp dụng": số điều kiện nổi ở góc nút (không đổi màu), tên truy cập nêu số, hiện chip', async () => {
    const { host, el, trigger, panel, button, stable, sauDong } = setup();
    trigger.click();
    await stable();
    panel()!.querySelector<HTMLInputElement>('input.inactive')!.click();
    expect(host.state.activeCount()).toBe(0);
    button('Áp dụng').click();
    await sauDong();
    expect(panel()).toBeNull();
    expect(host.state.activeCount()).toBe(1);
    expect(trigger.hasAttribute('data-active')).toBe(true);
    const so = trigger.querySelector('.core-filter__count')!;
    expect(so.textContent).toBe('1');
    expect(so.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(so).position).toBe('absolute');
    expect(trigger.getAttribute('aria-label')).toBe('Bộ lọc, 1 điều kiện đang bật');
    const chip = el.querySelector<HTMLButtonElement>('.core-filter-chip')!;
    expect(chip.getAttribute('aria-label')).toBe('Gỡ lọc Trạng thái: Ngừng sử dụng');
    expect(el.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe(
      'Bộ lọc đang áp dụng',
    );
  });

  it('panelId names the panel: aria-controls points at it while open, and is gone once closed', async () => {
    const { fixture, host, trigger, panel, button, stable } = setup();
    host.panelId.set('loc-chuc-danh');
    fixture.detectChanges();
    trigger.click();
    await stable();
    expect(panel()!.closest('[role="dialog"]')!.id).toBe('loc-chuc-danh');
    expect(trigger.getAttribute('aria-controls')).toBe('loc-chuc-danh');
    button('Huỷ').click();
    await stable();
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
  });

  it('"Áp dụng" is never locked; "Xoá hết" emits reset, keeps the panel open, stays unlocked and puts focus on the first field', async () => {
    const { host, trigger, panel, button, stable } = setup();
    host.state.set('status', 'inactive');
    host.state.apply();
    trigger.click();
    await stable();
    expect(button('Áp dụng').getAttribute('aria-disabled')).toBeNull();
    const field = panel()!.querySelector<HTMLInputElement>('input.inactive')!;
    expect(field.checked).toBe(true);
    button('Xoá hết').focus();
    button('Xoá hết').click();
    await stable();
    expect(panel()).not.toBeNull();
    expect(host.state.draft()).toEqual(host.state.defaults);
    expect(field.checked).toBe(false);
    expect(document.activeElement).toBe(field);
    expect(button('Xoá hết').getAttribute('aria-disabled')).toBeNull();
    expect(button('Áp dụng').getAttribute('aria-disabled')).toBeNull();
  });

  it('"Huỷ" closes without applying, and the draft restarts from what is applied next time', async () => {
    const { host, trigger, panel, button, stable, sauDong } = setup();
    trigger.click();
    await stable();
    panel()!.querySelector<HTMLInputElement>('input.inactive')!.click();
    button('Huỷ').click();
    await sauDong();
    expect(panel()).toBeNull();
    expect(host.state.activeCount()).toBe(0);
    trigger.click();
    await stable();
    expect(panel()!.querySelector<HTMLInputElement>('input.inactive')!.checked).toBe(false);
  });

  it('Enter in the panel applies (it is a form)', async () => {
    const { host, trigger, panel, stable } = setup();
    trigger.click();
    await stable();
    panel()!.querySelector<HTMLInputElement>('input.inactive')!.click();
    panel()!.dispatchEvent(new Event('submit', { cancelable: true }));
    await stable();
    expect(host.state.activeCount()).toBe(1);
  });

  it('removing the last chip returns focus to the filter button', async () => {
    const { fixture, host, el, trigger, stable } = setup();
    host.state.set('status', 'inactive');
    host.state.apply();
    await stable();
    // One chip: no "Xoá bộ lọc" — the chip's own button already clears everything.
    expect(el.querySelector('.core-filter-chips__clear')).toBeNull();
    el.querySelector<HTMLButtonElement>('.core-filter-chip')!.click();
    await stable();
    fixture.detectChanges();
    await stable();
    expect(host.state.activeCount()).toBe(0);
    expect(el.querySelector('.core-filter-chip')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

describe('CoreFilterChips', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ animationsEnabled: true, providers: [dich()] }),
  );
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  async function dung() {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    host.state.set('status', 'inactive');
    host.state.set('groups', ['Quản lý']);
    host.state.apply();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();
    return { fixture, host, el: fixture.nativeElement as HTMLElement };
  }

  it('"Xoá bộ lọc" clears everything and returns focus to the filter button', async () => {
    const { host, el, fixture } = await dung();
    expect(el.querySelectorAll('.core-filter-chip').length).toBe(2);
    el.querySelector<HTMLButtonElement>('.core-filter-chips__clear')!.click();
    await fixture.whenStable();
    expect(host.state.activeCount()).toBe(0);
    expect(el.querySelector('core-filter-chips')).toBeNull();
    expect(document.activeElement).toBe(el.querySelector('.core-filter__trigger'));
  });

  it('hàng chip MỘT dòng: đủ chỗ thì không có "+N"; chip hiện đều nằm trên một hàng', async () => {
    const { el } = await dung();
    const them = el.querySelector<HTMLElement>('.core-filter-chips__more')!;
    expect(them.hidden).toBe(true);
    const chips = [...el.querySelectorAll<HTMLElement>('.core-filter-chip')];
    expect(new Set(chips.map((c) => Math.round(c.getBoundingClientRect().top))).size).toBe(1);
  });

  it('chip tràn gộp thành "+N" mở popover danh sách chip còn lại (có nút gỡ); không xuống dòng', async () => {
    const { fixture, host, el } = await dung();
    host.rongHang.set(170);
    fixture.detectChanges();
    const them = el.querySelector<HTMLElement>('.core-filter-chips__more')!;
    // Đo tràn chạy theo ResizeObserver, trễ theo tải máy: chờ tới khi "+N" hiện thay vì ngủ một khoảng cố định.
    for (let i = 0; i < 100 && them.hidden; i++) {
      await new Promise((r) => setTimeout(r, 20));
      fixture.detectChanges();
    }
    expect(them.hidden).toBe(false);
    const hien = [...el.querySelectorAll<HTMLElement>('.core-filter-chips__item')].filter(
      (li) => !li.hidden,
    );
    expect(them.textContent!.trim()).toBe(`+${2 - hien.length}`);
    expect(them.getAttribute('aria-label')).toBe(
      `Xem thêm ${2 - hien.length} điều kiện đang áp dụng`,
    );
    const hang = el.querySelector<HTMLElement>('.core-filter-chips')!;
    expect(hang.scrollWidth).toBeLessThanOrEqual(hang.clientWidth + 1);
    expect(them.getAttribute('aria-expanded')).toBe('false');
    them.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    fixture.detectChanges();
    expect(them.getAttribute('aria-expanded')).toBe('true');
    const pane = document.querySelector<HTMLElement>('.core-filter-chips-pane [role="dialog"]')!;
    expect(pane, 'popover danh sách chip còn lại').not.toBeNull();
    expect(document.querySelector('.core-filter__panel'), 'không mở bảng lọc').toBeNull();
    const conLai = [...pane.querySelectorAll<HTMLButtonElement>('button.core-filter-chip')];
    expect(conLai.length).toBe(2 - hien.length);
    expect(document.activeElement).toBe(conLai[0]);
    // Chip ở pane và chip ở hàng chính cùng một hình (hai vế selector của cùng một luật, F55).
    const chipHang = getComputedStyle(el.querySelector<HTMLElement>('.core-filter-chip')!);
    const chipPane = getComputedStyle(conLai[0]);
    expect(chipPane.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    for (const k of [
      'backgroundColor',
      'borderTopLeftRadius',
      'fontSize',
      'paddingRight',
    ] as const) {
      expect(chipPane[k], k).toBe(chipHang[k]);
    }
    // Esc đóng, focus về "+N".
    conLai[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    // Focus về "+N" và trạng thái đổi NGAY; danh sách còn ở chiều ra tới hết hoạt cảnh.
    expect(document.activeElement).toBe(them);
    expect(them.getAttribute('aria-expanded')).toBe('false');
    await choChuyenDongXong();
    expect(document.querySelector('.core-filter-chips-pane')).toBeNull();
  });

  it('hàng quá hẹp để chứa nổi một chip: gộp thành "+N", không để chip bị cắt còn một hai ký tự', async () => {
    const { fixture, host, el } = await dung();
    // Còn đúng MỘT chip: đo bề rộng tự nhiên của nó thay vì bề rộng đã bị bóp theo hàng.
    host.state.clear('groups');
    fixture.detectChanges();
    host.rongHang.set(60);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 50));
    fixture.detectChanges();
    const them = el.querySelector<HTMLElement>('.core-filter-chips__more')!;
    const hien = [...el.querySelectorAll<HTMLElement>('.core-filter-chips__item')].filter(
      (li) => !li.hidden,
    );
    expect(hien.length, 'không chip nào hiện').toBe(0);
    expect(them.hidden).toBe(false);
    expect(them.textContent!.trim()).toBe('+1');
  });

  it('gỡ chip trong popover "+N": phát remove đúng khoá; hết chip còn lại thì popover đóng', async () => {
    const { fixture, host, el } = await dung();
    host.rongHang.set(170);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 50));
    fixture.detectChanges();
    const them = el.querySelector<HTMLElement>('.core-filter-chips__more')!;
    const hien = [...el.querySelectorAll<HTMLElement>('.core-filter-chips__item')].filter(
      (li) => !li.hidden,
    ).length;
    them.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 30));
    const nutGo = document.querySelector<HTMLButtonElement>(
      '.core-filter-chips-pane button.core-filter-chip',
    )!;
    const conLai = 2 - hien;
    nutGo.click();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 60));
    fixture.detectChanges();
    await choChuyenDongXong();
    expect(host.state.activeCount()).toBe(1);
    if (conLai === 1)
      expect(
        document.querySelector('.core-filter-chips-pane'),
        'hết chip còn lại thì đóng',
      ).toBeNull();
  });
});
