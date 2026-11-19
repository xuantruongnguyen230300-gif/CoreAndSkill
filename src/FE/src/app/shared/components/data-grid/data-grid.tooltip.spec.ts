import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu, taoDong } from './data-grid-host.testing';

/**
 * DataGrid.md mục *Kích thước*: chữ bị cắt hiện đủ ở MỘT Tooltip ủy quyền cho cả thân bảng (`coreTooltipDelegate`),
 * không gắn Tooltip từng ô; không `aria-describedby` (chữ đã trong DOM); DOM của lưới không tăng (ADR-0146).
 */
describe('CoreDataGrid — Tooltip ủy quyền cho ô bị cắt', () => {
  let fixture: ComponentFixture<ChuLuoi>;
  let host: ChuLuoi;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    host = fixture.componentInstance;
    host.rong.set('1000px');
    host.cao.set('600px');
    await fixture.whenStable();
  });

  afterEach(() => document.querySelectorAll<HTMLElement>('td.o, th.o').forEach((o) => o.blur()));

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const o = (k: string): HTMLElement =>
    goc().querySelector<HTMLElement>(`tbody tr[data-row] [data-col="${k}"]`)!;
  const panel = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="tooltip"]');
  const focusVao = (el: HTMLElement): void => {
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  };

  it('thân bảng mang đúng một Tooltip ủy quyền; ô không mang Tooltip riêng', () => {
    const than = goc().querySelector('tbody.than')!;
    expect(than.hasAttribute('coretooltip')).toBe(true);
    expect(than.getAttribute('coretooltipdelegate')).toBe('td.o, th.o');
    expect(goc().querySelectorAll('tbody [coretooltip]').length).toBe(0);
  });

  it('ô bị cắt: focus hiện ngay toàn văn; không aria-describedby trên ô', async () => {
    const cat = o('fullName');
    expect(cat.scrollWidth).toBeGreaterThan(cat.clientWidth);
    focusVao(cat);
    await fixture.whenStable();
    expect(panel()?.textContent?.trim()).toBe(host.dong()[0].fullName);
    expect(cat.hasAttribute('aria-describedby')).toBe(false);
  });

  it('ô không bị cắt: không có lời chú', async () => {
    const du = o('vaiTro');
    expect(du.scrollWidth).toBeLessThanOrEqual(du.clientWidth);
    focusVao(du);
    await fixture.whenStable();
    expect(panel()).toBeNull();
  });

  it('rê chuột: chờ nhịp token rồi hiện, một panel dùng chung cho mọi ô', async () => {
    const cat = o('fullName');
    cat.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    expect(panel()).toBeNull();
    await new Promise((r) => setTimeout(r, 600));
    await fixture.whenStable();
    expect(document.querySelectorAll('[role="tooltip"]').length).toBe(1);
    expect(panel()?.textContent?.trim()).toBe(host.dong()[0].fullName);
  });

  it('DOM của lưới ở cỡ trang 100 không tăng: 2749 phần tử như lần đo 2026-11-16 trước khi nối', async () => {
    host.coTrang.set(100);
    host.dong.set(taoDong(1, 100));
    await fixture.whenStable();
    const so = goc().querySelector('core-data-grid')!.getElementsByTagName('*').length;
    expect(so).toBeLessThanOrEqual(2749);
  });
});
