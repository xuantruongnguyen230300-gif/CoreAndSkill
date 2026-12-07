// CA CHUYỂN ĐỘNG — NÚM `Segmented` TRƯỢT VÀ NÚT RÊ/NHẤN: ADR-0173 quyết định 2 (*Thuộc tính được chạy*, *Đường cong nảy*, *Chỗ vẫn tức
// thì*), 9 mục 7 (nút trong hàng lưới giảm bậc 2); DESIGN.md §7 hàng *Nút*, *Nút trong hàng DataGrid*, *Núm Segmented, Tabs*.
// Chạy chuyển động thật trên trang trưng bày, project `rong-sang`. Cặp đối chứng: nút thường NỔI khi rê, nút trong hàng lưới KHÔNG
// — cùng cách đo (`transform` tính ra sau khi con trỏ đứng yên), nên "không nổi" không thể do phép đo rỗng.
import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import {
  CHAY_CHUYEN_DONG,
  docMaTran,
  docMs,
  ghi,
  laDonVi,
  moTrangChuyenDong,
  tomTat,
  xoaGhi,
} from './chung';

test.use(CHAY_CHUYEN_DONG);

/** Đọc `transform` tính ra của phần tử sau khi mọi chuyển tiếp đang chạy trên nó đã xong. */
async function transformKhiYen(nut: Locator): Promise<string> {
  return nut.evaluate(async (e) => {
    await Promise.all(e.getAnimations().map((a) => a.finished.catch(() => undefined)));
    return getComputedStyle(e).transform;
  });
}

/** Độ hiện của lớp giả `::before` (bóng rê) sau khi mọi chuyển tiếp xong. */
async function boGiaKhiYen(nut: Locator): Promise<number> {
  return nut.evaluate(async (e) => {
    await Promise.all(
      e.getAnimations({ subtree: false }).map((a) => a.finished.catch(() => undefined)),
    );
    return parseFloat(getComputedStyle(e, '::before').opacity);
  });
}

test.describe('núm Segmented', () => {
  const khung = (page: Page): Locator => page.locator('#segmented figure').first();
  const num = (page: Page): Locator => khung(page).locator('.core-segmented__thumb');

  test('lần vẽ đầu đặt núm thẳng vào chỗ: không chuyển tiếp transform nào trên núm', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'segmented');
    await expect(num(page)).toBeVisible();
    await page.waitForTimeout(400);
    const ds = (await ghi(page)).filter((b) => b.moTa.includes('core-segmented__thumb'));
    expect(ds, `núm không được trượt lúc dựng: ${tomTat(ds)}`).toHaveLength(0);
  });

  test('chọn mục khác: núm trượt bằng transform đúng thời lượng token, tới đúng mục, đường cong nảy (vượt 1)', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'segmented');
    await expect(num(page)).toBeVisible();
    const truoc = (await num(page).boundingBox())!;
    await xoaGhi(page);

    // Ô radio phủ lên nhãn (nó mới là phần tử nhận chuột): bấm thẳng vào nó.
    await khung(page).locator('input[value="quy"]').click();

    await expect
      .poll(async () => (await ghi(page)).filter((b) => b.moTa.includes('core-segmented__thumb') && b.ten === 'transform' && b.su === 'run').length, {
        message: 'phải có chuyển tiếp transform trên núm',
      })
      .toBeGreaterThan(0);
    const run = (await ghi(page)).find(
      (b) => b.moTa.includes('core-segmented__thumb') && b.ten === 'transform' && b.su === 'run',
    )!;
    expect(run.thoiLuong).toBe(await docMs(page, '--core-motion-duration-thumb'));
    await expect.poll(async () => (await num(page).boundingBox())!.x, { message: 'núm phải tới mục "Quý"' }).toBeGreaterThan(truoc.x + 10);
    const duongCong = await num(page).evaluate((e) => getComputedStyle(e).transitionTimingFunction);
    const so = /cubic-bezier\(([^)]+)\)/.exec(duongCong);
    expect(so, `đường cong của núm: ${duongCong}`).not.toBeNull();
    const [, y1, , y2] = so![1]!.split(',').map((s) => parseFloat(s));
    expect(Math.max(y1!, y2!), 'đường cong nảy phải vượt 1').toBeGreaterThan(1);
  });
});

