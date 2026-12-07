// CA CHUYỂN ĐỘNG — LỚP NỔI NEO (menu, combobox, chọn ngày, popover): ADR-0173 quyết định 2, 3, 4 mục 1, 10; DESIGN.md §7 mục *Lớp nổi
// neo*, *Không bắt người dùng chờ*. Chạy chuyển động thật (`reducedMotion: 'no-preference'`, không tệp style tắt chuyển động của
// lưới) trên trang trưng bày, project `rong-sang`. Bốn lớp nổi chung một bộ ca; mỗi ca có cặp đối chứng cùng cơ chế dò:
//   vào    — hoạt cảnh `core-lop-noi-vao` chạy, giữa chừng mờ và thu nhỏ; ĐỐI CHỨNG: lúc xong thì đủ rõ, `transform` không còn.
//   ra     — phần tử đang ra mang `inert`, không nằm dưới con trỏ (không chặn bấm), rời DOM khi xong;
//            ĐỐI CHỨNG: ngay trước khi đóng, cùng phần tử KHÔNG `inert` và nằm dưới con trỏ.
//   mở lại — bản cũ đang ra bị gỡ ngay (không đợi hết chiều ra), chỉ còn một bản, không `inert`.
// Phần "đang ra" đọc ở giữa chiều ra nên `lamCham` làm chậm mọi hoạt cảnh (CDP) — chuyển động vẫn là của mã sản phẩm.
import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import {
  CHAY_CHUYEN_DONG,
  choHoatCanh,
  choHoatCanhXong,
  docMaTran,
  docMs,
  ghi,
  laDonVi,
  lamCham,
  moTrangChuyenDong,
  tomTat,
  xoaGhi,
} from './chung';

test.use(CHAY_CHUYEN_DONG);

interface LopNoi {
  readonly ten: string;
  readonly muc: string;
  /** Phần tử mở lớp nổi (bấm vào). */
  readonly nutMo: (page: Page) => Locator;
  /** Phần tử mang hoạt cảnh vào, ra. */
  readonly phanTu: string;
}

const mau = (page: Page, muc: string): Locator => page.locator(`#${muc} figure`).first();

const CAC_LOP_NOI: readonly LopNoi[] = [
  {
    ten: 'menu',
    muc: 'menu',
    nutMo: (p) => mau(p, 'menu').getByRole('button', { name: 'Mở menu' }),
    phanTu: '.core-menu',
  },
  {
    ten: 'combobox',
    muc: 'combobox',
    nutMo: (p) => mau(p, 'combobox').getByRole('combobox'),
    phanTu: '.core-combobox__popup',
  },
  {
    ten: 'chọn ngày',
    muc: 'date-picker',
    nutMo: (p) => mau(p, 'date-picker').locator('button[aria-haspopup="dialog"]'),
    phanTu: '.core-date-picker__panel',
  },
  {
    ten: 'popover',
    muc: 'popover',
    nutMo: (p) => mau(p, 'popover').getByRole('button', { name: 'Mở panel' }),
    phanTu: '.core-popover',
  },
];

/** Tâm của phần tử có nằm dưới phần tử `chon` (hay con cháu của nó) không — tức phần tử đó có hứng con trỏ không. */
async function hungConTro(page: Page, phanTu: Locator, chon: string): Promise<boolean> {
  return phanTu.evaluate((e, c) => {
    const r = e.getBoundingClientRect();
    const dich = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return dich !== null && dich.closest(c) !== null;
  }, chon);
}

