import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import {
  DONG_NHAT_KY,
  danhSachNhatKyCoDuLieu,
  danhSachNhatKyLoiTai,
  danhSachNhatKyRong,
} from '../du-lieu-gia/nhat-ky';
import { QUYEN_QUAN_TRI_DON_VI, meQuanTriDonVi } from '../du-lieu-gia/phien';
import { hopLoi, nutDongHop } from './ca-hop-thong-bao';
import { t } from './dich';

// Ca khói cho docs/Design/Screens/13-nhat-ky-hoat-dong.md (màn chỉ đọc, ADR-0161) và docs/contracts/audit-logs.md §1:
// mở màn, lưới có dòng; `from`, `to` bắt buộc và mã hoá `%2B`; rỗng; lỗi tải có nút "Thử lại". Truy vấn theo vai trò và chữ đọc từ
// vi.json — không lớp CSS.
const DS = '/quan-tri/nhat-ky-hoat-dong';
// Quyền vào màn: `core.audit.read` (nhat-ky-hoat-dong.routes.ts, audit-logs.md §1); bộ quyền quản trị đơn vị mẫu chưa có khoá này.
const kb = [
  ...kichBanQuanTriDonVi(),
  meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, 'core.audit.read'] }),
];

/** Chờ đúng một lần gọi danh sách rồi trả URL thật của nó (đúng như trình duyệt gửi, kể cả mã hoá). */
async function urlLanTaiDau(page: Page, mo: () => Promise<unknown>): Promise<string> {
  const [yeuCau] = await Promise.all([
    page.waitForRequest((r) => r.method() === 'GET' && /\/core\/audit-logs(\?|$)/.test(r.url())),
    mo(),
  ]);
  return yeuCau.url();
}

test.describe('nhật ký hoạt động — ca khói', () => {
  test('có dữ liệu: đúng một h1; lưới liệt kê từng dòng với người làm và nhãn thao tác đã dịch', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNhatKyCoDuLieu());

    await page.goto(DS);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(t('nhatKy.tieuDe'));
    const hang = page.locator('core-data-grid tbody tr[data-row]');
    await expect(hang).toHaveCount(DONG_NHAT_KY.length);
    await expect(hang.first()).toContainText('an.nv');
    await expect(hang.first()).toContainText(t('nhatKy.thaoTac.core.user.lock'));
    await expect(hang.first()).toContainText('Trần Thị Bình');
    // Người làm thuộc đơn vị khác có nhãn riêng (contracts/audit-logs.md `isCrossTenant`).
    await expect(hang.nth(1)).toContainText(t('nhatKy.nguoiLam.donViKhac'));
  });

  test('request danh sách mang from và to (bắt buộc), kèm múi giờ với dấu + mã hoá %2B, sắp mới nhất trước', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNhatKyCoDuLieu());

    const url = await urlLanTaiDau(page, () => page.goto(DS));

    // Múi giờ của e2e là Asia/Ho_Chi_Minh (+07:00, playwright.config.ts) nên dấu + có thật trong cả hai tham số.
    expect(url).toMatch(/[?&]from=[^&]*%2B07/);
    expect(url).toMatch(/[?&]to=[^&]*%2B07/);
    expect(url, 'dấu + để nguyên thì máy chủ đọc thành khoảng trắng').not.toMatch(
      /[?&](from|to)=[^&]*\+/,
    );
    expect(url).toMatch(/[?&]sortDescending=true/);
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
  });

  test('rỗng trong khoảng mặc định: câu "không có hoạt động nào trong N ngày gần nhất", không dòng dữ liệu', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNhatKyRong());

    await page.goto(DS);

    await expect(page.locator('h1')).toHaveText(t('nhatKy.tieuDe'));
    await expect(
      page.getByText(new RegExp(t('nhatKy.trong.tieuDe', { soNgay: '\\d+' }))),
    ).toBeVisible();
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(0);
  });

  test('lỗi tải: hộp lỗi của lớp xuyên suốt, lưới nêu "Không tải được nhật ký hoạt động" kèm nút Thử lại; bấm Thử lại khi máy chủ đã khoẻ thì có dòng', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNhatKyLoiTai());

    await page.goto(DS);

    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    await nutDongHop(hop).click();
    await expect(hop).toHaveCount(0);
    await expect(page.getByText(t('nhatKy.loi.taiThatBai'))).toBeVisible();
    const thuLai = page.getByRole('button', { name: t('chung.thuLai'), exact: true });
    await expect(thuLai).toBeVisible();
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(0);

    apiGia.khaiBao(danhSachNhatKyCoDuLieu());
    await thuLai.click();

    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(
      DONG_NHAT_KY.length,
    );
    await expect(page.getByText(t('nhatKy.loi.taiThatBai'))).toHaveCount(0);
  });
});
