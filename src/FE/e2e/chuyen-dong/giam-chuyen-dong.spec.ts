// CA CHUYỂN ĐỘNG — NHÁNH GIẢM CHUYỂN ĐỘNG: ADR-0173 quyết định 6, 10; DESIGN.md §7 mục *Giảm chuyển động*. Hệ điều hành bật giảm
// (`reducedMotion: 'reduce'`), KHÔNG nạp tệp style tắt chuyển động của lưới — đúng cái người dùng bật giảm thấy. Luật: chỗ có chiều
// vào, ra chỉ còn MỜ ngắn (token `-duration-reduced`, 100 ms), không phóng, trượt, nảy, trễ lần lượt; núm nhảy thẳng; bề rộng
// menu bên đổi tức thì; rê và nhấn không dịch chuyển. Mỗi ca khẳng định ba thứ trên CÙNG hoạt cảnh mà ca của nhánh "không giảm"
// đã đo (lop-noi.spec.ts, hop-thoai.spec.ts, toast.spec.ts, chuyen-trang.spec.ts, nut-va-nhan.spec.ts): hoạt cảnh vẫn chạy (chống
// rỗng), thời lượng bằng token giảm và ≤ trần mờ, ở giữa chừng MỜ nhưng `transform` là đơn vị.
import type { Page } from '@playwright/test';

import { kichBanChaoCore, kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { danhSachVaiTroCoDuLieu } from '../du-lieu-gia/vai-tro';
import { expect, test } from '../ha-tang/fixture';
import { t } from '../man/dich';
import {
  CHE_DO_GIAM,
  type BanGhi,
  caiGhi,
  choHoatCanh,
  choHoatCanhXong,
  chotHaTang,
  docMaTran,
  docMs,
  ghi,
  hoatCanh,
  laDonVi,
  moTrangChuyenDong,
  tomTat,
  xoaGhi,
} from './chung';

test.use(CHE_DO_GIAM);

/** Trần của "chỉ còn mờ ngắn": thời lượng token `-duration-reduced` (100 ms) cộng dung sai làm tròn. */
const TRAN_MO_MS = 100.5;
/** "Tức thì": khối F63 ép chuyển tiếp còn lại về 0,01 ms để `transitionend` vẫn bắn — chuyển tiếp vẫn "chạy" nhưng không nhìn thấy được. */
const TUC_THI_MS = 1;

/** Mọi hoạt cảnh `animation` hữu hạn trong `ds`: chỉ còn mờ ngắn — thời lượng ≤ trần, giữa chừng không phóng, không trượt. */
function kiemChiConMo(ds: readonly BanGhi[], boiCanh: string): void {
  const huuHan = ds.filter((b) => b.loai === 'animation' && !b.lap);
  expect(huuHan.length, `${boiCanh}: phải có hoạt cảnh để kiểm — ${tomTat(ds)}`).toBeGreaterThan(0);
  for (const b of huuHan) {
    // `thoiLuong` null: hoạt cảnh đã kết thúc trước khi bộ ghi đọc được — khối F63 ép về 0,01 ms, tức là tức thì.
    expect(b.thoiLuong ?? 0, `${boiCanh}: ${b.ten}@${b.moTa} phải ngắn`).toBeLessThanOrEqual(
      TRAN_MO_MS,
    );
    if (b.giua) {
      expect(
        laDonVi(b.giua.transform),
        `${boiCanh}: ${b.ten}@${b.moTa} không được phóng/trượt: ${b.giua.transform}`,
      ).toBe(true);
    }
  }
}

const mau = (page: Page, muc: string) => page.locator(`#${muc} figure`).first();

test.describe('giảm chuyển động — lớp nổi neo', () => {
  test('menu: vào và ra chỉ còn mờ đúng thời lượng token giảm, không phóng, không trượt', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'menu', 'giam');
    await xoaGhi(page);

    await mau(page, 'menu').getByRole('button', { name: 'Mở menu' }).click();

    const vao = await choHoatCanh(page, 'core-lop-noi-vao', '.core-menu');
    expect(vao.thoiLuong).toBe(await docMs(page, '--core-motion-duration-anchored-enter'));
    expect(vao.giua!.opacity, 'vẫn mờ vào').toBeLessThan(0.9);
    expect(laDonVi(vao.giua!.transform), `vào: ${vao.giua!.transform}`).toBe(true);
    await choHoatCanhXong(page);

    await page.keyboard.press('Escape');

    const ra = await choHoatCanh(page, 'core-lop-noi-ra', '.core-menu');
    expect(ra.thoiLuong).toBe(await docMs(page, '--core-motion-duration-anchored-exit'));
    expect(laDonVi(ra.giua!.transform), `ra: ${ra.giua!.transform}`).toBe(true);
    await expect(page.locator('.core-menu')).toHaveCount(0);
    kiemChiConMo(
      (await ghi(page)).filter((b) => b.moTa.includes('core-menu')),
      'menu',
    );
  });
});

