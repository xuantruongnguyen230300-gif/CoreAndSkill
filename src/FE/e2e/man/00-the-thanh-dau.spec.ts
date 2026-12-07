import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { cheDoXemChuaLuu } from '../du-lieu-gia/che-do-xem';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import {
  chiTietNguoiDungMau,
  danhSachNguoiDungCoDuLieu,
  ID_NGUOI_DUNG_MAU,
} from '../du-lieu-gia/nguoi-dung';
import { meQuanTriDonVi, QUYEN_QUAN_TRI_DON_VI } from '../du-lieu-gia/phien';
import { docDo } from '../ha-tang/lop-a/chung';
import { HANG_CHINH } from './ca-dau-trang';
import { t } from './dich';

// Thẻ thanh đầu — ADR-0172 quyết định 6, 7; docs/Design/Components/AppShell.md mục *Thẻ thanh đầu*. Đo ở màn Người dùng của
// Core (danh sách và chi tiết): từ 600px hàng chính của `core-page-header` cấp 1 nằm trong thẻ của thanh đầu, dưới 600px nằm
// tại chỗ trong `<main>`. Số đo đọc từ token trên trang (luật D30), không chép con số. Chạy ở project `rong-sang` (không
// mang thẻ khoảng QC3): tự đặt khổ bằng `setViewportSize`.
const kb = [...kichBanQuanTriDonVi(), cheDoXemChuaLuu('core.users')];
const DS = '/quan-tri/nguoi-dung';
const CHI_TIET = `${DS}/${ID_NGUOI_DUNG_MAU}`;
/** Bề rộng ngay dưới và ngay trên ngưỡng 600px (`$bp-sm`) của khung. */
const KHO_HEP = 599;
const KHO_RONG = 600;
const CAO = 800;
/** Dung sai làm tròn của phép đo bố cục: nửa điểm ảnh. */
const DUNG_SAI = 0.5;

const thanhDau = (page: Page): Locator => page.locator('core-topbar');
const the = (page: Page): Locator => page.locator('core-topbar .core-topbar__the');
const hangTrenThe = (page: Page): Locator => the(page).locator(HANG_CHINH);
const hangTrongMain = (page: Page): Locator => page.locator(`main ${HANG_CHINH}`);
const nutSua = (page: Page): Locator =>
  page.locator(HANG_CHINH).getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true });

async function moDanhSach(page: Page, rong: number): Promise<void> {
  await page.setViewportSize({ width: rong, height: CAO });
  await page.goto(DS);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
}

async function moChiTiet(page: Page, rong: number): Promise<void> {
  await page.setViewportSize({ width: rong, height: CAO });
  await page.goto(CHI_TIET);
  await expect(page.locator('h1')).toBeVisible();
}

test.describe('thẻ thanh đầu — từ 600px: hình của thanh đầu và thẻ', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau()),
  );

  for (const rong of [1280, 800]) {
    test(`${rong}px (${rong >= 1100 ? 'dải đầy đủ' : 'dải icon'}): thanh đầu cao đúng token, thẻ cao bằng thanh trừ khe trên và đáy thẻ là đáy thanh`, async ({
      page,
    }) => {
      await moDanhSach(page, rong);
      const cao = await docDo(page, 'var(--core-layout-header-height)');
      const khe = await docDo(page, 'var(--core-space-section-md)');
      const thanh = (await thanhDau(page).boundingBox())!;
      const khungThe = (await the(page).boundingBox())!;
      expect(thanh.height, 'thanh đầu cao đúng --core-layout-header-height').toBeCloseTo(cao, 0);
      expect(khungThe.height, 'thẻ = thanh đầu trừ khe trên').toBeCloseTo(cao - khe, 0);
      expect(khungThe.y - thanh.y, 'khe trên của thẻ').toBeCloseTo(khe, 0);
      expect(Math.abs(khungThe.y + khungThe.height - (thanh.y + thanh.height))).toBeLessThanOrEqual(
        1,
      );
    });

    test(`${rong}px: mép trái và mép phải của thẻ thẳng mép khung lưới bên dưới`, async ({
      page,
    }) => {
      await moDanhSach(page, rong);
      const khungThe = (await the(page).boundingBox())!;
      const luoi = (await page.locator('core-data-grid').boundingBox())!;
      expect(Math.abs(khungThe.x - luoi.x), 'mép trái thẻ ↔ mép trái lưới').toBeLessThanOrEqual(
        DUNG_SAI,
      );
      expect(
        Math.abs(khungThe.x + khungThe.width - (luoi.x + luoi.width)),
        'mép phải thẻ ↔ mép phải lưới',
      ).toBeLessThanOrEqual(DUNG_SAI);
    });
  }

  test('1280px: hàng chính nằm trong thẻ của thanh đầu, không còn trong <main>', async ({
    page,
  }) => {
    await moDanhSach(page, 1280);
    await expect(hangTrenThe(page)).toHaveCount(1);
    await expect(hangTrongMain(page)).toHaveCount(0);
    // Phần tử chủ vẫn ở <main> (neo của đường dẫn và nội dung mặc định, ADR-0172 quyết định 2).
    await expect(page.locator('main core-page-header')).toHaveCount(1);
  });
});

