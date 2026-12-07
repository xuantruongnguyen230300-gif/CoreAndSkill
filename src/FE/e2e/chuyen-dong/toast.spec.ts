// CA CHUYỂN ĐỘNG — TOAST: ADR-0173 quyết định 2 (*Không bắt người dùng chờ*), 10, 11 (P1); DESIGN.md §7 hàng *Toast*. Chạy chuyển
// động thật trên trang trưng bày, project `rong-sang`. Toast vào bằng keyframe, ra bằng chuyển tiếp trên lớp `toast--dong`, các
// toast còn lại dồn chỗ bằng FLIP — hoạt cảnh do MÃ chạy (`element.animate`), không bắn `animationstart`, nên bộ ghi bọc
// `Element.prototype.animate` (chung.ts) để thấy lời gọi.
import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import {
  CHAY_CHUYEN_DONG,
  choHoatCanh,
  docMaTran,
  docMs,
  ghi,
  moTrangChuyenDong,
  tomTat,
  xoaGhi,
} from './chung';

test.use(CHAY_CHUYEN_DONG);

const TOAST = '[data-toast-id]';

/** Hiện bốn toast và chờ chúng vào xong. */
async function hienBon(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Hiện bốn toast' }).click();
  await expect(page.locator(TOAST)).toHaveCount(4);
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName === 'toast-vao').length), {
      message: 'chờ chiều vào của bốn toast xong',
    })
    .toBe(0);
}

test.describe('toast — chiều vào', () => {
  test('bốn toast vào: mỗi toast chạy toast-vao đúng thời lượng token, giữa chừng mờ và còn lệch sang phải, không inert', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'toast');
    await xoaGhi(page);

    await page.getByRole('button', { name: 'Hiện bốn toast' }).click();

    await choHoatCanh(page, 'toast-vao', TOAST);
    await expect(page.locator(TOAST)).toHaveCount(4);
    const vao = (await ghi(page, TOAST)).filter((b) => b.loai === 'animation' && b.ten === 'toast-vao');
    expect(vao, tomTat(vao)).toHaveLength(4);
    const thoiLuong = await docMs(page, '--core-motion-duration-toast-enter');
    for (const b of vao) {
      expect(b.thoiLuong, `toast ${b.toastId}`).toBe(thoiLuong);
      expect(b.giua!.opacity, `toast ${b.toastId} giữa chừng phải đang mờ`).toBeLessThan(0.9);
      const m = docMaTran(b.giua!.transform);
      expect(m.x, `toast ${b.toastId} giữa chừng phải còn lệch sang phải`).toBeGreaterThan(0);
      expect(m.y, 'toast chỉ trượt ngang').toBe(0);
      expect(b.inert, 'toast đang vào nhận tương tác ngay').toBe(false);
    }
  });
});

test.describe('toast — chiều ra và dồn chỗ', () => {
  test('bấm một toast: toast đó mang inert lúc chuyển tiếp ra chạy, đúng thời lượng token, rồi rời DOM', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'toast');
    await hienBon(page);
    const toast = page.locator(TOAST).nth(1);
    const id = (await toast.getAttribute('data-toast-id'))!;
    // Đối chứng trước khi bấm: chưa ra, chưa inert.
    await expect(toast).not.toHaveClass(/toast--dong/);
    expect(await toast.evaluate((e) => e.hasAttribute('inert'))).toBe(false);
    await xoaGhi(page);

    await toast.locator('.toast__chu').click();

    await expect(page.locator(`[data-toast-id="${id}"]`)).toHaveCount(0);
    const ds = await ghi(page);
    const ra = ds.filter(
      (b) => b.loai === 'transition' && b.su === 'run' && b.toastId === id && b.moTa.includes('toast--dong'),
    );
    expect(ra.map((b) => b.ten).sort(), `chuyển tiếp ra: ${tomTat(ds)}`).toEqual(['opacity', 'transform']);
    for (const b of ra) {
      expect(b.thoiLuong).toBe(await docMs(page, '--core-motion-duration-toast-exit'));
      expect(b.inert, `chuyển tiếp ${b.ten} của toast đang ra chạy khi toast đã inert`).toBe(true);
    }
    await expect(page.locator(TOAST), 'ba toast còn lại').toHaveCount(3);
  });

  test('một toast ra thì các toast còn lại dồn chỗ bằng FLIP trên transform đúng thời lượng token; toast đang ra không dồn', async ({
    page,
    apiGia,
  }) => {
    await moTrangChuyenDong(page, apiGia, 'toast');
    await hienBon(page);
    const toast = page.locator(TOAST).nth(1);
    const id = (await toast.getAttribute('data-toast-id'))!;
    // Đối chứng: sau khi bốn toast vào xong và xoá bản ghi, chưa có lời gọi animate nào — mọi lời gọi sau là do toast ra.
    await xoaGhi(page);
    expect((await ghi(page)).filter((b) => b.loai === 'animate')).toHaveLength(0);

    await toast.locator('.toast__chu').click();

    await expect(page.locator(`[data-toast-id="${id}"]`)).toHaveCount(0);
    const ds = await ghi(page);
    const don = ds.filter((b) => b.loai === 'animate');
    expect(don.length, `phải có toast dồn chỗ: ${tomTat(ds)}`).toBeGreaterThan(0);
    for (const b of don) {
      expect(b.ten, 'FLIP chỉ chạy transform').toBe('transform');
      expect(b.thoiLuong).toBe(await docMs(page, '--core-motion-duration-toast-shift'));
      expect(b.toastId, 'toast đang ra không được dồn chỗ').not.toBe(id);
      expect(b.toastId, 'dồn chỗ phải chạy trên một toast').not.toBeNull();
    }
  });
});