test.describe('giảm chuyển động — hộp thoại', () => {
  test('hộp thoại: khung và nền che vào, ra chỉ còn mờ, không phóng, không trượt', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'dialog', 'giam');
    await xoaGhi(page);

    await page
      .locator('#dialog figure')
      .filter({ hasText: 'core-dialog · size=sm' })
      .getByRole('button', { name: 'Mở hộp' })
      .click();

    const khung = await choHoatCanh(page, 'core-hop-thoai-vao', '.cdk-dialog-container');
    expect(khung.thoiLuong).toBe(await docMs(page, '--core-motion-duration-dialog-enter'));
    expect(khung.giua!.opacity).toBeLessThan(0.9);
    expect(laDonVi(khung.giua!.transform), `khung vào: ${khung.giua!.transform}`).toBe(true);
    const nen = await choHoatCanh(page, 'core-nen-vao', '.core-dialog-backdrop');
    expect(nen.thoiLuong).toBe(await docMs(page, '--core-motion-duration-backdrop-enter'));
    await choHoatCanhXong(page);
    await xoaGhi(page);

    await page.keyboard.press('Escape');

    const ra = await choHoatCanh(page, 'core-hop-thoai-ra', '.cdk-dialog-container');
    expect(ra.thoiLuong).toBe(await docMs(page, '--core-motion-duration-dialog-exit'));
    expect(laDonVi(ra.giua!.transform), `khung ra: ${ra.giua!.transform}`).toBe(true);
    await expect(page.locator('.core-dialog-pane')).toHaveCount(0);
    kiemChiConMo(
      (await ghi(page)).filter((b) => /cdk-dialog-container|core-dialog-backdrop/.test(b.moTa)),
      'hộp thoại',
    );
  });
});

test.describe('giảm chuyển động — toast', () => {
  test('toast: vào chỉ còn mờ tại chỗ, ra không trượt, các toast còn lại không dồn chỗ bằng FLIP', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'toast', 'giam');
    await xoaGhi(page);

    await page.getByRole('button', { name: 'Hiện bốn toast' }).click();

    const vao = await choHoatCanh(page, 'toast-vao', '[data-toast-id]');
    expect(vao.thoiLuong).toBe(await docMs(page, '--core-motion-duration-toast-enter'));
    expect(vao.giua!.opacity).toBeLessThan(0.9);
    expect(laDonVi(vao.giua!.transform), `toast vào không trượt: ${vao.giua!.transform}`).toBe(
      true,
    );
    await expect(page.locator('[data-toast-id]')).toHaveCount(4);
    await choHoatCanhXong(page);
    await xoaGhi(page);

    const toast = page.locator('[data-toast-id]').nth(1);
    const id = (await toast.getAttribute('data-toast-id'))!;
    await toast.locator('.toast__chu').click();
    await expect(page.locator(`[data-toast-id="${id}"]`)).toHaveCount(0);

    const ds = await ghi(page);
    // Đối chứng với ca của nhánh "không giảm": ở đó FLIP có lời gọi `animate`; ở đây thời lượng dồn chỗ về 0 nên không có.
    expect(
      ds.filter((b) => b.loai === 'animate'),
      `FLIP phải tắt: ${tomTat(ds)}`,
    ).toHaveLength(0);
    const ra = ds.filter(
      (b) =>
        b.loai === 'transition' &&
        b.su === 'run' &&
        b.toastId === id &&
        b.moTa.includes('toast--dong'),
    );
    expect(ra.length, `toast ra vẫn có chuyển tiếp mờ: ${tomTat(ds)}`).toBeGreaterThan(0);
    for (const b of ra) expect(b.thoiLuong, b.ten).toBeLessThanOrEqual(TRAN_MO_MS);
  });
});

test.describe('giảm chuyển động — chuyển trang', () => {
  test('chuyển trang: khối mờ vào CÙNG LÚC (không trễ lần lượt), phần tử chủ không trượt', async ({
    page,
    apiGia,
  }) => {
    await caiGhi(page);
    apiGia.khaiBao(...kichBanChaoCore(), danhSachVaiTroCoDuLieu());
    await page.goto('/trang-chu');
    await expect(page.locator('h1')).toHaveText('Trang chủ');
    await page.waitForLoadState('networkidle');
    await chotHaTang(page, 'giam');
    await page.waitForTimeout(1300);
    await xoaGhi(page);

    await page.locator('main nav[aria-label="Lối tắt"] a[href="/quan-tri/vai-tro"]').click();
    await expect(page).toHaveURL(/\/quan-tri\/vai-tro$/);

    await expect
      .poll(async () => (await hoatCanh(page, 'core-trang-khoi')).length)
      .toBeGreaterThanOrEqual(2);
    const khoi = await hoatCanh(page, 'core-trang-khoi');
    for (const b of khoi) {
      expect(b.thoiLuong).toBe(await docMs(page, '--core-motion-duration-page-enter'));
      expect(b.doTre, `khối ${b.moTa} không trễ lần lượt`).toBe(0);
      expect(b.giua!.opacity, 'khối vẫn mờ vào').toBeLessThan(0.9);
    }
    const truot = (
      await hoatCanh(page, 'core-trang-truot', '.core-app-shell__main > router-outlet ~ *')
    )[0];
    expect(truot, tomTat(await ghi(page))).toBeDefined();
    // Phần tử chủ KHÔNG mang dấu miễn nên khối F63 ép hoạt cảnh trượt về 0,01 ms (khoảng trượt token cũng về 0): nó kết thúc
    // trước khi bộ ghi kịp chụp, nên không có ảnh chụp giữa chừng — thời lượng đọc được là null hay dưới một mili-giây.
    expect(truot!.thoiLuong ?? 0, 'phần tử chủ không trượt: tức thì').toBeLessThan(TUC_THI_MS);
    expect(
      await page
        .locator('.core-app-shell__main > router-outlet ~ *')
        .evaluate((e) => getComputedStyle(e).opacity),
      'phần tử chủ không mờ (tổ tiên thẻ kính — ADR-0171)',
    ).toBe('1');
  });
});