test.describe('thẻ thanh đầu — thanh công cụ của lưới giữ một chiều cao ở cả hai chế độ', () => {
  const QUYEN_XOA = 'core.user.delete';
  const oChon = (page: Page, i: number): Locator =>
    page.locator('core-data-grid tbody tr[data-row]').nth(i).locator('td.o-chon input');

  test.beforeEach(({ apiGia }) => {
    apiGia.khaiBao(
      ...kb,
      meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, QUYEN_XOA] }),
      danhSachNguoiDungCoDuLieu(),
    );
  });

  test('chế độ thường: thanh công cụ cao đúng --core-layout-toolbar-height', async ({ page }) => {
    await moDanhSach(page, 1280);
    const cao = await docDo(page, 'var(--core-layout-toolbar-height)');
    const thanh = (await page.locator('core-data-grid > core-toolbar').boundingBox())!;
    expect(thanh.height).toBeCloseTo(cao, 0);
  });

  test('chế độ chọn (đã chọn dòng): thanh công cụ vẫn cao đúng --core-layout-toolbar-height', async ({
    page,
  }) => {
    await moDanhSach(page, 1280);
    const cao = await docDo(page, 'var(--core-layout-toolbar-height)');
    await oChon(page, 0).check();
    const thanh = page.locator('core-data-grid > core-toolbar');
    // Chờ thanh sang chế độ chọn rồi mới đo — đo trước đó là đo lại chế độ thường.
    await expect(thanh.locator('[data-role="clear-selection"]')).toBeVisible();
    expect((await thanh.boundingBox())!.height).toBeCloseTo(cao, 0);
  });
});

test.describe('thẻ thanh đầu — <h1> duy nhất đổi chỗ theo khổ', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau()),
  );

  test('từ 600px: đúng một <h1> toàn trang, nằm trong <header> của khung, không có <h1> trong <main>', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_RONG);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('banner').locator('h1')).toHaveCount(1);
    await expect(page.locator('main h1')).toHaveCount(0);
  });

  test('dưới 600px: đúng một <h1> toàn trang, nằm trong <main>, <header> không mang <h1> và hàng chính vẽ tại chỗ', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_HEP);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.getByRole('banner').locator('h1')).toHaveCount(0);
    await expect(hangTrongMain(page)).toHaveCount(1);
    await expect(hangTrenThe(page)).toHaveCount(0);
    // Tại chỗ: hàng chính là con của phần tử chủ, nằm sau đường dẫn.
    await expect(page.locator(`main core-page-header ${HANG_CHINH}`)).toHaveCount(1);
  });

  test('đường dẫn luôn ở <main>, ở cả hai khổ; hàng chính không chứa đường dẫn', async ({
    page,
  }) => {
    for (const rong of [KHO_RONG, KHO_HEP]) {
      await moChiTiet(page, rong);
      await expect(page.locator('main core-page-header core-breadcrumb'), `${rong}px`).toHaveCount(
        1,
      );
      await expect(page.locator(`${HANG_CHINH} core-breadcrumb`), `${rong}px`).toHaveCount(0);
    }
  });

  test('từ 600px: trên màn danh sách (không đường dẫn) <h1> cũng ở <header>', async ({ page }) => {
    await moDanhSach(page, KHO_RONG);
    await expect(page.getByRole('banner').locator('h1')).toHaveCount(1);
    await expect(page.locator('main h1')).toHaveCount(0);
  });
});

