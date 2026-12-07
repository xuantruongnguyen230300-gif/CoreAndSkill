import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { vaoTrungBay } from './ca-trung-bay';

// Chỉ báo chờ lặp dưới giảm chuyển động — luật F63 (docs/RULES-FE.md), docs/quy-uoc/fe-ui-conventions.md §4.5; spec:
// docs/Design/DESIGN.md §7 *Giảm chuyển động*, Components/BusyIndicator.md, Components/Skeleton.md §Giảm chuyển động.
// Phần tử mang `data-core-loop` ra khỏi khối giảm chuyển động toàn cục, nên khi người dùng khai `prefers-reduced-motion:
// reduce` chỉ báo vẫn lặp nhưng CHẬM lại (`--core-motion-loop-duration-reduced`), không đứng yên: vòng quay của nút đang
// tải và vòng quay của `core-busy-indicator`. `core-skeleton` KHÔNG mang dấu — nó tự nói "đang tải" bằng hình — nên rơi
// vào khối toàn cục: một lần, 0,01 ms, tức đứng yên. Đo trên trang trưng bày — chạy ở project `rong-sang`, nơi
// `playwright.config.ts` đặt sẵn `reducedMotion: 'reduce'`. Thời lượng mong đợi đọc từ token qua `docThoiLuong`,
// không chép con số.

// Ca này ĐO chính nhịp hoạt cảnh (thời lượng, số lần lặp) dưới từng chế độ giảm chuyển động, nên KHÔNG nạp tệp style tắt chuyển
// động của lưới (ADR-0173 quyết định 10): tệp đó ép `animation-iteration-count: 1` lên phần tử không mang `data-core-loop` — skeleton —
// nên ca "không giảm chuyển động — skeleton lặp vô hạn" đỏ vì phép đo bị đổi chứ không vì sản phẩm. Chế độ giảm do `emulateMedia` của từng ca đặt.
test.use({ tatChuyenDong: false });

interface HoatAnh {
  readonly ten: string;
  readonly thoiLuong: string;
  readonly lap: string;
  readonly coDau: boolean;
}

const doHoatAnh = (l: Locator): Promise<HoatAnh> =>
  l.evaluate((e) => {
    const cs = getComputedStyle(e);
    return {
      ten: cs.animationName,
      thoiLuong: cs.animationDuration,
      lap: cs.animationIterationCount,
      coDau: !!e.closest('[data-core-loop]'),
    };
  });

/** Thời lượng `animation-duration` mà một token thời lượng cho ra trên trang đang chạy (cùng định dạng computed style). */
const docThoiLuong = (page: Page, token: string): Promise<string> =>
  page.evaluate((t) => {
    const d = document.createElement('div');
    // Mang `data-core-loop` để khối giảm chuyển động toàn cục không ép `0.01ms` lên phần tử dò.
    d.setAttribute('data-core-loop', '');
    d.style.animationDuration = `var(${t})`;
    document.body.appendChild(d);
    try {
      const cs = getComputedStyle(d);
      if (cs.getPropertyValue(t).trim() === '')
        throw new Error(`Token ${t} không có giá trị khai trên phần tử dò`);
      return cs.animationDuration;
    } finally {
      d.remove();
    }
  }, token);

/**
 * Ba chỉ báo của trang: vòng quay nút đang tải, thanh giữ chỗ, vòng quay của lớp phủ bận (bảng tải lại, sau 1 giây —
 * mẫu lớp phủ bận trên bảng tải lại của `#table`).
 */
const chiBao = (page: Page) => ({
  vongQuay: page.locator('#button .core-button__spinner').first(),
  giuCho: page.locator('#skeleton core-skeleton').first(),
  vongBan: page.locator('#table core-busy-indicator[data-shown] .core-busy-indicator__spinner').first(),
});

test.describe('chỉ báo chờ lặp — giảm chuyển động (F63)', () => {
  test('prefers-reduced-motion: reduce — hai vòng quay mang dấu, vẫn lặp vô hạn, chậm lại; skeleton không dấu, đứng yên', async ({
    page,
    apiGia,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await vaoTrungBay(page, apiGia, 'sang');
    const { vongQuay, giuCho, vongBan } = chiBao(page);
    await expect(vongBan).toBeAttached();
    const cham = await docThoiLuong(page, '--core-motion-loop-duration-reduced');
    for (const [ten, l] of [
      ['vòng quay nút', vongQuay],
      ['vòng quay bận', vongBan],
    ] as const) {
      const h = await doHoatAnh(l);
      expect(h.coDau, `${ten}: nằm trong phần tử mang data-core-loop`).toBe(true);
      expect(h.ten, `${ten}: còn hoạt ảnh`).not.toBe('none');
      expect(h.lap, `${ten}: lặp vô hạn, không bị ép về 1 lần`).toBe('infinite');
      expect(h.thoiLuong, `${ten}: chậm lại ở mode giảm`).toBe(cham);
    }
    const sk = await doHoatAnh(giuCho);
    expect(sk.coDau, 'skeleton: không mang data-core-loop (Skeleton.md)').toBe(false);
    expect(sk.lap, 'skeleton: đứng yên — chỉ một lần, không lặp').toBe('1');
    expect(parseFloat(sk.thoiLuong), 'skeleton: thời lượng ~0 (khối toàn cục)').toBeLessThan(0.001);
  });

  test('không giảm chuyển động — vòng quay theo nhịp loop, skeleton theo nhịp pulse, đều lặp vô hạn', async ({
    page,
    apiGia,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await vaoTrungBay(page, apiGia, 'sang');
    const { vongQuay, giuCho, vongBan } = chiBao(page);
    await expect(vongBan).toBeAttached();
    const loop = await docThoiLuong(page, '--core-motion-duration-loop');
    const pulse = await docThoiLuong(page, '--core-motion-duration-pulse');
    for (const [ten, l, thoiLuong] of [
      ['vòng quay nút', vongQuay, loop],
      ['vòng quay bận', vongBan, loop],
      ['skeleton', giuCho, pulse],
    ] as const) {
      const h = await doHoatAnh(l);
      expect(h.lap, `${ten}: lặp vô hạn`).toBe('infinite');
      expect(h.thoiLuong, `${ten}: nhịp thường`).toBe(thoiLuong);
    }
  });
});
