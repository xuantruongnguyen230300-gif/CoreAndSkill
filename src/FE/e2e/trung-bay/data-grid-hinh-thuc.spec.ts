import { expect, test } from '../ha-tang/fixture';
import { vaoTrungBay } from './ca-trung-bay';

// Hình thức của DataGrid chỉ đo được khi rê chuột thật (unit test không rê được): DataGrid.md mục *Trạng thái* đoạn
// *Liên kết trong ô* — không gạch chân khi nghỉ, gạch chân khi rê; mục *Đổi cỡ cột* — tay cầm chỉ hiện khi rê lên ô
// tiêu đề. Đo trên trang trưng bày (`#data-grid`), project `rong-sang` có chuột.
test.describe('trung-bay · data-grid · hình thức khi rê chuột', () => {
  test('liên kết trong ô: nghỉ không gạch chân, rê thì gạch chân, màu không đổi', async ({
    page,
    apiGia,
  }) => {
    await vaoTrungBay(page, apiGia, 'sang', 'data-grid');
    const lk = page.locator('#data-grid core-data-grid tbody a.lien-ket').first();
    await page.mouse.move(0, 0);
    await expect(lk).toHaveCSS('text-decoration-line', 'none');
    const mau = await lk.evaluate((e) => getComputedStyle(e).color);
    await lk.hover();
    await expect(lk).toHaveCSS('text-decoration-line', 'underline');
    await expect(lk).toHaveCSS('color', mau);
  });

  test('tay cầm đổi cỡ: ẩn khi nghỉ, hiện khi rê lên ô tiêu đề; vùng bấm không đổi', async ({
    page,
    apiGia,
  }) => {
    await vaoTrungBay(page, apiGia, 'sang', 'data-grid');
    const th = page.locator('#data-grid core-data-grid thead th:has(.tay-cam)').first();
    const tay = th.locator('.tay-cam');
    const vach = (): Promise<string> => tay.evaluate((e) => getComputedStyle(e, '::after').opacity);
    await page.mouse.move(0, 0);
    await expect.poll(vach).toBe('0');
    const hop = await tay.boundingBox();
    await th.hover({ position: { x: 4, y: 4 } });
    // Đỏ một lần trong lượt chạy đủ 2026-11-19, xanh khi chạy riêng: đọc một lần ngay sau `hover` có thể đi trước lần tính lại style :hover — chờ giá trị thay vì đọc một lần.
    await expect.poll(vach).toBe('1');
    expect(await tay.boundingBox()).toEqual(hop);
  });
});
