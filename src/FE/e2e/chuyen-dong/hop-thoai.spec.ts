// CA CHUYỂN ĐỘNG — HỘP THOẠI (CDK Dialog): ADR-0173 quyết định 4 mục 2, 10, 11 (P2); DESIGN.md §7 hàng *Hộp thoại*, *Nền che hộp
// thoại*. CDK Dialog đóng bằng `dispose()` nên chiều ra do một điểm chặn của Core (`ChieuRaHopThoai`) giữ — ca này bắt người sửa
// sau quay về `dispose()` trần: lớp rời DOM ngay, không còn hoạt cảnh ra nào.
//
// Ba đường đóng, mỗi đường một ca: Escape (CDK, qua câu hỏi đóng), nút Huỷ và nút Lưu ở chân (nơi dùng đặt `open = false`
// sau khi đã quyết — `dongCoChieuRa`), và nút Huỷ của hộp xác nhận (`ref.close('cancel')`). Cặp đối chứng của mỗi ca ra: ngay trước
// khi đóng, hộp KHÔNG `inert`, KHÔNG `data-ra` và focus còn nằm TRONG hộp — nên "focus về nút mở" sau đó là do lệnh đóng, không
// phải focus vốn đã ở đó.
import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import {
  CHAY_CHUYEN_DONG,
  choHoatCanh,
  choHoatCanhXong,
  docMaTran,
  docMs,
  ghi,
  lamCham,
  moTrangChuyenDong,
  tomTat,
  xoaGhi,
} from './chung';

test.use(CHAY_CHUYEN_DONG);

// Bộ chọn của KHUNG chỉ gồm chính phần tử: bản ghi giữ phần tử đã rời DOM, mà `closest` của phần tử rời ra không còn tổ tiên.
const KHUNG = '.cdk-dialog-container';
const NEN = '.core-dialog-backdrop';
const PANE = '.core-dialog-pane';

const nutMo = (page: Page, muc: string): Locator =>
  page.locator(`#dialog figure`).filter({ hasText: muc }).getByRole('button', { name: 'Mở hộp' });

/** Mở hộp khai báo cỡ nhỏ (`core-dialog · size=sm`) và chờ nó hiện đủ. */
async function moHop(page: Page): Promise<Locator> {
  const nut = nutMo(page, 'core-dialog · size=sm');
  await nut.click();
  await expect(page.locator(KHUNG)).toBeVisible();
  await choHoatCanhXong(page);
  return nut;
}

test.describe('hộp thoại — chiều vào', () => {
  test('mở: khung vào đúng thời lượng token, giữa chừng mờ và thu nhỏ; nền che vào bằng animation của chính nó, không còn transition 400 ms của CDK', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'dialog');
    await xoaGhi(page);

    await nutMo(page, 'core-dialog · size=sm').click();

    const khung = await choHoatCanh(page, 'core-hop-thoai-vao', KHUNG);
    expect(khung.thoiLuong).toBe(await docMs(page, '--core-motion-duration-dialog-enter'));
    expect(khung.giua!.opacity, 'giữa chừng khung phải đang mờ').toBeLessThan(0.9);
    expect(docMaTran(khung.giua!.transform).scaleX, 'giữa chừng khung phải đang thu nhỏ').toBeLessThan(1);
    const nen = await choHoatCanh(page, 'core-nen-vao', NEN);
    expect(nen.thoiLuong).toBe(await docMs(page, '--core-motion-duration-backdrop-enter'));
    expect(nen.giua!.opacity, 'giữa chừng nền che phải đang mờ').toBeLessThan(0.9);
    await choHoatCanhXong(page);
    // P2: không hai nhịp cùng lái một phần tử. Đối chứng: phần tử đúng là nền che của CDK (mang lớp cấu trúc của nó).
    await expect(page.locator(NEN)).toHaveClass(/cdk-overlay-backdrop/);
    const ds = await ghi(page, NEN);
    expect(
      ds.filter((b) => b.loai === 'transition' && b.ten === 'opacity'),
      `nền che không được có transition opacity chạy cùng animation: ${tomTat(ds)}`,
    ).toHaveLength(0);
    expect(await page.locator(NEN).evaluate((e) => getComputedStyle(e).transitionDuration)).toBe('0s');
  });
});