for (const lop of CAC_LOP_NOI) {
  test.describe(`lớp nổi neo — ${lop.ten}`, () => {
    test(`${lop.ten}: mở thì hoạt cảnh vào chạy đúng thời lượng token, giữa chừng mờ và thu nhỏ, xong thì đủ rõ`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, lop.muc);
      await xoaGhi(page);

      await lop.nutMo(page).click();

      const vao = await choHoatCanh(page, 'core-lop-noi-vao', lop.phanTu);
      expect(vao.thoiLuong, 'thời lượng chiều vào').toBe(
        await docMs(page, '--core-motion-duration-anchored-enter'),
      );
      expect(vao.giua!.opacity, 'giữa chừng phải đang mờ').toBeLessThan(0.9);
      expect(docMaTran(vao.giua!.transform).scaleX, 'giữa chừng phải đang thu nhỏ').toBeLessThan(1);
      // Đối chứng: hoạt cảnh xong thì phần tử rõ hẳn và không còn transform — giữa chừng mờ là do hoạt cảnh, không phải trạng thái đích.
      await choHoatCanhXong(page);
      const dich = await page
        .locator(lop.phanTu)
        .evaluate((e) => ({ o: getComputedStyle(e).opacity, t: getComputedStyle(e).transform }));
      expect(dich.o).toBe('1');
      expect(laDonVi(dich.t), `transform khi xong: ${dich.t}`).toBe(true);
    });

    test(`${lop.ten}: đóng thì phần tử đang ra mang inert, không chặn bấm, hoạt cảnh ra chạy, rời DOM khi xong`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, lop.muc);
      await lop.nutMo(page).click();
      const phanTu = page.locator(lop.phanTu);
      await expect(phanTu).toBeVisible();
      await choHoatCanhXong(page);
      const tay = (await phanTu.elementHandle())!;
      // Đối chứng ngay trước khi đóng: không inert, và hứng con trỏ.
      expect(await phanTu.evaluate((e) => e.closest('[inert]') !== null), 'trước khi đóng').toBe(false);
      expect(await hungConTro(page, phanTu, lop.phanTu), 'trước khi đóng phải hứng con trỏ').toBe(true);
      await lamCham(page);
      await xoaGhi(page);

      await page.keyboard.press('Escape');

      await expect
        .poll(() => tay.evaluate((e) => e.closest('[inert]') !== null), {
          message: 'phần tử đang ra phải mang inert',
          timeout: 2000,
        })
        .toBe(true);
      expect(await tay.evaluate((e) => e.isConnected), 'đang ra thì còn trong DOM').toBe(true);
      const ra = await choHoatCanh(page, 'core-lop-noi-ra', lop.phanTu);
      expect(ra.thoiLuong, 'thời lượng chiều ra').toBe(
        await docMs(page, '--core-motion-duration-anchored-exit'),
      );
      expect(ra.inert, 'hoạt cảnh ra chạy trên phần tử đã inert').toBe(true);
      expect(
        await tay.evaluate((e, c) => {
          const r = e.getBoundingClientRect();
          const d = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return d !== null && d.closest(c) !== null;
        }, lop.phanTu),
        'đang ra thì không được hứng con trỏ (không chặn bấm)',
      ).toBe(false);
      await expect
        .poll(() => tay.evaluate((e) => e.isConnected), { timeout: 4000, message: 'rời DOM khi xong' })
        .toBe(false);
      await expect(phanTu).toHaveCount(0);
    });

    test(`${lop.ten}: mở lại khi bản cũ đang ra thì bản cũ bị gỡ ngay, chỉ còn một bản không inert`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, lop.muc);
      await lop.nutMo(page).click();
      const phanTu = page.locator(lop.phanTu);
      await expect(phanTu).toBeVisible();
      await choHoatCanhXong(page);
      const cu = (await phanTu.elementHandle())!;
      await lamCham(page);
      await page.keyboard.press('Escape');
      await expect
        .poll(() => cu.evaluate((e) => e.closest('[inert]') !== null), { timeout: 2000 })
        .toBe(true);
      // Chiều ra làm chậm kéo dài hơn nhiều so với hạn gỡ dưới đây: bản cũ biến mất sớm là do mở lại, không do hết chiều ra.
      const thoiLuongRa = await docMs(page, '--core-motion-duration-anchored-exit');

      await lop.nutMo(page).click();

      await expect
        .poll(() => cu.evaluate((e) => e.isConnected), {
          timeout: 300,
          message: `bản cũ phải bị gỡ ngay khi mở lại (chiều ra làm chậm kéo dài ~${thoiLuongRa * 4} ms)`,
        })
        .toBe(false);
      await expect(phanTu, 'một lớp nổi neo một lúc').toHaveCount(1);
      expect(await phanTu.evaluate((e) => e.closest('[inert]') !== null), 'bản mới không inert').toBe(false);
    });

    test(`${lop.ten}: lệnh đóng chạy là focus về ngay, không đợi hết chiều ra`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, lop.muc);
      const nut = lop.nutMo(page);
      await nut.click();
      const phanTu = page.locator(lop.phanTu);
      await expect(phanTu).toBeVisible();
      await choHoatCanhXong(page);
      const tay = (await phanTu.elementHandle())!;
      await lamCham(page);

      await page.keyboard.press('Escape');

      // Đúng lúc phần tử còn đang ra (inert, còn trong DOM) mà focus đã ở nút gọi.
      await expect
        .poll(
          async () => ({
            ra: await tay.evaluate((e) => e.isConnected && e.closest('[inert]') !== null),
            focus: await nut.evaluate((n) => n === document.activeElement),
          }),
          { timeout: 2000, message: 'focus phải về nút gọi khi lớp còn đang ra' },
        )
        .toEqual({ ra: true, focus: true });
    });
  });
}

test.describe('lớp nổi neo — menu: hành động chạy ngay khi bấm', () => {
  test('bấm một mục menu: kết quả hiện ngay trong lúc menu còn đang ra', async ({ page, apiGia }) => {
    await moTrangChuyenDong(page, apiGia, 'menu');
    const khung = mau(page, 'menu');
    await khung.getByRole('button', { name: 'Mở menu' }).click();
    const hop = page.locator('.core-menu');
    await expect(hop).toBeVisible();
    await choHoatCanhXong(page);
    const tay = (await hop.elementHandle())!;
    // Đối chứng: chưa bấm thì chưa có kết quả.
    await expect(khung.getByRole('status')).toHaveCount(0);
    await lamCham(page);

    await hop.getByRole('menuitem').first().click();

    await expect(khung.getByRole('status'), 'hành động chạy ngay').toContainText('Đã chọn mục', {
      timeout: 400,
    });
    expect(
      await tay.evaluate((e) => e.isConnected && e.closest('[inert]') !== null),
      'lúc kết quả hiện, menu còn đang ra',
    ).toBe(true);
  });
});

test.describe('lớp nổi neo — canary của chính ca', () => {
  test('bộ ghi thấy chiều ra: sau Escape bản ghi có core-lop-noi-ra (nếu ca "đóng" xanh mà bộ ghi rỗng thì ca vô nghĩa)', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'menu');
    await mau(page, 'menu').getByRole('button', { name: 'Mở menu' }).click();
    await expect(page.locator('.core-menu')).toBeVisible();
    await choHoatCanhXong(page);
    await xoaGhi(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('.core-menu')).toHaveCount(0);
    const ds = await ghi(page, '.core-menu');
    expect(
      ds.some((b) => b.loai === 'animation' && b.ten === 'core-lop-noi-ra'),
      tomTat(ds),
    ).toBe(true);
  });
});