test.describe('nút rê và nhấn', () => {
  const nutThuong = (page: Page): Locator =>
    page
      .locator('#button figure')
      .filter({ has: page.locator('figcaption', { hasText: /^\s*secondary\s*$/ }) })
      .locator('button.core-button');
  const nutHang = (page: Page): Locator =>
    page.locator('#data-grid core-data-grid tbody button[aria-label="Sửa"]').first();

  test('nút thường: rê thì nổi lên bằng transform đúng thời lượng token, bóng hiện bằng lớp giả', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'button');
    const nut = nutThuong(page);
    await page.mouse.move(0, 0);
    expect(laDonVi(await transformKhiYen(nut)), 'nghỉ thì không nổi').toBe(true);
    expect(await boGiaKhiYen(nut), 'nghỉ thì không bóng').toBe(0);
    await xoaGhi(page);

    await nut.hover();

    await expect.poll(() => transformKhiYen(nut)).not.toBe('none');
    const y = docMaTran(await transformKhiYen(nut)).y;
    expect(y, 'rê thì nổi lên (dịch lên, y âm)').toBeLessThan(0);
    expect(await boGiaKhiYen(nut), 'rê thì bóng hiện').toBeGreaterThan(0);
    const run = (await ghi(page)).find((b) => b.ten === 'transform' && b.su === 'run' && b.moTa.includes('core-button'));
    expect(run, 'phải có chuyển tiếp transform khi rê').toBeDefined();
    expect(run!.thoiLuong).toBe(await docMs(page, '--core-motion-duration-button-hover'));
    // Đối chứng của ca "nút trong hàng lưới không chuyển tiếp màu": nút thường CÓ chuyển tiếp màu khi rê, cùng cách đo.
    const mau = (await ghi(page)).find(
      (b) => b.ten === 'background-color' && b.su === 'run' && b.moTa.startsWith('button.core-button'),
    );
    expect(mau, 'nút thường phải chuyển tiếp màu nền khi rê').toBeDefined();
    expect(mau!.thoiLuong).toBe(await docMs(page, '--core-motion-duration-button-hover'));
  });

  test('nút trong hàng lưới: rê đổi nền tức thì, KHÔNG nổi, KHÔNG bóng, KHÔNG chuyển tiếp màu hay transform', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'data-grid');
    const hang = page.locator('#data-grid core-data-grid tbody tr[data-row]').first();
    const nut = nutHang(page);
    await expect(nut).toBeAttached();
    await page.mouse.move(0, 0);
    const nenNghi = await nut.evaluate((e) => getComputedStyle(e).backgroundColor);
    await xoaGhi(page);

    await hang.hover();
    await nut.hover();

    await expect
      .poll(() => nut.evaluate((e) => getComputedStyle(e).backgroundColor), {
        message: 'rê thì nền phải đổi (đối chứng: phép đo thấy trạng thái rê)',
      })
      .not.toBe(nenNghi);
    expect(laDonVi(await transformKhiYen(nut)), 'không nổi').toBe(true);
    expect(await boGiaKhiYen(nut), 'không bóng').toBe(0);
    // Chỉ cấm chuyển tiếp MÀU: `transform` vẫn có chuyển tiếp lúc nhấn (nhấn vẫn lún như nút thường), và Chromium bắn
    // `transitionrun` cho cả bước `none` → `translateY(0)` của lúc rê dù không dịch chuyển điểm ảnh nào — "không nổi" đã
    // được khẳng định ở trên bằng `transform` tính ra sau khi yên.
    const ds = (await ghi(page)).filter((b) => b.loai === 'transition' && b.moTa.startsWith('button.core-button'));
    const mau = ds.filter((b) => ['background-color', 'color', 'border-color'].includes(b.ten));
    expect(mau, `không chuyển tiếp màu khi rê: ${tomTat(ds)}`).toHaveLength(0);
  });

  for (const [ten, chon] of [
    ['nút thường', (page: Page) => nutThuong(page)],
    ['nút trong hàng lưới', (page: Page) => nutHang(page)],
  ] as const) {
    test(`${ten}: nhấn thì thu nhỏ (scale-pressed) — nhấn vẫn lún như nút thường, kể cả trong hàng lưới`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, ten === 'nút thường' ? 'button' : 'data-grid');
      const nut = chon(page);
      await nut.hover();
      await expect.poll(() => transformKhiYen(nut)).not.toBeUndefined();

      await page.mouse.down();

      await expect
        .poll(async () => docMaTran(await transformKhiYen(nut)).scaleX, {
          message: 'nhấn thì phải thu nhỏ',
        })
        .toBeLessThan(1);
      await page.mouse.up();
    });
  }
});
