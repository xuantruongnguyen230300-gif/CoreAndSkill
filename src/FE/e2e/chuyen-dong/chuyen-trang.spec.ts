// CA CHUYỂN ĐỘNG — CHUYỂN TRANG (phương án F của ADR-0173, KHÔNG View Transitions): quyết định 5, 10; DESIGN.md §7 hàng *Chuyển trang*.
// Chỉ chiều vào, bằng CSS lúc dựng màn: phần tử chủ của màn trượt lên (`core-trang-truot`), các khối của màn mới mờ vào lần lượt
// (`core-trang-khoi`, bước trễ theo token) CHỈ khi đường dẫn đổi, theo dấu `data-core-khoi-vao` mà dịch vụ đặt rồi gỡ. Cặp đối chứng
// của ba ca "không chạy": ca "chuyển trang" CÓ khối lần lượt — cùng bộ ghi, cùng tên hoạt cảnh, cùng màn đích.
// Chạy trên `/trang-chu` → `/quan-tri/vai-tro` (lối tắt của trang chào Core), project `rong-sang`. Trang chào Core chỉ hiện cho
// tài khoản vận hành chưa vào đơn vị (ADR-0175) — kịch bản `kichBanChaoCore` mang sẵn quyền quản trị để bấm lối tắt vào được màn Vai trò.
import type { Page } from '@playwright/test';