test.describe('thẻ thanh đầu — nút quay lại `[corePageBack]` sau khi dời', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau()),
  );

  test('từ 600px: nút quay lại nằm trong thẻ thanh đầu và routerLink=".." vẫn ra danh sách', async ({
    page,
  }) => {
    await moChiTiet(page, 1280);
    const quayLai = the(page).getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') });
    await expect(quayLai).toHaveCount(1);
    await expect(quayLai).toHaveAttribute('href', DS);
    await quayLai.click();
    await expect(page).toHaveURL(new RegExp(`${DS}$`));
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.tieuDe'));
  });

  test('dưới 600px: nút quay lại ở <main> và routerLink=".." cho cùng đích', async ({ page }) => {
    await moChiTiet(page, KHO_HEP);
    const quayLai = page
      .locator('main')
      .getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') });
    await expect(quayLai).toHaveCount(1);
    await expect(quayLai).toHaveAttribute('href', DS);
  });

  test('đổi tuyến từ chi tiết về danh sách: thanh đầu chỉ còn đúng một hàng chính, của màn danh sách', async ({
    page,
  }) => {
    await moChiTiet(page, 1280);
    await expect(nutSua(page)).toBeVisible();
    await the(page)
      .getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') })
      .click();
    await expect(page).toHaveURL(new RegExp(`${DS}$`));
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.tieuDe'));
    await expect(hangTrenThe(page)).toHaveCount(1);
    await expect(nutSua(page)).toHaveCount(0);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});

test.describe('thẻ thanh đầu — đổi khổ qua 600px, hai chiều', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau()),
  );

  test('rộng → hẹp: hàng chính dời từ thẻ về <main>, nút hành động còn đúng một bản, routerLink của nút quay lại giữ nguyên', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_RONG);
    await expect(hangTrenThe(page)).toHaveCount(1);
    await page.setViewportSize({ width: KHO_HEP, height: CAO });
    await expect(hangTrongMain(page)).toHaveCount(1);
    await expect(hangTrenThe(page)).toHaveCount(0);
    await expect(page.locator(HANG_CHINH)).toHaveCount(1);
    await expect(nutSua(page)).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(
      page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') }),
    ).toHaveAttribute('href', DS);
  });

  test('hẹp → rộng: hàng chính dời từ <main> lên thẻ, nút hành động còn đúng một bản, <h1> sang <header>', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_HEP);
    await expect(hangTrongMain(page)).toHaveCount(1);
    await page.setViewportSize({ width: KHO_RONG, height: CAO });
    await expect(hangTrenThe(page)).toHaveCount(1);
    await expect(hangTrongMain(page)).toHaveCount(0);
    await expect(page.locator(HANG_CHINH)).toHaveCount(1);
    await expect(nutSua(page)).toHaveCount(1);
    await expect(page.getByRole('banner').locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('dời là chèn lại CHÍNH phần tử cũ, không dựng bản mới: nút "Sửa" giữ nguyên thể hiện DOM qua cả hai chiều', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_RONG);
    await nutNhanDau(nutSua(page));
    await page.setViewportSize({ width: KHO_HEP, height: CAO });
    await expect(hangTrongMain(page)).toHaveCount(1);
    await expect(nutSua(page)).toHaveAttribute('data-e2e-dau', '1');
    await page.setViewportSize({ width: KHO_RONG, height: CAO });
    await expect(hangTrenThe(page)).toHaveCount(1);
    await expect(nutSua(page)).toHaveAttribute('data-e2e-dau', '1');
  });

  test('focus đang ở nút "Sửa" trong hàng chính: giữ trên đúng phần tử đó sau khi dời, rộng → hẹp', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_RONG);
    await nutNhanDau(nutSua(page));
    await nutSua(page).focus();
    await expect(nutSua(page)).toBeFocused();
    await page.setViewportSize({ width: KHO_HEP, height: CAO });
    await expect(hangTrongMain(page)).toHaveCount(1);
    await expect(nutSua(page)).toBeFocused();
    await expect(nutSua(page)).toHaveAttribute('data-e2e-dau', '1');
  });

  test('focus đang ở nút "Sửa" trong hàng chính: giữ trên đúng phần tử đó sau khi dời, hẹp → rộng', async ({
    page,
  }) => {
    await moChiTiet(page, KHO_HEP);
    await nutNhanDau(nutSua(page));
    await nutSua(page).focus();
    await expect(nutSua(page)).toBeFocused();
    await page.setViewportSize({ width: KHO_RONG, height: CAO });
    await expect(hangTrenThe(page)).toHaveCount(1);
    await expect(nutSua(page)).toBeFocused();
    await expect(nutSua(page)).toHaveAttribute('data-e2e-dau', '1');
  });

  test('nút "Sửa" vẫn bấm được sau khi dời (mở hộp Sửa) ở cả hai khổ', async ({ page }) => {
    await moChiTiet(page, KHO_RONG);
    await page.setViewportSize({ width: KHO_HEP, height: CAO });
    await expect(hangTrongMain(page)).toHaveCount(1);
    await nutSua(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});

/** Gắn dấu lên chính nút để biết sau này còn là nút đó hay một bản dựng lại. */
async function nutNhanDau(nut: Locator): Promise<void> {
  await nut.evaluate((e) => e.setAttribute('data-e2e-dau', '1'));
}
