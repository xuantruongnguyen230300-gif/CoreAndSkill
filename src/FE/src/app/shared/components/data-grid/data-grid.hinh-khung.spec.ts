import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu } from './data-grid-host.testing';

/**
 * DataGrid.md mục *Trạng thái* (hàng `default`) và *Đổi cỡ cột*: khung CHỈ bóng, không viền, như Card (người dùng chốt
 * 2026-11-16); vạch ngăn bên trong khung giữ. Tay cầm đổi cỡ chỉ hiện khi rê chuột lên ô tiêu đề hay focus bàn phím,
 * vùng bấm và thứ tự Tab không đổi. Số đo là kiểu đã tính của Chromium trong bộ unit test.
 */
describe('CoreDataGrid — hình khung và tay cầm', () => {
  let fixture: ComponentFixture<ChuLuoi>;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    await fixture.whenStable();
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const q = (s: string): HTMLElement => goc().querySelector<HTMLElement>(s)!;

  it('khung không viền, có bóng thẻ không quá hai lớp', () => {
    const cs = getComputedStyle(q('core-data-grid'));
    for (const canh of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(cs[`border${canh}Width`], canh).toBe('0px');
    }
    expect(cs.boxShadow).not.toBe('none');
    // Số lớp bóng: tách theo dấu phẩy ở cấp ngoài cùng (bỏ dấu phẩy trong `rgb(...)`).
    const lop = cs.boxShadow.replace(/\([^)]*\)/g, '').split(',').length;
    expect(lop).toBeLessThanOrEqual(2);
  });

  it('vạch ngăn trong khung còn: dưới Toolbar và trên Pagination', () => {
    expect(getComputedStyle(q('core-pagination')).borderTopWidth).not.toBe('0px');
    expect(getComputedStyle(q('core-toolbar'), '::after').backgroundColor).not.toBe(
      'rgba(0, 0, 0, 0)',
    );
  });

  it('tay cầm đổi cỡ: ẩn khi nghỉ (máy có chuột), hiện khi focus bàn phím; vùng bấm còn nguyên', () => {
    expect(matchMedia('(hover: hover)').matches, 'bộ unit test chạy với chuột').toBe(true);
    const tay = q('thead .tay-cam');
    expect(getComputedStyle(tay, '::after').opacity).toBe('0');
    const rong = tay.getBoundingClientRect().width;
    expect(rong).toBeGreaterThanOrEqual(24);
    tay.focus();
    expect(tay.matches(':focus-visible')).toBe(true);
    expect(getComputedStyle(tay, '::after').opacity).toBe('1');
    expect(tay.getBoundingClientRect().width).toBe(rong);
  });
});
