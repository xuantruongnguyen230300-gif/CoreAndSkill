import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CoreIcon } from '../../icon/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { CoreButton, CoreButtonType, CoreButtonVariant } from './button';

@Component({
  imports: [CoreButton],
  template: `
    <form (submit)="onSubmit($event)">
      <button
        coreButton
        [variant]="variant()"
        [disabled]="disabled()"
        [loading]="loading()"
        [type]="type()"
        (click)="clicks = clicks + 1"
      >
        Lưu hồ sơ
      </button>
    </form>
    <a coreButton href="#ho-so" variant="ghost">Xem hồ sơ</a>
    <button coreButton id="static-disabled" disabled>Phê duyệt</button>
  `,
})
class Host {
  readonly variant = signal<CoreButtonVariant>('secondary');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  readonly type = signal<CoreButtonType>('button');
  clicks = 0;
  submits = 0;
  onSubmit(event: Event) {
    event.preventDefault();
    this.submits++;
  }
}

@Component({
  imports: [CoreButton, CoreIcon],
  template: `
    <button coreIconButton aria-label="Sửa hồ sơ" [loading]="loading()"><core-icon name="edit" /></button>
  `,
})
class IconOnlyHost {
  readonly loading = signal(false);
}

describe('CoreButton', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const anchor: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    const update = (fn: (h: Host) => void) => {
      fn(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { fixture, host: fixture.componentInstance, button, anchor, update };
  }

  it('renders the label and reflects variant/size as data attributes', () => {
    const { button, update } = setup();
    expect(button.textContent).toContain('Lưu hồ sơ');
    expect(button.classList).toContain('core-button');
    expect(button.dataset['variant']).toBe('secondary');
    expect(button.dataset['size']).toBe('md');
    update((h) => h.variant.set('danger'));
    expect(button.dataset['variant']).toBe('danger');
  });

  it('defaults to type="button" so it never submits a form by accident', () => {
    const { button, host, update } = setup();
    expect(button.getAttribute('type')).toBe('button');
    button.click();
    expect(host.submits).toBe(0);
    update((h) => h.type.set('submit'));
    button.click();
    expect(host.submits).toBe(1);
  });

  it('does not put a type attribute on anchors', () => {
    const { anchor } = setup();
    expect(anchor.hasAttribute('type')).toBe(false);
    expect(anchor.dataset['variant']).toBe('ghost');
  });

  it('activates on click when enabled', () => {
    const { button, host } = setup();
    button.click();
    expect(host.clicks).toBe(1);
  });

  describe('disabled (SPEC §6)', () => {
    it('uses aria-disabled and stays focusable so the reason can be explained', () => {
      const { button, update } = setup();
      update((h) => h.disabled.set(true));
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.hasAttribute('disabled')).toBe(false);
      button.focus();
      expect(document.activeElement).toBe(button);
    });

    it('removes a static native disabled attribute so the button stays focusable', () => {
      const { fixture } = setup();
      const staticDisabled: HTMLButtonElement =
        fixture.nativeElement.querySelector('#static-disabled');
      expect(staticDisabled.hasAttribute('disabled')).toBe(false);
      expect(staticDisabled.getAttribute('aria-disabled')).toBe('true');
      staticDisabled.focus();
      expect(document.activeElement).toBe(staticDisabled);
    });

    it('blocks activation before consumer click listeners run', () => {
      const { button, host, update } = setup();
      update((h) => h.disabled.set(true));
      button.click();
      expect(host.clicks).toBe(0);
    });

    it('blocks form submission', () => {
      const { button, host, update } = setup();
      update((h) => {
        h.type.set('submit');
        h.disabled.set(true);
      });
      button.click();
      expect(host.submits).toBe(0);
    });
  });

  describe('loading (SPEC §5)', () => {
    it('shows a spinner, sets aria-busy and keeps the label in the accessibility tree', () => {
      const { button, update } = setup();
      update((h) => h.loading.set(true));
      expect(button.getAttribute('aria-busy')).toBe('true');
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(button.querySelector('.core-button__spinner')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
      // Loop indicator: out of the global reduced-motion block, it slows down there instead of standing still.
      expect(button.querySelector('.core-button__spinner')?.hasAttribute('data-core-loop')).toBe(
        true,
      );
      expect(button.querySelector('.core-button__content')?.textContent).toContain('Lưu hồ sơ');
    });

    it('nút chỉ-icon: icon là con trực tiếp, không `<span>` bọc — nhân với số hàng của lưới (ADR-0146 quyết định 2) — và vẫn ẩn lúc tải', () => {
      const fixture = TestBed.createComponent(IconOnlyHost);
      fixture.detectChanges();
      const nut: HTMLButtonElement = fixture.nativeElement.querySelector('button');
      expect(nut.querySelector('.core-button__content')).toBeNull();
      expect([...nut.children].map((c) => c.localName)).toEqual(['core-icon']);
      fixture.componentInstance.loading.set(true);
      fixture.detectChanges();
      expect(nut.querySelector('.core-button__content')).toBeNull();
      expect([...nut.children].map((c) => c.localName)).toEqual(['span', 'core-icon']);
      // Còn trong luồng và trong cây truy cập, chỉ mờ đi — như `.core-button__content` của nút có chữ.
      const icon = nut.querySelector('core-icon')!;
      expect(getComputedStyle(icon).opacity).toBe('0');
      expect(getComputedStyle(icon).display).not.toBe('none');
      fixture.componentInstance.loading.set(false);
      fixture.detectChanges();
      expect([...nut.children].map((c) => c.localName)).toEqual(['core-icon']);
      expect(getComputedStyle(icon).opacity).toBe('1');
    });

    it('blocks activation and removes the spinner when done', () => {
      const { button, host, update } = setup();
      update((h) => h.loading.set(true));
      button.click();
      expect(host.clicks).toBe(0);
      update((h) => h.loading.set(false));
      expect(button.querySelector('.core-button__spinner')).toBeNull();
      expect(button.hasAttribute('aria-busy')).toBe(false);
      button.click();
      expect(host.clicks).toBe(1);
    });
  });

  describe('toggle button (pressed, SPEC §4/§6)', () => {
    @Component({
      imports: [CoreButton, CoreTooltip],
      template: `
        <button
          coreButton
          id="mine"
          [(pressed)]="mine"
          [disabled]="disabled()"
          (click)="clicks = clicks + 1"
        >
          Chỉ xem của tôi
        </button>
        <button
          coreIconButton
          id="panel"
          variant="ghost"
          aria-label="Hiện khung chi tiết"
          coreTooltip="Hiện khung chi tiết"
          [pressed]="true"
        >
          <span>i</span>
        </button>
        <button coreButton id="plain">Xuất file</button>
        <a coreButton id="link" href="#x" [pressed]="true">Liên kết</a>
      `,
    })
    class ToggleHost {
      mine = false;
      readonly disabled = signal(false);
      clicks = 0;
    }

    function toggleSetup() {
      const fixture = TestBed.createComponent(ToggleHost);
      fixture.detectChanges();
      const q = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
      return { fixture, host: fixture.componentInstance, q };
    }

    it('reflects pressed as aria-pressed and data-pressed', () => {
      const { q } = toggleSetup();
      expect(q('mine').getAttribute('aria-pressed')).toBe('false');
      expect(q('mine').hasAttribute('data-pressed')).toBe(false);
      expect(q('panel').getAttribute('aria-pressed')).toBe('true');
      expect(q('panel').hasAttribute('data-pressed')).toBe(true);
    });

    it('an ordinary button and a link never get aria-pressed', () => {
      const { q } = toggleSetup();
      expect(q('plain').hasAttribute('aria-pressed')).toBe(false);
      expect(q('link').hasAttribute('aria-pressed')).toBe(false);
    });

    it('click (Enter/Space on a native button) flips the state and updates the two-way binding', () => {
      const { fixture, host, q } = toggleSetup();
      q('mine').click();
      fixture.detectChanges();
      expect(host.mine).toBe(true);
      expect(host.clicks).toBe(1);
      expect(q('mine').getAttribute('aria-pressed')).toBe('true');
      q('mine').click();
      fixture.detectChanges();
      expect(host.mine).toBe(false);
      expect(q('mine').getAttribute('aria-pressed')).toBe('false');
    });

    it('a disabled toggle does not flip', () => {
      const { fixture, host, q } = toggleSetup();
      host.disabled.set(true);
      fixture.detectChanges();
      q('mine').click();
      fixture.detectChanges();
      expect(host.mine).toBe(false);
      expect(host.clicks).toBe(0);
      expect(q('mine').getAttribute('aria-pressed')).toBe('false');
    });
  });

  describe('coreIconButton — cảnh báo bản dev (Button.md *Cần chốt* 7)', () => {
    @Component({
      imports: [CoreButton, CoreTooltip],
      template: `
        <button coreIconButton id="du" aria-label="Xoá dòng" coreTooltip="Xoá dòng">x</button>
        <button coreIconButton id="thieu-tip" aria-label="Sửa dòng">x</button>
        <button coreIconButton id="thieu-nhan" coreTooltip="Sửa">x</button>
        <button coreButton id="co-chu">Lưu</button>
      `,
    })
    class CanhBaoHost {}

    async function dung() {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(CanhBaoHost);
      fixture.detectChanges();
      await fixture.whenStable();
      const bi = (id: string) =>
        warn.mock.calls
          .filter((c) => c[1] instanceof HTMLElement && (c[1] as HTMLElement).id === id)
          .map((c) => String(c[0]));
      return { bi };
    }

    it('nút chỉ-icon có cả aria-label lẫn coreTooltip: không cảnh báo', async () => {
      const { bi } = await dung();
      expect(bi('du')).toEqual([]);
    });

    it('nút chỉ-icon thiếu coreTooltip: cảnh báo nêu coreTooltip, không nêu aria-label', async () => {
      const { bi } = await dung();
      const loi = bi('thieu-tip');
      expect(loi.length).toBe(1);
      expect(loi[0]).toContain('coreTooltip');
    });

    it('nút chỉ-icon thiếu aria-label: vẫn cảnh báo aria-label', async () => {
      const { bi } = await dung();
      expect(bi('thieu-nhan').some((m) => m.includes('aria-label'))).toBe(true);
    });

    it('nút có chữ không cần tooltip', async () => {
      const { bi } = await dung();
      expect(bi('co-chu')).toEqual([]);
    });
  });
});
