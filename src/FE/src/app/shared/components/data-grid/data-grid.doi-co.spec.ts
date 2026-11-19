import { TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu } from './data-grid-host.testing';
import { DataGridHarness } from './data-grid.harness';

/**
 * DataGrid.md mục *Đổi cỡ cột*; ADR-0150 quyết định 2–4: tay cầm chỉ ở ô tiêu đề, bàn phím, `role="separator"`,
 * kẹp trong token, `columnWidths` là `model`; đổi cỡ không đổi khung, không đổi chiều cao hàng.
 */
describe('CoreDataGrid — đổi cỡ cột', () => {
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
  const tayCam = (k: string): HTMLElement =>
    goc().querySelector<HTMLElement>(`thead [data-col="${k}"] [role="separator"]`)!;
  /** Giá trị token tính ra px — ba bậc spec chọn (DataGrid.md *Kích thước*). */
  const px = (rem: number): number =>
    rem * parseFloat(getComputedStyle(document.documentElement).fontSize);
  const MIN = (): number => px(3.5);
  const MAX = (): number => px(20);
  const BUOC = (): number => px(1);
  const hop = (s: string): DOMRect => goc().querySelector(s)!.getBoundingClientRect();

  it('tay cầm chỉ ở ô tiêu đề của cột thường và cột định danh; không ở cột grow, cột chọn, cột hành động, thân', async () => {
    expect(goc().querySelectorAll('tbody [role="separator"]').length).toBe(0);
    expect(goc().querySelectorAll('thead [role="separator"]').length).toBe(5);
    expect(await luoi.isColumnResizable('fullName')).toBe(false);
    expect(await luoi.isColumnResizable('userName')).toBe(true);
    expect(
      goc().querySelector('.o-chon [role="separator"], .o-hanh-dong [role="separator"]'),
    ).toBeNull();
  });

  it('role="separator" dọc, tên nói tên cột, giá trị hiện tại, nhỏ nhất, lớn nhất theo token', async () => {
    const t = tayCam('email');
    expect(t.getAttribute('aria-orientation')).toBe('vertical');
    expect(t.getAttribute('aria-label')).toBe('Đổi cỡ cột Email');
    expect(t.tabIndex).toBe(0);
    expect(Number(t.getAttribute('aria-valuemin'))).toBe(MIN());
    expect(Number(t.getAttribute('aria-valuemax'))).toBe(MAX());
    expect(Number(t.getAttribute('aria-valuenow'))).toBe(await luoi.getColumnWidth('email'));
  });

  it('bàn phím: mũi tên một bước, Home về nhỏ nhất, End về lớn nhất; columnWidths phát px', async () => {
    const w0 = await luoi.getColumnWidth('email');
    await luoi.resizeColumnWithKey('email', TestKey.RIGHT_ARROW);
    expect(host.beRong()).toEqual({ email: w0 + BUOC() });
    expect(await luoi.getColumnWidth('email')).toBe(w0 + BUOC());
    await luoi.resizeColumnWithKey('email', TestKey.LEFT_ARROW);
    expect(await luoi.getColumnWidth('email')).toBe(w0);
    await luoi.resizeColumnWithKey('email', TestKey.END);
    expect(await luoi.getColumnWidth('email')).toBe(MAX());
    await luoi.resizeColumnWithKey('email', TestKey.HOME);
    expect(await luoi.getColumnWidth('email')).toBe(MIN());
    expect(Number(tayCam('email').getAttribute('aria-valuenow'))).toBe(MIN());
  });

  it('nơi dùng đặt columnWidths ngoài khoảng: lưới kẹp khi vẽ', async () => {
    host.beRong.set({ vaiTro: 9999, trangThai: 1 });
    await fixture.whenStable();
    expect(await luoi.getColumnWidth('vaiTro')).toBe(MAX());
    expect(await luoi.getColumnWidth('trangThai')).toBe(MIN());
  });

  it('kéo tay cầm bằng con trỏ: bề rộng theo khoảng kéo, kẹp ở lớn nhất', async () => {
    const t = tayCam('vaiTro');
    const w0 = await luoi.getColumnWidth('vaiTro');
    const x = t.getBoundingClientRect().left;
    const su = (kieu: string, cx: number): void => {
      t.dispatchEvent(
        new PointerEvent(kieu, { bubbles: true, button: 0, pointerId: 1, clientX: cx }),
      );
    };
    su('pointerdown', x);
    su('pointermove', x + 40);
    su('pointerup', x + 40);
    await fixture.whenStable();
    expect(await luoi.getColumnWidth('vaiTro')).toBe(w0 + 40);
    su('pointerdown', x);
    su('pointermove', x + 2000);
    su('pointerup', x + 2000);
    await fixture.whenStable();
    expect(await luoi.getColumnWidth('vaiTro')).toBe(MAX());
  });

  it('bố cục: đổi cỡ bằng phím và bằng kéo — khung chênh 0px, tiêu đề và hàng đầu giữ chiều cao, toạ độ dọc', async () => {
    const chup = (): string => {
      const k = hop('core-data-grid');
      const td = hop('thead tr');
      const h = hop('tbody tr[data-row]');
      return [k.x, k.y, k.width, k.height, td.y, td.height, h.y, h.height].join(',');
    };
    const truoc = chup();
    await luoi.resizeColumnWithKey('userName', TestKey.RIGHT_ARROW);
    await fixture.whenStable();
    expect(chup()).toBe(truoc);
    const t = tayCam('email');
    const x = t.getBoundingClientRect().left;
    t.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, clientX: x }),
    );
    t.dispatchEvent(
      new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: x - 60 }),
    );
    t.dispatchEvent(
      new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: x - 60 }),
    );
    await fixture.whenStable();
    expect(chup()).toBe(truoc);
  });

  it('vùng bấm của tay cầm ≥ 24×24px', () => {
    const r = tayCam('email').getBoundingClientRect();
    expect(r.width).toBeGreaterThanOrEqual(24);
    expect(r.height).toBeGreaterThanOrEqual(24);
  });
});
