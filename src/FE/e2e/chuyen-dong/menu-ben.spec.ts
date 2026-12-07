// CA CHUYỂN ĐỘNG — MENU BÊN THU, MỞ: ADR-0173 quyết định 2 (hai ngoại lệ bố cục đã giảm bậc 2, nay không còn chỗ dùng), 9 mục 7;
// DESIGN.md §7 hàng *Menu bên thu, mở* và mục *Khi nào KHÔNG animate*. Bề rộng dải đổi MỘT LẦN, không chuyển tiếp `inline-size`;
// chỉ khi người dùng bấm ☰ thì cây menu mới (cây đầy đủ ↔ dải icon: hai cây khác nhau, dựng lại) mờ vào, cây cũ gỡ ngay. Tự
// thu hẹp khi khung nhìn qua điểm ngắt thì tức thì. Cặp đối chứng: bấm ☰ CÓ hoạt cảnh `core-sidenav-vao`; đổi khổ thì KHÔNG — cùng
// bộ ghi, cùng tên hoạt cảnh. Chạy trên `/trang-chu`, khổ 1280×800 (dải đầy đủ), project `rong-sang`.
import type { Page } from '@playwright/test';

import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import type { ApiGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import { t } from '../man/dich';
import {
  CHAY_CHUYEN_DONG,
  caiGhi,
  chotHaTang,
  docMs,
  ghi,
  hoatCanh,
  tomTat,
  xoaGhi,
} from './chung';

test.use({ ...CHAY_CHUYEN_DONG, viewport: { width: 1280, height: 800 } });

const VAO = 'core-sidenav-vao';
const DAI = 'core-sidenav';

async function moTrangChu(page: Page, apiGia: ApiGia): Promise<void> {
  await caiGhi(page);
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  await page.goto('/trang-chu');
  await expect(page.locator('h1')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await chotHaTang(page, 'that');
  // Chờ mọi hoạt cảnh lúc dựng màn xong để bản ghi sau đó chỉ còn chuyển động của thao tác.
  await page.waitForTimeout(1200);
}

/** Bắt đầu lấy mẫu bề rộng dải mỗi khung hình; `dungMau` trả danh sách bề rộng theo thứ tự (đã gộp giá trị liên tiếp trùng). */
async function batDauMau(page: Page): Promise<void> {
  await page.evaluate((chon) => {
    const w = window as unknown as { __rong: number[]; __mau: boolean };
    w.__rong = [];
    w.__mau = true;
    const lap = (): void => {
      if (!w.__mau) return;
      const r = document.querySelector(chon)?.getBoundingClientRect().width;
      if (r !== undefined && w.__rong[w.__rong.length - 1] !== r) w.__rong.push(r);
      requestAnimationFrame(lap);
    };
    lap();
  }, DAI);
}
async function dungMau(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const w = window as unknown as { __rong: number[]; __mau: boolean };
    w.__mau = false;
    return w.__rong;
  });
}

const nutThuGon = (page: Page) =>
  page.getByRole('button', { name: t('khung.dieuHuong.thuGon') });
const nutMoRong = (page: Page) => page.getByRole('button', { name: t('khung.dieuHuong.moRong') });

test.describe('menu bên — bấm ☰', () => {
  test('thu rồi mở: bề rộng đổi đúng một lần mỗi chiều, không chuyển tiếp bề rộng; cây mới mờ vào đúng thời lượng token, cây cũ gỡ ngay', async ({
    page,
    apiGia,
  }) => {
    await moTrangChu(page, apiGia);
    const dauTien = (await page.locator(DAI).boundingBox())!.width;

    for (const [chieu, nut] of [
      ['thu', nutThuGon(page)],
      ['mở', nutMoRong(page)],
    ] as const) {
      await xoaGhi(page);
      await batDauMau(page);

      await nut.click();

      await expect
        .poll(async () => (await hoatCanh(page, VAO, '.core-sidenav__list')).length, {
          message: `${chieu}: cây menu mới phải mờ vào`,
        })
        .toBe(1);
      const vao = (await hoatCanh(page, VAO, '.core-sidenav__list'))[0]!;
      expect(vao.thoiLuong, `${chieu}: thời lượng`).toBe(await docMs(page, '--core-motion-duration-sidebar'));
      expect(vao.giua!.opacity, `${chieu}: giữa chừng cây mới phải đang mờ`).toBeLessThan(0.9);
      // Cây cũ gỡ ngay: chỉ một cây menu trong DOM ngay cả khi cây mới còn đang mờ vào.
      await expect(page.locator('.core-sidenav__list'), `${chieu}: một cây menu`).toHaveCount(1);
      await page.waitForTimeout(600);
      const rong = await dungMau(page);
      expect(rong, `${chieu}: bề rộng phải đổi đúng một lần, qua hai giá trị — không có giá trị trung gian`).toHaveLength(2);
      expect(rong[0]).not.toBe(rong[1]);
      const ds = await ghi(page);
      expect(
        ds.filter((b) => b.loai === 'transition' && /width|inline-size|grid-template/.test(b.ten)),
        `không chuyển tiếp bề rộng: ${tomTat(ds)}`,
      ).toHaveLength(0);
      if (chieu === 'thu') expect(rong[1], 'thu thì hẹp lại').toBeLessThan(dauTien);
      else expect(rong[1], 'mở thì về lại bề rộng đầu').toBe(dauTien);
    }
  });
});

test.describe('menu bên — tự thu hẹp qua điểm ngắt', () => {
  test('khung nhìn hẹp xuống dưới điểm ngắt rồi rộng lại: bề rộng đổi tức thì mỗi chiều, KHÔNG có hoạt cảnh cây menu', async ({
    page,
    apiGia,
  }) => {
    await moTrangChu(page, apiGia);
    const rong = (await page.locator(DAI).boundingBox())!.width;
    await xoaGhi(page);
    await batDauMau(page);

    await page.setViewportSize({ width: 1000, height: 800 });

    await expect
      .poll(async () => (await page.locator(DAI).boundingBox())!.width, {
        message: 'đối chứng: dưới điểm ngắt dải phải tự thu hẹp (nếu không, ca này không đo gì)',
      })
      .toBeLessThan(rong);
    await page.waitForTimeout(600);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(async () => (await page.locator(DAI).boundingBox())!.width).toBe(rong);
    await page.waitForTimeout(600);
    const mau = await dungMau(page);
    expect(mau, 'bề rộng chỉ có hai giá trị, đổi tức thì mỗi chiều').toHaveLength(3);
    expect([mau[0], mau[2]], 'rộng → hẹp → rộng lại').toEqual([rong, rong]);
    const ds = await ghi(page);
    const vao = ds.filter((b) => b.loai === 'animation' && b.ten === VAO);
    expect(vao, `tự thu hẹp không có hoạt cảnh cây menu: ${tomTat(ds)}`).toHaveLength(0);
  });
});
