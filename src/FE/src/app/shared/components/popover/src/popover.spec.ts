import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CoreButton } from '../../button/public-api';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { choChuyenDongXong, laDangRa } from '../../chuyen-dong.testing';
import { CorePopover, CorePopoverTrigger } from './popover';

/** jsdom has no layout, so the CDK thinks every element is invisible (and not focusable). */
@Injectable()
class LayoutlessChecker extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

@Component({
  imports: [CoreButton, CorePopover, CorePopoverTrigger],
  template: `
    <button coreButton id="card-trigger" [corePopoverTriggerFor]="card" [disabled]="disabled()">
      Nguyễn Thị Ngọc Diệp
    </button>
    <core-popover
      #card
      title="Nguyễn Thị Ngọc Diệp"
      (opened)="opened = opened + 1"
      (closed)="closed = closed + 1"
    >
      <a id="profile" href="#ho-so">Xem hồ sơ</a>
      <button corePopoverFooter type="button" id="last" (click)="card.close()">Gửi email</button>
    </core-popover>

    <button coreButton id="note-trigger" [corePopoverTriggerFor]="note">Ghi chú</button>
    <core-popover #note label="Ghi chú của quản lý"
      ><p>Đã duyệt nghỉ phép năm 2026.</p></core-popover
    >

    <button type="button" id="elsewhere">Nút khác</button>
    <p id="text">Đoạn văn</p>
  `,
})
class Host {
  readonly disabled = signal(false);
  opened = 0;
  closed = 0;
}

const panel = () => document.querySelector<HTMLElement>('.core-popover');
/** Panel đang mở (không tính panel đang ở chiều ra, mang `data-ra`). */
const panelMo = () => document.querySelector<HTMLElement>('.core-popover:not([data-ra])');
const key = (target: Element, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
  );

