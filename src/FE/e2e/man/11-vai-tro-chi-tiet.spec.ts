import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { thatBai } from '../ha-tang/envelope';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { danhSachNguoiDungCoDuLieu } from '../du-lieu-gia/nguoi-dung';
import { QUYEN_QUAN_TRI_DON_VI, meQuanTriDonVi } from '../du-lieu-gia/phien';
import {
  SO_THAO_TAC_DANH_MUC,
  VERSION_SAU_KHI_LUU,
  luuQuyenThanhCong,
  quyenVaiTroThuong,
} from '../du-lieu-gia/quyen-vai-tro';
import {
  ID_VAI_TRO_THUONG,
  chiTietVaiTroKhongTimThay,
  chiTietVaiTroThuong,
  danhSachVaiTroCoDuLieu,
  versionVaiTro,
} from '../du-lieu-gia/vai-tro';
import { t } from './dich';

// Trang Chi tiết vai trò (docs/Design/Screens/11-vai-tro.md mục *Chi tiết vai trò*; ADR-0159) — thay màn Ma trận phân quyền chung
// đã gỡ. Ba phần Thông tin · Quyền · Người dùng; bảng quyền Màn hình × Thao tác; thanh chân "Có thay đổi chưa lưu"
// [Huỷ thay đổi] [Lưu quyền]. Truy vấn theo vai trò ARIA và chữ đọc từ vi.json — không lớp CSS, không ghim kiểu toast (đang chờ
// người dùng chọn lại): thông báo thành công chỉ kiểm theo chữ.
//
// Vai trò mẫu "Nhân viên" (du-lieu-gia/quyen-vai-tro.ts): chỉ có *Xem* của màn Vai trò; màn Người dùng chưa có ô nào.
const TEN_VAI_TRO = 'Nhân viên';
const CHI_TIET = `/quan-tri/vai-tro/${ID_VAI_TRO_THUONG}`;
const kb = kichBanQuanTriDonVi();
const caTrang = () => [
  ...kb,
  chiTietVaiTroThuong(),
  quyenVaiTroThuong(),
  danhSachNguoiDungCoDuLieu(),
];

/** Ô tick của bảng quyền: tên truy cập là "<thao tác> — <màn hình>" (`chung.bangDanhDau.nhanO`). */
const oQuyen = (page: Page, thaoTac: string, manHinh: string): Locator =>
  page.getByRole('checkbox', {
    name: t('chung.bangDanhDau.nhanO', {
      cot: t(`permission.action.${thaoTac}`),
      hang: t(`resource.${manHinh}`),
    }),
    exact: true,
  });

const nutLuu = (page: Page): Locator =>
  page.getByRole('button', { name: t('vaiTro.quyen.luu'), exact: true });
const nutHuy = (page: Page): Locator =>
  page.getByRole('button', { name: t('vaiTro.quyen.huyThayDoi'), exact: true });
const thanhTrangThai = (page: Page): Locator => page.getByText(t('vaiTro.quyen.coThayDoi'));

async function vaoChiTiet(page: Page): Promise<void> {
  await page.goto(CHI_TIET);
  await expect(page.locator('h1')).toHaveText(TEN_VAI_TRO);
  await expect(oQuyen(page, 'read', 'core.role')).toBeVisible();
}