import { kichBanChaoCore, kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { danhSachVaiTroCoDuLieu, danhSachVaiTroTheoTrang } from '../du-lieu-gia/vai-tro';
import type { ApiGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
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

test.use(CHAY_CHUYEN_DONG);

/** Phần tử chủ của màn: anh em đứng sau `<router-outlet>` trong vùng nội dung của khung. */
const CHU_MAN = '.core-app-shell__main > router-outlet ~ *';
const TRUOT = 'core-trang-truot';
const KHOI = 'core-trang-khoi';
const LOI_TAT_VAI_TRO = 'main nav[aria-label="Lối tắt"] a[href="/quan-tri/vai-tro"]';

async function moTrangChu(page: Page, apiGia: ApiGia): Promise<void> {
  await caiGhi(page);
  apiGia.khaiBao(...kichBanChaoCore(), danhSachVaiTroCoDuLieu());
  await page.goto('/trang-chu');
  await expect(page.locator('h1')).toHaveText('Trang chủ');
  await page.waitForLoadState('networkidle');
  await chotHaTang(page, 'that');
  // Lần tải đầu có phần trượt và có thể có chuyển động của skeleton: đợi hết để bản ghi sau chỉ là của lần chuyển trang.
  await page.waitForTimeout(1300);
}

test.describe('chuyển trang — đường dẫn đổi', () => {
  test('khối của màn mới mờ vào lần lượt: bước trễ theo token, đúng thời lượng token; vùng nội dung trượt lên; dấu gỡ sau khi xong', async ({
    page,
    apiGia,
  }) => {
    await moTrangChu(page, apiGia);
    await xoaGhi(page);

    await page.locator(LOI_TAT_VAI_TRO).click();
    await expect(page).toHaveURL(/\/quan-tri\/vai-tro$/);

    await expect
      .poll(async () => (await hoatCanh(page, KHOI)).length, {
        message: 'phải có khối mờ vào lần lượt',
      })
      .toBeGreaterThanOrEqual(2);
    // Dấu đang có mặt trong lúc chạy…
    expect(
      await page.locator('[data-core-khoi-vao]').count(),
      'đang chạy thì khối mang dấu',
    ).toBeGreaterThan(0);
    const buoc = await docMs(page, '--core-motion-stagger-page-block');
    const khoi = await hoatCanh(page, KHOI);
    const doTre = khoi.map((b) => b.doTre!).sort((a, b) => a - b);
    expect(doTre[0], 'khối đầu không trễ').toBe(0);
    expect(
      new Set(doTre).size,
      `phải có ít nhất hai bậc trễ khác nhau: ${doTre.join(',')}`,
    ).toBeGreaterThanOrEqual(2);
    for (const d of doTre) {
      expect(
        Math.abs(d / buoc - Math.round(d / buoc)),
        `độ trễ ${d} phải là bội của bước ${buoc}`,
      ).toBeLessThan(1e-6);
    }
    for (const b of khoi) {
      expect(b.thoiLuong).toBe(await docMs(page, '--core-motion-duration-page-enter'));
      expect(b.giua!.opacity, 'khối giữa chừng phải đang mờ').toBeLessThan(0.9);
    }
    // Vùng nội dung trượt lên bằng transform, KHÔNG mờ (opacity < 1 trên tổ tiên của thẻ kính bị cấm — ADR-0171).
    const truot = (await hoatCanh(page, TRUOT, CHU_MAN))[0];
    expect(truot, `phần tử chủ phải trượt: ${tomTat(await ghi(page))}`).toBeDefined();
    expect(truot!.giua!.opacity, 'phần tử chủ chỉ trượt, không mờ').toBe(1);
    expect(truot!.giua!.transform, 'phần tử chủ giữa chừng phải đang lệch').not.toBe('none');
    // …và gỡ sau khi xong (dài hơn trần 700 ms của một lần dựng màn).
    await expect(page.locator('[data-core-khoi-vao]'), 'dấu phải gỡ sau khi xong').toHaveCount(0, {
      timeout: 4000,
    });
  });

  test('khối chèn vào sau lúc đánh dấu không chạy lại (khối có mặt lúc đổi màn thì có)', async ({
    page,
    apiGia,
  }) => {
    await moTrangChu(page, apiGia);
    await xoaGhi(page);
    await page.locator(LOI_TAT_VAI_TRO).click();
    await expect(page).toHaveURL(/\/quan-tri\/vai-tro$/);
    // Chờ dịch vụ đánh dấu xong (khối có mặt đã mang dấu), RỒI mới chèn một khối mới vào đúng phần tử chủ.
    await expect.poll(() => page.locator('[data-core-khoi-vao]').count()).toBeGreaterThan(0);

    await page.evaluate((chon) => {
      const chu = document.querySelector(chon)!;
      const khoi = document.createElement('div');
      khoi.id = 'khoi-chen-sau';
      khoi.textContent = 'khối chèn sau';
      chu.appendChild(khoi);
    }, CHU_MAN);
    await expect(page.locator('#khoi-chen-sau')).toBeAttached();
    await page.waitForTimeout(800);

    const ds = await ghi(page);
    const cua = ds.filter((b) => b.moTa.startsWith('div#khoi-chen-sau'));
    expect(cua, `khối chèn sau không được chạy hoạt cảnh nào: ${tomTat(ds)}`).toHaveLength(0);
    expect(
      await page.locator('#khoi-chen-sau').evaluate((e) => e.getAnimations().length),
      'khối chèn sau không có hoạt cảnh đang chạy',
    ).toBe(0);
    expect(await page.locator('#khoi-chen-sau').getAttribute('data-core-khoi-vao')).toBeNull();
    // Đối chứng: các khối có mặt lúc đánh dấu CÓ chạy.
    expect((await hoatCanh(page, KHOI)).length, tomTat(ds)).toBeGreaterThanOrEqual(2);
  });
});

test.describe('chuyển trang — lần tải đầu và điều hướng chỉ đổi query', () => {
  test('lần tải đầu (F5, vào thẳng màn): chỉ trượt, không khối lần lượt', async ({
    page,
    apiGia,
  }) => {
    await caiGhi(page);
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroCoDuLieu());

    await page.goto('/quan-tri/vai-tro');

    await expect(page.locator('h1')).toBeVisible();
    await chotHaTang(page, 'that');
    await expect
      .poll(async () => (await hoatCanh(page, TRUOT, CHU_MAN)).length, {
        message: 'đối chứng: lần tải đầu vẫn có phần trượt của phần tử chủ',
      })
      .toBe(1);
    await page.waitForTimeout(1500);
    const ds = await ghi(page);
    expect(
      ds.filter((b) => b.loai === 'animation' && b.ten === KHOI),
      `lần tải đầu không khối lần lượt: ${tomTat(ds)}`,
    ).toHaveLength(0);
    expect(await page.locator('[data-core-khoi-vao]').count()).toBe(0);
  });

  test('đổi trang lưới (chỉ đổi query): không trượt, không khối lần lượt, không hàng lưới hiện lại, không dấu', async ({
    page,
    apiGia,
  }) => {
    await caiGhi(page);
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroTheoTrang());
    await page.goto('/quan-tri/vai-tro');
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await chotHaTang(page, 'that');
    await page.waitForTimeout(1500);
    const dongDau = await page.locator('tbody tr[data-row]').first().innerText();
    // Đối chứng: lần đầu dữ liệu về thì hàng lưới CÓ hiện lần lượt — nên "đổi trang không hiện lần lượt" bên dưới không phải do bộ ghi rỗng.
    expect(
      (await hoatCanh(page, 'core-luoi-hang-vao')).length,
      'lần đầu hàng lưới phải hiện lần lượt',
    ).toBeGreaterThan(0);
    await xoaGhi(page);

    await page.locator('core-pagination button[data-key="next"]').click();

    // Đối chứng: lần đổi query thật sự xảy ra và dữ liệu thật sự đổi — ca không rỗng.
    await expect(page).toHaveURL(/[?&]page=2\b/);
    await expect
      .poll(() => page.locator('tbody tr[data-row]').first().innerText(), {
        message: 'dữ liệu trang 2 phải về',
      })
      .not.toBe(dongDau);
    await page.waitForTimeout(1200);
    const ds = await ghi(page);
    for (const ten of [TRUOT, KHOI, 'core-luoi-hang-vao']) {
      expect(
        ds.filter((b) => b.loai === 'animation' && b.ten === ten),
        `đổi query không chạy ${ten}: ${tomTat(ds)}`,
      ).toHaveLength(0);
    }
    expect(await page.locator('[data-core-khoi-vao]').count()).toBe(0);
  });
});

