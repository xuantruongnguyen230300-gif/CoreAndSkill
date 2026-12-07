import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { choChuyenDongXong, laDangRa } from '../../chuyen-dong.testing';
import { guiPhim } from '../../phim.testing';
import {
  CoreConfirmConfig,
  CoreConfirmResult,
  CoreDialog,
  CoreDialogLayout,
  CoreNotifyConfig,
} from './dialog';

@Component({
  imports: [CoreDialogLayout],
  template: `
    <core-dialog-layout title="Nhập lý do từ chối" description="Người gửi sẽ thấy lý do này.">
      <textarea aria-label="Lý do"></textarea>
      <button coreDialogFooter type="button" (click)="ref.close('ok')">Từ chối đơn</button>
    </core-dialog-layout>
  `,
})
class Content {
  readonly ref = inject(DialogRef);
}

const tick = () => new Promise((r) => setTimeout(r));

describe('CoreDialog', () => {
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  async function open(disableClose = false) {
    const ref = TestBed.inject(CoreDialog).open<string>(Content, { size: 'sm', disableClose });
    await tick();
    await choChuyenDongXong();
    const pane = document.querySelector<HTMLElement>('.core-dialog-pane')!;
    return { ref, pane, dialog: pane.querySelector<HTMLElement>('[role="dialog"]')! };
  }

  async function confirm(config: Partial<CoreConfirmConfig> = {}) {
    let result: CoreConfirmResult | undefined;
    TestBed.inject(CoreDialog)
      .confirm({
        title: 'Rời trang khi chưa lưu?',
        message: 'Các thay đổi sẽ mất.',
        confirmLabel: 'Lưu nháp',
        ...config,
      })
      .subscribe((r) => (result = r));
    await tick();
    await tick();
    await choChuyenDongXong();
    const dialog = document.querySelector<HTMLElement>('.core-dialog-pane [role="alertdialog"]')!;
    const button = (text: string) =>
      [...dialog.querySelectorAll('button')].find((b) => b.textContent!.trim() === text)!;
    return { dialog, button, result: () => result };
  }

  it('is a modal dialog named by its visible title', async () => {
    const { pane, dialog } = await open();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(dialog.getAttribute('aria-labelledby')!)!;
    expect(title.tagName).toBe('H2');
    expect(title.textContent).toBe('Nhập lý do từ chối');
    expect(pane.classList).toContain('core-dialog-pane--sm');
    expect(pane.querySelector('header, footer')).toBeNull();
  });

  it('the close button closes, unless closing is disabled (e.g. while saving)', async () => {
    const locked = await open(true);
    let closed = false;
    locked.ref.closed.subscribe(() => (closed = true));
    locked.pane.querySelector<HTMLButtonElement>('button[aria-label="Đóng"]')!.click();
    await choChuyenDongXong();
    expect(closed).toBe(false);
    locked.ref.disableClose = false;
    locked.pane.querySelector<HTMLButtonElement>('button[aria-label="Đóng"]')!.click();
    await choChuyenDongXong();
    expect(closed).toBe(true);
  });

  it('đóng có chiều ra: pane mang inert và dấu đang ra, closed chưa phát; hết hoạt cảnh pane gỡ và closed phát một lần', async () => {
    const { ref, pane } = await open();
    const phat: unknown[] = [];
    ref.closed.subscribe((k) => phat.push(k));
    pane.querySelector<HTMLButtonElement>('button[aria-label="Đóng"]')!.click();
    await tick();
    expect(pane.isConnected).toBe(true);
    expect(laDangRa(pane)).toBe(true);
    expect(phat).toEqual([]);
    await choChuyenDongXong();
    expect(pane.isConnected).toBe(false);
    expect(phat).toHaveLength(1);
  });

  it('nền che hộp đọc nhịp của vai nền che: nền che đè transition 400 ms của CDK; chiều ra chạy keyframe đúng thời lượng --core-motion-duration-backdrop-exit', async () => {
    const { ref } = await open();
    const nen = ref.overlayRef.backdropElement!;
    expect(getComputedStyle(nen).transitionDuration).toBe('0s');
    ref.close('xong');
    await tick();
    const ra = nen.getAnimations().find((a) => (a as CSSAnimation).animationName.endsWith('-ra'));
    expect(ra, 'nền che chạy keyframe ra').toBeDefined();
    const ms =
      parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-backdrop-exit')) * 1000;
    expect(ra!.effect!.getComputedTiming().duration).toBe(ms);
    await choChuyenDongXong();
  });

  it('confirm: an alert dialog described by its message, without a close button', async () => {
    const { dialog } = await confirm();
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Rời trang khi chưa lưu?',
    );
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Các thay đổi sẽ mất.',
    );
    expect(dialog.querySelector('button[aria-label="Đóng"]')).toBeNull();
  });

  it('confirm: focus starts on the safe choice; cancel comes first and confirm last, solid danger when the tone is danger', async () => {
    const normal = await confirm();
    expect(document.activeElement).toBe(normal.button('Huỷ'));
    expect(normal.button('Lưu nháp').getAttribute('data-variant')).toBe('primary');
    normal.button('Huỷ').click();
    await choChuyenDongXong();
    const danger = await confirm({
      title: 'Xoá vĩnh viễn 3 hồ sơ?',
      confirmLabel: 'Xoá 3 hồ sơ',
      tone: 'danger',
    });
    expect(document.activeElement).toBe(danger.button('Huỷ'));
    expect(danger.button('Xoá 3 hồ sơ').getAttribute('data-variant')).toBe('danger');
    const chan = [...danger.dialog.querySelectorAll('.core-dialog__footer button')].map((b) =>
      b.textContent!.trim(),
    );
    expect(chan).toEqual(['Huỷ', 'Xoá 3 hồ sơ']);
  });

  it('confirm: answers confirm, alternate, or cancel (Escape)', async () => {
    const a = await confirm({ alternateLabel: 'Bỏ thay đổi', cancelLabel: 'Ở lại' });
    a.button('Lưu nháp').click();
    await choChuyenDongXong();
    expect(a.result()).toBe('confirm');

    const b = await confirm({ alternateLabel: 'Bỏ thay đổi', cancelLabel: 'Ở lại' });
    b.button('Bỏ thay đổi').click();
    await choChuyenDongXong();
    expect(b.result()).toBe('alternate');

    const c = await confirm({ cancelLabel: 'Ở lại' });
    c.button('Ở lại').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await choChuyenDongXong();
    expect(c.result()).toBe('cancel');
  });

  describe('notify (message box)', () => {
    async function notify(config: Partial<CoreNotifyConfig> = {}) {
      let closed = 0;
      TestBed.inject(CoreDialog)
        .notify({
          title: 'Không lưu được hồ sơ',
          message: 'Mất kết nối tới máy chủ. Kiểm tra mạng rồi bấm Lưu lại.',
          ...config,
        })
        .subscribe(() => closed++);
      await tick();
      await tick();
      await choChuyenDongXong();
      const dialog = document.querySelector<HTMLElement>('.core-dialog-pane [role="alertdialog"]')!;
      const button = (text: string) =>
        [...dialog.querySelectorAll('button')].find((b) => b.textContent!.trim() === text)!;
      return { dialog, button, closed: () => closed };
    }

    it('is an alert dialog named by its title, described by its message, with one secondary "Đóng" that has focus', async () => {
      const { dialog, button } = await notify();
      expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe(
        'Không lưu được hồ sơ',
      );
      expect(
        document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent,
      ).toContain('Mất kết nối');
      const buttons = dialog.querySelectorAll('button');
      expect(buttons.length).toBe(1);
      expect(button('Đóng').getAttribute('data-variant')).toBe('secondary');
      expect(document.activeElement).toBe(button('Đóng'));
      expect(dialog.querySelector('button[aria-label="Đóng"]')).toBeNull();
    });

    it('shows a decorative icon for the tone (default info)', async () => {
      const info = await notify();
      expect(info.dialog.querySelector('.core-dialog__icon')!.getAttribute('data-tone')).toBe(
        'info',
      );
      info.button('Đóng').click();
      await choChuyenDongXong();
      const danger = await notify({ tone: 'danger', closeLabel: 'Đã hiểu' });
      expect(danger.dialog.querySelector('.core-dialog__icon')!.getAttribute('data-tone')).toBe(
        'danger',
      );
      expect(danger.button('Đã hiểu')).toBeTruthy();
    });

    it('"Xem chi tiết" is a disclosure: collapsed, then expanded on Enter/click', async () => {
      const { dialog, button } = await notify({ details: 'Mã lỗi: HR-503 · 06/11/2026 09:42' });
      const toggle = button('Xem chi tiết');
      const region = document.getElementById(toggle.getAttribute('aria-controls')!)!;
      // `hidden` và `inert` nằm ở phần tử lưới bọc vùng (vùng mở rộng §7), không ở chính vùng.
      const vung = region.closest<HTMLElement>('.core-dialog__details-grid')!;
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(vung.hidden).toBe(true);
      toggle.click();
      await tick();
      await choChuyenDongXong();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(vung.hidden).toBe(false);
      expect(vung.hasAttribute('data-open')).toBe(true);
      expect(vung.hasAttribute('inert')).toBe(false);
      expect(region.textContent).toContain('HR-503');
      expect(dialog.contains(region)).toBe(true);
    });

    it('"Xem chi tiết" thu lại: dấu mở gỡ và vùng mang inert NGAY; hidden chỉ đặt sau transitionend của grid-template-rows', async () => {
      const { button } = await notify({ details: 'Mã lỗi: HR-503' });
      const toggle = button('Xem chi tiết');
      const vung = document
        .getElementById(toggle.getAttribute('aria-controls')!)!
        .closest<HTMLElement>('.core-dialog__details-grid')!;
      toggle.click();
      await tick();
      await choChuyenDongXong();
      // Vai `expand` hôm nay có thể là 0 ms (người dùng tắt): ép một chuyển tiếp dài để ca đo đường sự kiện.
      vung.style.transition = 'grid-template-rows 5s';
      toggle.click();
      await tick();
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(vung.hasAttribute('data-open')).toBe(false);
      expect(vung.hasAttribute('inert')).toBe(true);
      expect(vung.hidden, 'chưa hết chuyển tiếp thì vùng chưa hidden').toBe(false);
      // Sự kiện của thuộc tính khác (opacity của nội dung) không kết thúc việc thu.
      vung.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'opacity' }));
      TestBed.tick();
      expect(vung.hidden).toBe(false);
      vung.dispatchEvent(
        new TransitionEvent('transitionend', { propertyName: 'grid-template-rows' }),
      );
      TestBed.tick();
      expect(vung.hidden).toBe(true);
    });

    it('"Xem chi tiết" thu lại khi thời lượng hiệu lực là 0: hidden NGAY, không đợi hẹn dự phòng', async () => {
      const { button } = await notify({ details: 'Mã lỗi: HR-503' });
      const toggle = button('Xem chi tiết');
      const vung = document
        .getElementById(toggle.getAttribute('aria-controls')!)!
        .closest<HTMLElement>('.core-dialog__details-grid')!;
      toggle.click();
      await tick();
      await choChuyenDongXong();
      vung.style.transition = 'none';
      toggle.click();
      await tick();
      expect(vung.hidden).toBe(true);
    });

    it('no details: no disclosure', async () => {
      const { dialog } = await notify();
      expect(dialog.querySelector('[aria-expanded]')).toBeNull();
    });

    it('closes with the button and with Escape, emitting once', async () => {
      const a = await notify();
      a.button('Đóng').click();
      await choChuyenDongXong();
      expect(a.closed()).toBe(1);
      const b = await notify();
      b.button('Đóng').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await choChuyenDongXong();
      expect(b.closed()).toBe(1);
    });
  });
});