test.describe('vai trò — chi tiết — vào trang và ba phần', () => {
  test('bấm tên vai trò ở danh sách → sang trang chi tiết của vai trò đó', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...caTrang(), danhSachVaiTroCoDuLieu());
    await page.goto('/quan-tri/vai-tro');

    await page.getByRole('link', { name: TEN_VAI_TRO, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`/quan-tri/vai-tro/${ID_VAI_TRO_THUONG}$`));
    await expect(page.locator('h1')).toHaveText(TEN_VAI_TRO);
  });

  test('có đủ ba phần Thông tin · Quyền · Người dùng; bảng quyền có tên theo vai trò và hai màn Core', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...caTrang());
    await vaoChiTiet(page);

    for (const phan of ['phanThongTin', 'phanQuyen', 'phanNguoiDung']) {
      await expect(
        page.getByText(t(`vaiTro.chiTiet.${phan}`), { exact: true }).first(),
      ).toBeVisible();
    }
    const bang = page.getByRole('table', {
      name: t('vaiTro.quyen.nhanBang', { ten: TEN_VAI_TRO }),
    });
    await expect(bang).toBeVisible();
    await expect(bang.getByRole('rowheader', { name: t('resource.core.user') })).toBeVisible();
    await expect(bang.getByRole('rowheader', { name: t('resource.core.role') })).toBeVisible();
  });

  test('chưa đổi gì: không thanh "Có thay đổi chưa lưu"; Huỷ thay đổi và Lưu quyền đều khoá', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...caTrang());
    await vaoChiTiet(page);

    await expect(thanhTrangThai(page)).toHaveCount(0);
    await expect(nutHuy(page)).toBeDisabled();
    await expect(nutLuu(page)).toBeDisabled();
  });

  test('quyền đang cấp hiện đã tick, quyền chưa cấp hiện chưa tick', async ({ page, apiGia }) => {
    apiGia.khaiBao(...caTrang());
    await vaoChiTiet(page);

    await expect(oQuyen(page, 'read', 'core.role')).toBeChecked();
    await expect(oQuyen(page, 'read', 'core.user')).not.toBeChecked();
    await expect(oQuyen(page, 'update', 'core.user')).not.toBeChecked();
  });

  test('vai trò không có (404): câu "không tìm thấy" và đường về danh sách, không bảng quyền', async ({
    page,
    apiGia,
  }) => {
    const id = '0192f3c2-1111-7000-8000-00000000ffff';
    apiGia.khaiBao(
      ...kb,
      chiTietVaiTroKhongTimThay(id),
      {
        phuongThuc: 'GET',
        duongDan: `/core/roles/${id}/permissions`,
        phanHoi: thatBai('CORE.ROLE.NOT_FOUND', { type: 'NotFound', status: 404 }),
        loiCoChuY: true,
      },
      danhSachNguoiDungCoDuLieu(),
    );

    await page.goto(`/quan-tri/vai-tro/${id}`);

    await expect(page.getByText(t('vaiTro.chiTiet.khongTimThay'))).toBeVisible();
    await expect(page.getByRole('link', { name: t('vaiTro.chiTiet.veDanhSach') })).toBeVisible();
    await expect(page.getByRole('checkbox')).toHaveCount(0);
  });
});