/** Ba đường đóng của hộp khai báo và một của hộp xác nhận. */
const DUONG_DONG: ReadonlyArray<{
  readonly ten: string;
  readonly mo: (page: Page) => Promise<Locator>;
  readonly dong: (page: Page) => Promise<void>;
}> = [
  {
    ten: 'Escape',
    mo: moHop,
    dong: async (page) => {
      await page.keyboard.press('Escape');
    },
  },
  {
    ten: 'nút Huỷ ở chân (open = false)',
    mo: moHop,
    dong: async (page) => {
      await page.locator(KHUNG).getByRole('button', { name: 'Huỷ', exact: true }).click();
    },
  },
  {
    ten: 'nút Lưu ở chân (open = false sau khi lưu)',
    mo: moHop,
    dong: async (page) => {
      await page.locator(KHUNG).getByRole('button', { name: 'Lưu', exact: true }).click();
    },
  },
  {
    ten: 'nút Huỷ của hộp xác nhận (ref.close)',
    mo: async (page) => {
      const nut = nutMo(page, 'core-dialog-confirm · severity=ask');
      await nut.click();
      await expect(page.locator(KHUNG)).toBeVisible();
      await choHoatCanhXong(page);
      return nut;
    },
    dong: async (page) => {
      await page.locator(KHUNG).locator('[data-autofocus]').click();
    },
  },
];

test.describe('hộp thoại — chiều ra', () => {
  for (const d of DUONG_DONG) {
    test(`đóng bằng ${d.ten}: khung và nền che mang inert, chạy chiều ra, focus về nút mở ngay, rời DOM khi xong`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChuyenDong(page, apiGia, 'dialog');
      const opener = await d.mo(page);
      const pane = page.locator(PANE);
      const tay = (await pane.elementHandle())!;
      // Đối chứng ngay trước khi đóng.
      expect(await tay.evaluate((e) => e.hasAttribute('inert') || e.hasAttribute('data-ra')), 'trước khi đóng').toBe(false);
      expect(
        await pane.evaluate((e) => e.contains(document.activeElement)),
        'trước khi đóng focus phải nằm trong hộp',
      ).toBe(true);
      await lamCham(page);
      await xoaGhi(page);

      await d.dong(page);

      await expect
        .poll(() => tay.evaluate((e) => e.hasAttribute('inert') && e.hasAttribute('data-ra')), {
          message: 'khung đang ra phải mang inert và data-ra',
          timeout: 2000,
        })
        .toBe(true);
      expect(await tay.evaluate((e) => e.isConnected), 'đang ra thì còn trong DOM').toBe(true);
      expect(
        await page.locator(NEN).evaluate((e) => e.hasAttribute('inert') && e.hasAttribute('data-ra')),
        'nền che đang ra phải mang inert',
      ).toBe(true);
      expect(
        await opener.evaluate((n) => n === document.activeElement),
        'focus phải về nút mở ngay khi lệnh đóng chạy, hộp còn đang ra',
      ).toBe(true);
      const khung = await choHoatCanh(page, 'core-hop-thoai-ra', KHUNG);
      expect(khung.thoiLuong).toBe(await docMs(page, '--core-motion-duration-dialog-exit'));
      expect(khung.inert, 'chiều ra chạy trên khung đã inert').toBe(true);
      const nen = await choHoatCanh(page, 'core-nen-ra', NEN);
      expect(nen.thoiLuong).toBe(await docMs(page, '--core-motion-duration-backdrop-exit'));
      await expect
        .poll(() => tay.evaluate((e) => e.isConnected), { timeout: 4000, message: 'rời DOM khi xong' })
        .toBe(false);
      await expect(page.locator(PANE)).toHaveCount(0);
      await expect(page.locator(NEN)).toHaveCount(0);
    });
  }

  test('lần đóng thứ hai lúc hộp đang ra không làm gì và không đóng lại: vẫn đúng một chiều ra', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'dialog');
    await moHop(page);
    const tay = (await page.locator(PANE).elementHandle())!;
    await lamCham(page);
    await xoaGhi(page);
    await page.keyboard.press('Escape');
    await expect.poll(() => tay.evaluate((e) => e.hasAttribute('inert')), { timeout: 2000 }).toBe(true);

    await page.keyboard.press('Escape');

    await expect.poll(() => tay.evaluate((e) => e.isConnected), { timeout: 4000 }).toBe(false);
    const ra = (await ghi(page, KHUNG)).filter((b) => b.ten === 'core-hop-thoai-ra');
    expect(ra, 'đúng một hoạt cảnh ra').toHaveLength(1);
  });
});