test.describe('chuyển trang — cú bấm ngay sau khi đổi màn', () => {
  // Lượt 2026-11-26 trên View Transitions cho thấy cú bấm bị nuốt (đích là `html`) khoảng 250–450 ms sau đổi màn; người dùng
  // chọn phương án F. Ca giữ để bắt tái phát khi có người đưa lại cơ chế chụp ảnh trang. Bấm bằng `page.mouse` — KHÔNG
  // `locator.click()`: hành động của Playwright chờ phần tử "nhận được sự kiện" rồi mới bấm, che đúng lỗi này.
  for (const tre of [0, 250, 450]) {
    test(`bấm vào một nút của màn mới ${tre} ms sau khi URL đổi: sự kiện tới đúng nút, không tới html`, async ({
      page,
      apiGia,
    }) => {
      await moTrangChu(page, apiGia);
      await page.evaluate(() => {
        const w = window as unknown as { __bam: string[] };
        w.__bam = [];
        document.addEventListener(
          'click',
          (e) => {
            const t = e.target as Element;
            w.__bam.push(t.localName + (t.closest('main') ? '@main' : ''));
          },
          true,
        );
      });
      await page.locator(LOI_TAT_VAI_TRO).click();
      await page.waitForURL(/\/quan-tri\/vai-tro$/);
      if (tre > 0) await page.waitForTimeout(tre);
      // Nút đầu tiên còn bấm được trong vùng nội dung của màn mới. Đối chứng: nút có thật và có hộp — ca không bấm vào khoảng trống.
      const nut = page.locator('main button:not([disabled])').first();
      await expect(nut).toBeAttached();
      const hop = await nut.boundingBox();
      expect(hop, 'màn mới phải có nút để bấm').not.toBeNull();

      await page.mouse.click(hop!.x + hop!.width / 2, hop!.y + hop!.height / 2);

      const bam = await page.evaluate(() => (window as unknown as { __bam: string[] }).__bam);
      expect(bam.length, 'cú bấm phải tới tài liệu').toBeGreaterThan(0);
      expect(bam.at(-1), `đích của cú bấm: ${bam.join(', ')}`).toMatch(
        /^(button|svg|path|span|core-icon)@main$/,
      );
    });
  }
});