describe('CoreDialog — vòng icon và lớp nổi', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-core-color');
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
  });

  async function moThongBao(tone: 'danger' | 'info') {
    TestBed.inject(CoreDialog)
      .notify({ title: 'Không lưu được hồ sơ', message: 'Mất kết nối.', tone })
      .subscribe();
    await tick();
    await tick();
    // Đo hình khi hộp đã vào xong: giữa chừng hộp đang phóng từ `scale` nhỏ nên mọi bề rộng đo được sai.
    await choChuyenDongXong();
    return document.querySelector<HTMLElement>(
      '.core-dialog-pane [role="alertdialog"] .core-dialog',
    )!;
  }

  it('vòng là span bọc ngoài core-icon, đứng trước đầu hộp: đĩa --core-dialog-icon-size, nét icon --core-size-icon-lg, không phụ thuộc thứ tự nạp CSS', async () => {
    const khung = await moThongBao('danger');
    const vong = khung.querySelector<HTMLElement>('.core-dialog__icon')!;
    expect(vong.tagName).toBe('SPAN');
    expect(vong.getAttribute('data-tone')).toBe('danger');
    const icon = vong.querySelector<HTMLElement>('core-icon')!;
    expect(icon.getAttribute('data-icon')).toBe('error');
    // Đĩa 2.75rem (token `--core-dialog-icon-size` mặc định), icon bên trong cỡ lg.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(vong.getBoundingClientRect().width).toBeCloseTo(2.75 * rem, 0);
    expect(vong.getBoundingClientRect().height).toBeCloseTo(2.75 * rem, 0);
    const lg = parseFloat(giaTriToken('width', '--core-size-icon-lg'));
    expect(icon.getBoundingClientRect().width).toBeCloseTo(lg, 0);
    expect(icon.querySelector('svg')!.getBoundingClientRect().width).toBeCloseTo(lg, 0);
    expect(icon.getBoundingClientRect().width).toBeLessThan(vong.getBoundingClientRect().width);
  });

  it('bố cục hai cột: vòng icon ở TRÁI, tiêu đề, thân và chân (dồn phải) ở cột phải', async () => {
    const khung = await moThongBao('danger');
    const vong = khung.querySelector<HTMLElement>('.core-dialog__icon')!.getBoundingClientRect();
    const tieuDe = khung.querySelector<HTMLElement>('.core-dialog__title')!.getBoundingClientRect();
    const chan = khung.querySelector<HTMLElement>('.core-dialog__footer')!.getBoundingClientRect();
    const nut = khung
      .querySelector<HTMLElement>('.core-dialog__footer button')!
      .getBoundingClientRect();
    expect(getComputedStyle(khung).display).toBe('grid');
    expect(vong.right).toBeLessThanOrEqual(tieuDe.left);
    expect(chan.left).toBeGreaterThanOrEqual(vong.right);
    expect(chan.top).toBeGreaterThan(tieuDe.bottom);
    // Chân dồn phải: nút cuối chạm mép phải của chân.
    expect(nut.right).toBeCloseTo(chan.right, 0);
    // Vòng icon nằm ngang hàng với tiêu đề (hàng đầu), không đứng trên nó.
    expect(vong.top).toBeLessThan(tieuDe.bottom);
  });

  it('hộp không có tone vẫn là cột một: không vòng, không lưới', async () => {
    TestBed.inject(CoreDialog).open(Content, { size: 'sm' });
    await tick();
    await tick();
    await choChuyenDongXong();
    const khung = document.querySelector<HTMLElement>('.core-dialog-pane .core-dialog')!;
    expect(khung.getAttribute('data-tone')).toBeNull();
    expect(khung.querySelector('.core-dialog__icon')).toBeNull();
    expect(getComputedStyle(khung).display).toBe('flex');
  });

  it('khung hộp nằm trong vùng chứa lớp nổi của CDK; theme tối: vùng chi tiết sáng hơn nền hộp', async () => {
    document.documentElement.setAttribute('data-core-color', 'dark');
    const khung = await moThongBao('info');
    expect(khung.closest('.cdk-overlay-container')).not.toBeNull();
    expect(getComputedStyle(khung).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-raised'),
    );

    let ketQua: unknown;
    TestBed.inject(CoreDialog)
      .confirm({ title: 'Rời trang?', message: 'Các thay đổi sẽ mất.', confirmLabel: 'Lưu nháp' })
      .subscribe((r) => (ketQua = r));
    await tick();
    await tick();
    expect(ketQua).toBeUndefined();
    const hopXn = [...document.querySelectorAll<HTMLElement>('.core-dialog')].at(-1)!;
    const chiTiet = document.createElement('div');
    chiTiet.className = 'core-dialog__details';
    hopXn.appendChild(chiTiet);
    expect(getComputedStyle(chiTiet).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised'),
    );
    expect(getComputedStyle(chiTiet).backgroundColor).not.toBe(
      getComputedStyle(hopXn).backgroundColor,
    );
  });
});

describe('CoreDialog.open — focus lúc mở và Escape', () => {
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('focus lúc mở không vào nút Đóng ở đầu hộp (lời chú của nút đó nuốt Escape đầu tiên): Escape đầu đóng hộp', async () => {
    const ref = TestBed.inject(CoreDialog).open<string>(Content, { size: 'sm' });
    let dong = false;
    ref.closed.subscribe(() => (dong = true));
    await tick();
    await tick();
    const hop = document.querySelector<HTMLElement>('.core-dialog-pane [role="dialog"]')!;
    expect(document.activeElement).not.toBeNull();
    expect(document.activeElement!.getAttribute('aria-label')).not.toBe('Đóng');
    expect(hop.contains(document.activeElement)).toBe(true);
    // Phím tự phát phải mang `keyCode` — CDK đọc `keyCode` của Escape, không đọc `key` (`guiPhim` đặt cả hai).
    guiPhim('Escape');
    await choChuyenDongXong();
    expect(dong).toBe(true);
  });
});
