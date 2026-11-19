// Canary của phép đo tương phản chữ ô nhập (`tuong-phan.ts`; RULES-CHUNG T1, T12 — cặp xanh–đỏ): mỗi ca XANH đi cặp
// với ít nhất một ca ĐỎ qua CÙNG cơ chế đo, khác đúng một chỗ cắm lỗi. Trang giả dựng bằng `page.route` cùng origin
// app, không chạm mã sản phẩm. Phép đo không bắt được lỗi cắm vào là cổng xanh giả — báo, không sửa phép đo cho khớp.
import type { Page } from '@playwright/test';

import { expect, test } from './fixture';
import { NGUONG_CHU_THUONG, chong, docDuLieuChu, docMau, tiLe, tinhTuongPhan } from './tuong-phan';

/** Khung ô kiểu Horizon: nền phẳng + vạch đáy 1px vẽ bằng ảnh nền (NL-301). */
const KHUNG = 'background:0 100% / 100% 1px no-repeat linear-gradient(0deg,#556b81,#556b81) border-box;background-color:#fff';

async function moTrang(page: Page, than: string, nenHtml = '#fff', duongDan = '/__canary-tuong-phan'): Promise<void> {
  await page.route(`**${duongDan}`, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><html lang="vi" style="background:${nenHtml}"><head><meta charset="utf-8"><title>canary</title></head><body style="margin:0">${than}</body></html>`,
    }),
  );
  await page.goto(duongDan);
}
const o = (id: string, styleKhung: string, styleO = '', them = '') =>
  `<div id="${id}" style="${styleKhung};padding:4px"><input style="border:0;background:transparent;${styleO}" value="Nguyễn Văn An" ${them}></div>`;
const doCua = async (page: Page, id: string, loai: 'chu' | 'goi-y' = 'chu') =>
  tinhTuongPhan(await docDuLieuChu(page.locator(`#${id} input`)), loai);

test.describe('canary tương phản · hàm thuần', () => {
  test('tỉ lệ WCAG: trắng–đen 21:1; #767676 trên trắng 4.54:1 (mốc quen của ngưỡng AA)', () => {
    expect(tiLe(docMau('rgb(255, 255, 255)'), docMau('rgb(0, 0, 0)'))).toBeCloseTo(21, 5);
    expect(tiLe(docMau('rgb(118, 118, 118)'), docMau('rgb(255, 255, 255)'))).toBeCloseTo(4.54, 2);
  });

  test('chồng màu: đen alpha 0.5 trên trắng ra xám giữa; màu dạng lạ thì ném, không đoán', () => {
    expect(chong(docMau('rgba(0, 0, 0, 0.5)'), docMau('rgb(255, 255, 255)'))).toEqual([127.5, 127.5, 127.5, 1]);
    expect(() => docMau('color(srgb 0 0 0)')).toThrow(/không ở dạng rgb/);
  });
});

test.describe('canary tương phản · đo trên trang', () => {
  test('XANH chữ #131e29 trên khung trắng có vạch đáy ảnh nền / ĐỎ chữ #8c8c8c cùng khung', async ({ page }) => {
    await moTrang(page, o('xanh', KHUNG, 'color:#131e29') + o('do', KHUNG, 'color:#8c8c8c'));
    const xanh = await doCua(page, 'xanh');
    expect(xanh.tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    const doLech = await doCua(page, 'do');
    expect(doLech.tiLe).toBeLessThan(NGUONG_CHU_THUONG);
  });

  test('XANH khung đục / ĐỎ cùng cặp màu khi khung mờ 0.4 (độ mờ vô hiệu được tính)', async ({ page }) => {
    await moTrang(page, o('xanh', KHUNG, 'color:#131e29') + o('do', `${KHUNG};opacity:0.4`, 'color:#131e29'));
    expect((await doCua(page, 'xanh')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    const mo = await doCua(page, 'do');
    expect(mo.tiLe).toBeLessThan(NGUONG_CHU_THUONG);
    // Chữ mờ 0.4 trên trắng: 0.4·(19,30,41) + 0.6·255.
    expect(mo.chu.slice(0, 3).map(Math.round)).toEqual([161, 165, 169]);
  });

  test('XANH chữ đục / ĐỎ cùng màu chữ alpha 0.3', async ({ page }) => {
    await moTrang(page, o('xanh', KHUNG, 'color:rgb(19,30,41)') + o('do', KHUNG, 'color:rgba(19,30,41,0.3)'));
    expect((await doCua(page, 'xanh')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    expect((await doCua(page, 'do')).tiLe).toBeLessThan(NGUONG_CHU_THUONG);
  });

  test('XANH màu sơn = color / ĐỎ color đậm nhưng -webkit-text-fill-color nhạt (đo màu được sơn)', async ({ page }) => {
    await moTrang(
      page,
      o('xanh', KHUNG, 'color:#131e29') + o('do', KHUNG, 'color:#131e29;-webkit-text-fill-color:#b0b0b0'),
    );
    expect((await doCua(page, 'xanh')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    expect((await doCua(page, 'do')).tiLe).toBeLessThan(NGUONG_CHU_THUONG);
  });

  test('chữ gợi ý: XANH placeholder #556b82 / ĐỎ placeholder #a0a0a0 trên cùng khung', async ({ page }) => {
    await moTrang(
      page,
      '<style>#xanh input::placeholder{color:#556b82}#do input::placeholder{color:#a0a0a0}</style>' +
        o('xanh', KHUNG, '', 'placeholder="Tìm nhanh"').replace('value="Nguyễn Văn An"', '') +
        o('do', KHUNG, '', 'placeholder="Tìm nhanh"').replace('value="Nguyễn Văn An"', ''),
    );
    expect((await doCua(page, 'xanh', 'goi-y')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    expect((await doCua(page, 'do', 'goi-y')).tiLe).toBeLessThan(NGUONG_CHU_THUONG);
  });

  test('XANH nền vạch đáy 1px đo được / ĐỎ ảnh nền phủ cả ô — phép đo không áp được, ném', async ({ page }) => {
    await moTrang(
      page,
      o('xanh', KHUNG, 'color:#131e29') +
        o('do', 'background:linear-gradient(#fff,#ccc);background-color:#fff', 'color:#131e29'),
    );
    expect((await doCua(page, 'xanh')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    await expect(doCua(page, 'do')).rejects.toThrow(/nền không phẳng/);
  });

  test('XANH <html> nền đục / ĐỎ cả chuỗi trong suốt — không xác định được nền, ném', async ({ page }) => {
    await moTrang(page, o('a', 'background-color:transparent', 'color:#131e29'));
    expect((await doCua(page, 'a')).tiLe).toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
    await moTrang(page, o('a', 'background-color:transparent', 'color:#131e29'), 'transparent', '/__canary-tuong-phan-trong');
    await expect(doCua(page, 'a')).rejects.toThrow(/không đục/);
  });

  test('XANH ô có placeholder / ĐỎ đo chữ gợi ý ở ô không có placeholder — ném, không đo màu mặc định', async ({ page }) => {
    await moTrang(page, o('xanh', KHUNG, '', 'placeholder="x"') + o('do', KHUNG));
    await expect(doCua(page, 'xanh', 'goi-y')).resolves.toBeTruthy();
    await expect(doCua(page, 'do', 'goi-y')).rejects.toThrow(/không có thuộc tính placeholder/);
  });
});