test.describe('vai trò — chi tiết — sửa bảng quyền', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...caTrang()));

  test('tick một ô → hiện thanh "Có thay đổi chưa lưu", Huỷ thay đổi và Lưu quyền mở', async ({
    page,
  }) => {
    await vaoChiTiet(page);

    await oQuyen(page, 'update', 'core.user').check();

    await expect(thanhTrangThai(page)).toBeVisible();
    await expect(nutHuy(page)).toBeEnabled();
    await expect(nutLuu(page)).toBeEnabled();
  });

  test('tick một thao tác khác Xem khi màn chưa có Xem → Xem của màn đó tự được tick', async ({
    page,
  }) => {
    await vaoChiTiet(page);
    await expect(oQuyen(page, 'read', 'core.user')).not.toBeChecked();

    await oQuyen(page, 'update', 'core.user').check();

    await expect(oQuyen(page, 'read', 'core.user')).toBeChecked();
  });

  test('bỏ Xem của một màn → mọi ô của màn đó tự bỏ', async ({ page }) => {
    await vaoChiTiet(page);
    await oQuyen(page, 'update', 'core.user').check();
    await expect(oQuyen(page, 'read', 'core.user')).toBeChecked();

    await oQuyen(page, 'read', 'core.user').uncheck();

    await expect(oQuyen(page, 'update', 'core.user')).not.toBeChecked();
    await expect(oQuyen(page, 'read', 'core.user')).not.toBeChecked();
  });

  test('Huỷ thay đổi: ô về như lúc tải, thanh "Có thay đổi chưa lưu" biến mất, hai nút khoá lại', async ({
    page,
  }) => {
    await vaoChiTiet(page);
    await oQuyen(page, 'update', 'core.user').check();
    await expect(thanhTrangThai(page)).toBeVisible();

    await nutHuy(page).click();

    await expect(oQuyen(page, 'update', 'core.user')).not.toBeChecked();
    await expect(oQuyen(page, 'read', 'core.user')).not.toBeChecked();
    await expect(thanhTrangThai(page)).toHaveCount(0);
    await expect(nutLuu(page)).toBeDisabled();
  });

  test('Lưu quyền (chỉ thêm quyền): PUT mang version của lần đọc và PHỦ ĐỦ danh mục; xong thì hết thanh, có thông báo thành công', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(luuQuyenThanhCong());
    await vaoChiTiet(page);
    await oQuyen(page, 'update', 'core.user').check();

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'PUT' && r.url().endsWith('/permissions')),
      nutLuu(page).click(),
    ]);

    const noiDung = yeuCau.postDataJSON() as {
      version: string;
      entries: { permissionId: string; granted: boolean }[];
    };
    expect(noiDung.version).toBe(versionVaiTro(1));
    expect(noiDung.entries, 'PUT phủ đủ mọi khoá cấp được (permissions.md §3 luật 3)').toHaveLength(
      SO_THAO_TAC_DANH_MUC,
    );
    // Tick Sửa tự tick Xem: hai quyền mới cộng một quyền đang có (xem Vai trò) = ba ô granted.
    expect(noiDung.entries.filter((e) => e.granted)).toHaveLength(3);
    await expect(
      page.getByText(t('vaiTro.thongBao.luuQuyenThanhCong', { ten: TEN_VAI_TRO })),
    ).toBeVisible();
    await expect(thanhTrangThai(page)).toHaveCount(0);
    await expect(oQuyen(page, 'update', 'core.user')).toBeChecked();
  });

  test('Lưu quyền gỡ quyền đã cấp: hộp xác nhận nêu số quyền bị gỡ; "Lưu và gỡ quyền" mới gửi PUT', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(luuQuyenThanhCong());
    await vaoChiTiet(page);
    await oQuyen(page, 'read', 'core.role').uncheck();
    const guiPut: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'PUT') guiPut.push(r.url());
    });

    await nutLuu(page).click();

    const hop = page.getByRole('alertdialog');
    await expect(hop).toContainText(t('vaiTro.quyen.xacNhanGo.tieuDe', { soLuong: 1 }));
    expect(guiPut, 'chưa xác nhận thì chưa gửi').toEqual([]);

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'PUT' && r.url().endsWith('/permissions')),
      hop.getByRole('button', { name: t('vaiTro.quyen.xacNhanGo.xacNhan'), exact: true }).click(),
    ]);

    const noiDung = yeuCau.postDataJSON() as { entries: { granted: boolean }[] };
    expect(
      noiDung.entries.filter((e) => e.granted),
      'không còn quyền nào',
    ).toHaveLength(0);
    await expect(thanhTrangThai(page)).toHaveCount(0);
  });

  test('Lưu quyền gỡ quyền rồi bấm Huỷ ở hộp xác nhận: không gửi PUT, thay đổi còn nguyên', async ({
    page,
  }) => {
    await vaoChiTiet(page);
    await oQuyen(page, 'read', 'core.role').uncheck();
    const guiPut: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'PUT') guiPut.push(r.url());
    });

    await nutLuu(page).click();
    const hop = page.getByRole('alertdialog');
    await expect(hop).toContainText(t('vaiTro.quyen.xacNhanGo.tieuDe', { soLuong: 1 }));
    await hop.getByRole('button', { name: t('chung.huy'), exact: true }).click();

    await expect(hop).toHaveCount(0);
    expect(guiPut).toEqual([]);
    await expect(thanhTrangThai(page)).toBeVisible();
    await expect(oQuyen(page, 'read', 'core.role')).not.toBeChecked();
  });

  test('lưu xong rồi sửa tiếp: lần lưu sau gửi version MỚI do PUT trả, không phải version của lần đọc đầu', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(luuQuyenThanhCong());
    await vaoChiTiet(page);
    await oQuyen(page, 'update', 'core.user').check();
    await Promise.all([page.waitForRequest((r) => r.method() === 'PUT'), nutLuu(page).click()]);
    await expect(thanhTrangThai(page)).toHaveCount(0);

    await oQuyen(page, 'delete', 'core.user').check();
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'PUT'),
      nutLuu(page).click(),
    ]);

    expect((yeuCau.postDataJSON() as { version: string }).version).toBe(VERSION_SAU_KHI_LUU);
  });
});

test.describe('vai trò — chi tiết — người chỉ xem (thiếu core.role.grant)', () => {
  test('hiện câu "chế độ chỉ đọc"; ô tick khoá; không thanh chân Huỷ thay đổi / Lưu quyền', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      ...caTrang(),
      meQuanTriDonVi({ permissions: QUYEN_QUAN_TRI_DON_VI.filter((q) => q !== 'core.role.grant') }),
    );

    await vaoChiTiet(page);

    await expect(page.getByText(t('vaiTro.quyen.chiXem'))).toBeVisible();
    await expect(oQuyen(page, 'read', 'core.role')).toHaveAttribute('aria-readonly', 'true');
    await expect(nutLuu(page)).toHaveCount(0);
    await expect(nutHuy(page)).toHaveCount(0);
  });
});