describe('CorePopover', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      animationsEnabled: true, // TestBed tắt `animate.leave` sẵn: bật để hàm chiều ra của Core chạy thật (ADR-0173 qđ 10)
      providers: [{ provide: InteractivityChecker, useClass: LayoutlessChecker }],
    }),
  );
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const q = (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`#${id}`)!;
    const render = () => fixture.detectChanges();
    return { fixture, host: fixture.componentInstance, q, render, trigger: q('card-trigger') };
  }

  it('trigger: aria-haspopup="dialog", aria-expanded, aria-controls only while open', () => {
    const { trigger, render } = setup();
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
    trigger.click();
    render();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(panel()!.id);
  });

  it('Enter/Space/click opens a non-modal dialog named by its title and focuses the first focusable element', () => {
    const { trigger, host, render } = setup();
    trigger.click();
    render();
    const p = panel()!;
    expect(p.getAttribute('role')).toBe('dialog');
    expect(p.hasAttribute('aria-modal')).toBe(false);
    expect(document.getElementById(p.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Nguyễn Thị Ngọc Diệp',
    );
    expect(document.activeElement!.id).toBe('profile');
    expect(host.opened).toBe(1);
    // Footer content is projected into the footer slot.
    expect(p.querySelector('.core-popover__footer #last')).toBeTruthy();
  });

  it('without a title it is named by label, and focuses the panel when nothing inside is focusable', () => {
    const { q, render } = setup();
    q('note-trigger').click();
    render();
    const p = panel()!;
    expect(p.getAttribute('aria-label')).toBe('Ghi chú của quản lý');
    expect(p.querySelector('h2')).toBeNull();
    expect(document.activeElement).toBe(p);
  });

  it('Tab cycles inside the popover (focus trap anchors wrap around)', () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    const anchors = document.querySelectorAll<HTMLElement>(
      '.core-popover-pane .cdk-focus-trap-anchor',
    );
    expect(anchors.length).toBe(2);
    // Tab past the last element lands on the end anchor, which sends focus to the first element.
    anchors[1].focus();
    expect(document.activeElement!.id).toBe('profile');
    // Shift+Tab before the first element lands on the start anchor, which sends focus to the last element.
    anchors[0].focus();
    expect(document.activeElement!.id).toBe('last');
  });

  it('panel không viền, không đường kẻ, bo theo --core-radius-overlay, không backdrop-filter', () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    const cs = getComputedStyle(panel()!);
    expect(cs.borderTopWidth).toBe('0px');
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-overlay'),
    );
    expect(cs.backdropFilter).toBe('none');
    expect(cs.boxShadow).toContain(giaTriToken('boxShadow', '--core-elevation-pop'));
  });

  it('không có chế độ toàn màn hình: màn hẹp vẫn mở cạnh nút, không modal, không nút đóng ở tiêu đề', () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    expect(panel()!.hasAttribute('aria-modal')).toBe(false);
    expect(document.querySelector('.core-popover-pane--full')).toBeNull();
    expect(panel()!.querySelector('.core-popover__close')).toBeNull();
  });

  it('panel nổi: mở rồi đóng không đổi kích thước hay vị trí của nút neo (DESIGN.md §9.1)', () => {
    const { trigger, render } = setup();
    const truoc = trigger.getBoundingClientRect();
    trigger.click();
    render();
    const khiMo = trigger.getBoundingClientRect();
    trigger.click();
    render();
    const sau = trigger.getBoundingClientRect();
    for (const r of [khiMo, sau]) {
      expect([r.x, r.y, r.width, r.height]).toEqual([truoc.x, truoc.y, truoc.width, truoc.height]);
    }
  });

  it('nút khoá bằng aria-disabled="true" không mở khi bấm', () => {
    const { trigger, render } = setup();
    trigger.setAttribute('aria-disabled', 'true');
    trigger.click();
    render();
    expect(panel()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape closes and returns focus to the trigger', async () => {
    const { trigger, host, render } = setup();
    trigger.click();
    render();
    key(document.activeElement!, 'Escape');
    render();
    // Trạng thái và focus đổi NGAY lúc lệnh đóng, không đợi chiều ra.
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(host.closed).toBe(1);
    await choChuyenDongXong();
    expect(panel()).toBeNull();
  });

  it('đóng có chiều ra: panel còn trong DOM mang inert và data-ra tới hết hoạt cảnh, rồi mới gỡ (bắt người sửa quay về dispose() trần)', async () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    const p = panel()!;
    key(document.activeElement!, 'Escape');
    render();
    expect(p.isConnected, 'panel còn tới hết chiều ra').toBe(true);
    expect(laDangRa(p)).toBe(true);
    await choChuyenDongXong();
    expect(p.isConnected).toBe(false);
  });

  it('panel đang ra không nhận focus: Tab không rơi vào phần tử trong nó', async () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    const lienKet = document.querySelector<HTMLElement>('#profile')!;
    key(document.activeElement!, 'Escape');
    render();
    lienKet.focus();
    expect(document.activeElement, 'inert chặn focus').not.toBe(lienKet);
    await choChuyenDongXong();
  });

  it('mở lại lúc panel cũ còn đang ra: panel cũ gỡ ngay, chỉ còn một panel, không inert', async () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    key(document.activeElement!, 'Escape');
    render();
    expect(document.querySelectorAll('.core-popover')).toHaveLength(1);
    trigger.click();
    render();
    const cacPanel = document.querySelectorAll<HTMLElement>('.core-popover');
    expect(cacPanel).toHaveLength(1);
    expect(laDangRa(cacPanel[0])).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await choChuyenDongXong();
    expect(document.querySelectorAll('.core-popover')).toHaveLength(1);
  });

  it('clicking the trigger again closes it, focus stays on the trigger', async () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    trigger.click();
    render();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    await choChuyenDongXong();
    expect(panel()).toBeNull();
  });

  it('a click outside closes it; focus goes back to the trigger unless another control took it', async () => {
    const { trigger, q, render } = setup();
    trigger.click();
    render();
    // Click on plain text: focus was still inside the popover → back to the trigger.
    q('text').dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    q('text').click();
    render();
    expect(panelMo()).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await choChuyenDongXong();
    expect(panel()).toBeNull();

    trigger.click();
    render();
    // Click on another button: the browser moved focus there; leave it.
    q('elsewhere').focus();
    q('elsewhere').dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    q('elsewhere').click();
    render();
    expect(panelMo()).toBeNull();
    expect(document.activeElement!.id).toBe('elsewhere');
    await choChuyenDongXong();
    expect(panel()).toBeNull();
  });

  it('close() from inside closes and returns focus to the trigger', async () => {
    const { trigger, render } = setup();
    trigger.click();
    render();
    (document.querySelector('#last') as HTMLElement).click();
    render();
    expect(panelMo()).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await choChuyenDongXong();
    expect(panel()).toBeNull();
  });

  it('a disabled trigger does not open', () => {
    const { trigger, host, render } = setup();
    host.disabled.set(true);
    render();
    trigger.click();
    render();
    expect(panel()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('opening another popover closes the first one (a click outside it)', async () => {
    const { trigger, q, render } = setup();
    trigger.click();
    render();
    q('note-trigger').click();
    render();
    // Panel của popover đầu còn ở chiều ra (inert) nên chưa gỡ; chỉ MỘT panel đang mở.
    expect(document.querySelectorAll('.core-popover:not([data-ra])').length).toBe(1);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(panelMo()!.getAttribute('aria-label')).toBe('Ghi chú của quản lý');
    await choChuyenDongXong();
    expect(document.querySelectorAll('.core-popover').length).toBe(1);
    key(document.activeElement!, 'Escape');
    render();
    expect(document.activeElement!.id).toBe('note-trigger');
    await choChuyenDongXong();
    expect(panel()).toBeNull();
  });
});

describe('CorePopover — panel không có phần tử focus được', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      animationsEnabled: true,
      providers: [{ provide: InteractivityChecker, useClass: LayoutlessChecker }],
    }),
  );
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('Tab và Shift+Tab giữ focus trên panel, panel vẫn mở (không nhảy ra đầu trang)', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLElement>('#note-trigger')!.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(panel());

    for (const shiftKey of [false, true]) {
      const sk = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
      });
      document.activeElement!.dispatchEvent(sk);
      expect(sk.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(panel());
    }
    expect(panel()).not.toBeNull();
  });

  it('panel có phần tử focus được: Tab không bị chặn (bẫy focus của CDK lo)', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#card-trigger')!.click();
    fixture.detectChanges();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
  });

  it('vòng focus của panel vẽ bằng outline, bóng chỉ còn hai lớp (LW11)', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#note-trigger')!.click();
    fixture.detectChanges();
    const cs = getComputedStyle(panel()!);
    expect(panel()!.matches(':focus')).toBe(true);
    expect(cs.boxShadow.match(/rgba?\(/g)?.length ?? 0).toBeLessThanOrEqual(2);
    if (panel()!.matches(':focus-visible')) expect(cs.outlineStyle).toBe('solid');
  });

  it('panel là lớp nổi: nằm trong vùng chứa của CDK, nên control bên trong đọc bậc nền -raised', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#note-trigger')!.click();
    fixture.detectChanges();
    expect(panel()!.closest('.cdk-overlay-container')).not.toBeNull();
  });
});
