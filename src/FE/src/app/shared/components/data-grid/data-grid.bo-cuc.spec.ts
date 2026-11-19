import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu, taoDong } from './data-grid-host.testing';
import { DataGridHarness } from './data-grid.harness';

/**
 * DataGrid.md mục *Ổn định bố cục, hiệu năng*; ADR-0145 quyết định 15, ADR-0146 quyết định 2, 6: toạ độ và kích thước
 * của khung lưới, hàng tiêu đề, hàng đầu trước và sau mỗi tương tác chênh 0px; DOM của phần tử chủ ≤ 3.000 ở cỡ 100.
 * Ca ở đây chạy trong Chromium của bộ unit test (khung nhìn của builder) — ca lưới giao diện của ADR-0146 quyết định
 * 12 thuộc `test-engineer`.
 */
describe('CoreDataGrid — ổn định bố cục, ngân sách DOM', () => {
  let fixture: ComponentFixture<ChuLuoi>;
  let host: ChuLuoi;
  let luoi: DataGridHarness;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    host = fixture.componentInstance;
    host.rong.set('1000px');
    host.cao.set('600px');
    await fixture.whenStable();
    luoi = await TestbedHarnessEnvironment.loader(fixture).getHarness(DataGridHarness);
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const luoiEl = (): HTMLElement => goc().querySelector('core-data-grid')!;
  const hop = (s: string): string => {
    const el = goc().querySelector(s);
    if (!el) return '';
    const r = el.getBoundingClientRect();
    return `${r.x},${r.y},${r.width},${r.height}`;
  };
  const chup = (): Record<string, string> => ({
    khung: hop('core-data-grid'),
    thanhCongCu: hop('core-toolbar'),
    tieuDe: hop('thead tr'),
    hangDau: hop('tbody tr[data-row]'),
    phanTrang: hop('core-pagination'),
  });
  const xong = async (): Promise<void> => {
    await fixture.whenStable();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  };

  it('chọn một dòng, cả trang, tất cả N kết quả, tải lại, xong tải, bỏ chọn: chênh 0px, layout-shift 0', async () => {
    // Chờ phông và lần vẽ đầu xong: dịch chuyển do phông nạp muộn không phải của lưới.
    await document.fonts.ready;
    await xong();
    let diem = 0;
    const theoDoi = new PerformanceObserver((ds) => {
      for (const e of ds.getEntries()) diem += (e as unknown as { value: number }).value;
    });
    theoDoi.observe({ type: 'layout-shift' });
    const truoc = chup();

    await luoi.selectRow(0);
    await xong();
    expect(chup()).toEqual(truoc);
    await luoi.selectPage();
    await xong();
    expect(chup()).toEqual(truoc);
    await luoi.selectAllResults();
    await xong();
    expect(chup()).toEqual(truoc);
    host.trangThai.set('loading');
    await xong();
    expect(chup()).toEqual(truoc);
    host.dong.set(taoDong(21, 20));
    host.trangThai.set('ready');
    await xong();
    expect(chup()).toEqual(truoc);
    await (await luoi.toolbar()).clearSelection();
    await xong();
    expect(chup()).toEqual(truoc);

    theoDoi.takeRecords().forEach((e) => (diem += (e as unknown as { value: number }).value));
    theoDoi.disconnect();
    expect(diem).toBe(0);
  });

  it('tải, rỗng, lỗi: khung, thanh công cụ, tiêu đề, phân trang không dời', async () => {
    const khongHang = (): Record<string, string> =>
      Object.fromEntries(Object.entries(chup()).filter(([k]) => k !== 'hangDau'));
    const truoc = khongHang();
    for (const s of ['loading-first', 'empty', 'empty-filtered', 'error', 'ready'] as const) {
      host.trangThai.set(s);
      await xong();
      expect(khongHang()).toEqual(truoc);
    }
  });

  it('hàng và tiêu đề cao đúng token; vùng cuộn giữ chỗ thanh cuộn', () => {
    const hang = goc().querySelector('tbody tr[data-row]')!.getBoundingClientRect().height;
    const tieuDe = goc().querySelector('thead tr')!.getBoundingClientRect().height;
    const thu = document.createElement('div');
    thu.style.height = 'var(--core-size-row-md)';
    document.body.appendChild(thu);
    const mong = thu.getBoundingClientRect().height;
    thu.remove();
    expect(hang).toBe(mong);
    expect(tieuDe).toBe(mong);
    expect(getComputedStyle(goc().querySelector('.vung-cuon')!).scrollbarGutter).toBe('stable');
  });

  it('ngân sách DOM (ADR-0146 quyết định 2): cỡ 20 và 100, mọi cột mặc định hiện', async () => {
    const dem = (): number => luoiEl().getElementsByTagName('*').length;
    const so20 = dem();
    host.coTrang.set(100);
    host.dong.set(taoDong(1, 100));
    await xong();
    const so100 = dem();
    console.log(`[DataGrid DOM] cỡ 20: ${so20} phần tử · cỡ 100: ${so100} phần tử (ngưỡng 3000)`);
    expect(so100).toBeLessThanOrEqual(3000);
  });
});
