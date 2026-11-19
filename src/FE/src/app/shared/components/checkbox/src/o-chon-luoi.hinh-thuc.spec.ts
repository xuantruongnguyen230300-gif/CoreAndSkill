// Ô chọn hàng của DataGrid (`data-grid/_o-chon.scss`, cùng luật nét với Checkbox — DESIGN.md §6.2): dấu tick ở `::after`
// phải có độ dày > 0, gạch hỗn hợp khác dấu tick. Đo trên Chromium thật với chủ thử dùng chung của lưới.
import { TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu } from '../../data-grid/data-grid-host.testing';

describe('ô chọn hàng của DataGrid — hình thức của dấu', () => {
  async function dung() {
    cauHinhThu();
    const fixture = TestBed.createComponent(ChuLuoi);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const hop = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        'input.hop-chon',
      ),
    ];
    return { hop };
  }
  afterEach(() => (document.body.innerHTML = ''));

  const dayNet = (e: Element, canh: 'right' | 'bottom'): number =>
    parseFloat(getComputedStyle(e, '::after').getPropertyValue(`border-${canh}-width`));

  it('đã chọn: dấu tick có hai cạnh dày > 0', async () => {
    const { hop } = await dung();
    const o = hop[1];
    o.checked = true;
    expect(dayNet(o, 'right')).toBeGreaterThan(0);
    expect(dayNet(o, 'bottom')).toBeGreaterThan(0);
  });

  it('hỗn hợp: gạch ngang dày > 0, không cạnh phải, khác hình dấu tick', async () => {
    const { hop } = await dung();
    const tick = hop[1];
    tick.checked = true;
    const hon = hop[0];
    hon.indeterminate = true;
    expect(dayNet(hon, 'bottom')).toBeGreaterThan(0);
    expect(dayNet(hon, 'right')).toBe(0);
    expect(getComputedStyle(hon, '::after').width).not.toBe(
      getComputedStyle(tick, '::after').width,
    );
  });
});