test.describe('giảm chuyển động — núm, nút, menu bên', () => {
  test('Segmented: núm nhảy thẳng tới mục chọn, không chuyển tiếp transform', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'segmented', 'giam');
    const num = mau(page, 'segmented').locator('.core-segmented__thumb');
    const truoc = (await num.boundingBox())!;
    await xoaGhi(page);

    await mau(page, 'segmented').locator('input[value="quy"]').click();

    await expect
      .poll(async () => (await num.boundingBox())!.x, {
        message: 'đối chứng: núm phải tới mục "Quý"',
      })
      .toBeGreaterThan(truoc.x + 10);
    const ds = (await ghi(page)).filter(
      (b) =>
        b.moTa.includes('core-segmented__thumb') && b.su === 'run' && b.thoiLuong! >= TUC_THI_MS,
    );
    expect(ds, `núm nhảy thẳng, không chuyển tiếp nhìn thấy được: ${tomTat(ds)}`).toHaveLength(0);
  });

  test('nút thường: rê không nổi, không chuyển tiếp màu; nhấn không thu nhỏ', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'button', 'giam');
    const nut = page
      .locator('#button figure')
      .filter({ has: page.locator('figcaption', { hasText: /^\s*secondary\s*$/ }) })
      .locator('button.core-button');
    await page.mouse.move(0, 0);
    const nenNghi = await nut.evaluate((e) => getComputedStyle(e).backgroundColor);
    await xoaGhi(page);

    await nut.hover();

    await expect
      .poll(() => nut.evaluate((e) => getComputedStyle(e).backgroundColor), {
        message: 'đối chứng: rê thì nền vẫn đổi (tức thì)',
      })
      .not.toBe(nenNghi);
    expect(laDonVi(await nut.evaluate((e) => getComputedStyle(e).transform)), 'không nổi').toBe(
      true,
    );
    await page.mouse.down();
    await page.waitForTimeout(250);
    expect(
      docMaTran(await nut.evaluate((e) => getComputedStyle(e).transform)).scaleX,
      'nhấn không thu nhỏ',
    ).toBe(1);
    await page.mouse.up();
    const mauChuyen = (await ghi(page)).filter(
      (b) =>
        b.loai === 'transition' &&
        ['background-color', 'color', 'border-color'].includes(b.ten) &&
        b.su === 'run' &&
        b.thoiLuong! >= TUC_THI_MS,
    );
    expect(mauChuyen, `rê đổi màu tức thì: ${tomTat(mauChuyen)}`).toHaveLength(0);
  });

  test('menu bên: bấm ☰ đổi bề rộng một lần, cây mới hiện ngay (hoạt cảnh nếu có thì tức thì)', async ({
    page,
    apiGia,
  }) => {
    await caiGhi(page);
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/trang-chu');
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await chotHaTang(page, 'giam');
    await page.waitForTimeout(800);
    const rongDau = (await page.locator('core-sidenav').boundingBox())!.width;
    await xoaGhi(page);

    await page.getByRole('button', { name: t('khung.dieuHuong.thuGon') }).click();

    await expect
      .poll(async () => (await page.locator('core-sidenav').boundingBox())!.width, {
        message: 'đối chứng: dải phải thu lại',
      })
      .toBeLessThan(rongDau);
    await page.waitForTimeout(500);
    const ds = await ghi(page);
    for (const b of ds.filter((x) => x.loai === 'animation' && x.ten === 'core-sidenav-vao')) {
      expect(b.thoiLuong ?? 0, 'cây menu mới hiện tức thì').toBeLessThan(TUC_THI_MS);
    }
    // Khối F63 đặt `transition-duration: 0.01ms` cho mọi phần tử nên Chromium bắn `transitionrun` cho mọi thuộc tính đổi
    // (`transition-property` mặc định là `all`) — chỉ chuyển tiếp nhìn thấy được (≥ 1 ms) mới tính là chuyển tiếp bề rộng.
    expect(
      ds.filter(
        (b) =>
          b.loai === 'transition' &&
          /width|inline-size/.test(b.ten) &&
          (b.thoiLuong ?? 0) >= TUC_THI_MS,
      ),
      `không chuyển tiếp bề rộng nhìn thấy được: ${tomTat(ds)}`,
    ).toHaveLength(0);
  });
});
