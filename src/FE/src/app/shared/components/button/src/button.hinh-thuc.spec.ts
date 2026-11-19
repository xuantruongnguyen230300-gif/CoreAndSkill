// Ca hình thức của Button theo Design/Components/Button.md (ADR-0143): hai cỡ, vô hiệu = cả nút mờ, loading giữ bề rộng,
// nút bật/tắt có viền khi bật (ngoại lệ trợ năng) mà không đổi cỡ. Đo trên Chromium thật, stylesheet toàn cục đã nạp.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

import { giaTriToken } from '../../do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { CoreButton } from './button';

@Component({
  imports: [CoreButton],
  template: `
    <button coreButton id="md">Lưu</button>
    <button coreButton id="sm" size="sm">Lưu</button>
    <button coreButton id="khoa" disabled>Lưu</button>
    <button coreButton id="cho" [loading]="dangGui()">Lưu hồ sơ</button>
    <button coreButton id="bat" [(pressed)]="pressed">Chỉ xem của tôi</button>
  `,
})
class Host {
  readonly dangGui = signal(false);
  readonly pressed = signal<boolean | undefined>(false);
}

describe('CoreButton — hình thức', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const nut = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
    return { fixture, host: fixture.componentInstance, nut };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('hai cỡ: md cao --core-size-control-md, sm cao --core-size-control-sm', () => {
    const { nut } = dung();
    expect(getComputedStyle(nut('md')).height).toBe(
      giaTriToken('height', '--core-size-control-md'),
    );
    expect(getComputedStyle(nut('sm')).height).toBe(
      giaTriToken('height', '--core-size-control-sm'),
    );
  });

  it('vô hiệu: cả nút mờ --core-opacity-disabled, con trỏ not-allowed, vẫn nhận focus (aria-disabled, không thuộc tính disabled)', () => {
    const { nut } = dung();
    const k = nut('khoa');
    expect(getComputedStyle(k).opacity).toBe(
      String(parseFloat(giaTriToken('opacity', '--core-opacity-disabled'))),
    );
    expect(getComputedStyle(k).cursor).toBe('not-allowed');
    expect(k.getAttribute('aria-disabled')).toBe('true');
    expect(k.hasAttribute('disabled')).toBe(false);
    k.focus();
    expect(document.activeElement).toBe(k);
  });

  it('loading: bề rộng và chiều cao nút không đổi, nhãn còn trong cây truy cập, cả nút mờ --core-opacity-loading', async () => {
    const { fixture, host, nut } = dung();
    const truoc = nut('cho').getBoundingClientRect();
    host.dangGui.set(true);
    fixture.detectChanges();
    const sau = nut('cho').getBoundingClientRect();
    expect(sau.width).toBeCloseTo(truoc.width, 1);
    expect(sau.height).toBeCloseTo(truoc.height, 1);
    expect(nut('cho').textContent).toContain('Lưu hồ sơ');
    // Độ mờ chuyển tiếp (DESIGN.md §7): đọc sau khi hoạt ảnh kết thúc, không đọc giữa chừng.
    await Promise.all(
      nut('cho')
        .getAnimations()
        .map((h) => h.finished),
    );
    expect(getComputedStyle(nut('cho')).opacity).toBe(
      String(parseFloat(giaTriToken('opacity', '--core-opacity-loading'))),
    );
    expect(getComputedStyle(nut('cho')).cursor).toBe('progress');
  });

  it('nút bật/tắt: đang bật có viền nhìn thấy (không chỉ khác màu) mà kích thước không đổi', () => {
    const { fixture, host, nut } = dung();
    const tat = nut('bat').getBoundingClientRect();
    expect(getComputedStyle(nut('bat')).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    host.pressed.set(true);
    fixture.detectChanges();
    const bat = nut('bat').getBoundingClientRect();
    expect(bat.width).toBeCloseTo(tat.width, 1);
    expect(bat.height).toBeCloseTo(tat.height, 1);
    expect(nut('bat').getAttribute('aria-pressed')).toBe('true');
    expect(getComputedStyle(nut('bat')).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
  });
});

@Component({
  imports: [CoreButton],
  template: `
    <button coreButton id="phu">Huỷ</button>
    <button coreButton id="ghost" variant="ghost">Xoá hết</button>
    <button coreButton id="bat-ghost" variant="ghost" [pressed]="true">Chỉ xem</button>
    <button coreButton id="chinh" variant="primary">Lưu</button>
  `,
})
class HostMau {}

describe('CoreButton — rê chuột và lớp nổi', () => {
  function dung() {
    const fixture = TestBed.createComponent(HostMau);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const nut = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;
    return { fixture, nut };
  }
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.body.innerHTML = '';
  });

  it('ghost: nghỉ chữ text-subtle, rê thì nền lên và chữ lên text-default (Button.md bảng Biến thể)', async () => {
    const { nut } = dung();
    const g = nut('ghost');
    expect(getComputedStyle(g).color).toBe(giaTriToken('color', '--core-color-text-subtle'));
    await userEvent.hover(g);
    expect(getComputedStyle(g).color).toBe(giaTriToken('color', '--core-color-text-default'));
    expect(getComputedStyle(g).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle'),
    );
  });

  it('trong lớp nổi, theme tối: secondary dùng bg-subtle-raised, rê dùng bg-subtle-raised-hover (nút "Huỷ" nhìn thấy)', async () => {
    tra = batTheme('dark');
    const { fixture, nut } = dung();
    datVaoLopNoi(fixture.nativeElement);
    const phu = nut('phu');
    expect(giaTriToken('backgroundColor', '--core-color-bg-subtle-raised')).not.toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle'),
    );
    expect(getComputedStyle(phu).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised'),
    );
    await userEvent.hover(phu);
    expect(getComputedStyle(phu).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised-hover'),
    );
  });

  it('trong lớp nổi, theme tối: ghost rê và nút bật dùng bậc raised; primary không đổi', async () => {
    tra = batTheme('dark');
    const { fixture, nut } = dung();
    datVaoLopNoi(fixture.nativeElement);
    await userEvent.hover(nut('ghost'));
    expect(getComputedStyle(nut('ghost')).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised'),
    );
    expect(getComputedStyle(nut('bat-ghost')).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised-hover'),
    );
    expect(getComputedStyle(nut('chinh')).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-primary'),
    );
  });
});
