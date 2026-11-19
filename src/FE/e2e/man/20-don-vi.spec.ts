import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { kichBanVanHanhHeThong } from '../du-lieu-gia/kich-ban';
import {
  danhSachDonViCoDuLieu,
  danhSachDonViLoiTai,
  danhSachDonViNhieuTrang,
  danhSachDonViRong,
  danhSachDonViTimKhongRa,
} from '../du-lieu-gia/don-vi';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { phuDialogTao } from './ca-dialog-tao';
import { t } from './dich';
import { moManDangTai, moManVaoH1, phuManTrongKhung } from './ca-trong-khung';
import {
  kiemChiThanBangCuon,
  kiemCotHanhDongLuonHien,
  kiemDemDuoi,
  kiemDoiTrang,
  kiemFocusLucMo,
  kiemKhoiLien,
  kiemSanVungCuon,
  kiemTaiLanDau,
  kiemThanhCongCuKhongChong,
  kiemVungBaoKetQuaKhiKhongCo,
} from './ca-khoi-danh-sach';

// Ca khói F2 cho docs/Design/Screens/20-don-vi.md — màn của tài khoản vận hành hệ thống.
test.describe('đơn vị (khu hệ thống) — ca khói', () => {
  test('có dữ liệu: vào được, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), danhSachDonViCoDuLieu());
    await vaoVaKiemMotH1(page, '/he-thong/don-vi');
  });

  test('rỗng: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), danhSachDonViRong());
    await vaoVaKiemMotH1(page, '/he-thong/don-vi');
  });

  test('tìm không ra: URL có searchText, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), danhSachDonViTimKhongRa());
    await vaoVaKiemMotH1(page, '/he-thong/don-vi?searchText=khong-co-don-vi-nhu-vay');
  });

  test('lỗi tải có chủ ý: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), danhSachDonViLoiTai());
    await vaoVaKiemMotH1(page, '/he-thong/don-vi');
  });
});

// --- Lưới giao diện, đợt 2 (T3 lượt b của ADR-0117) ----------------------------------------------------------------
// Trạng thái theo mục *Trạng thái* của 20-don-vi.md (khu hệ thống, tài khoản vận hành). CHƯA bật — không có dữ liệu
// giả cho ca POST/PUT/PATCH: các hộp tạo đơn vị, ngưng/bật, khôi phục, tạo quản trị và trạng thái *kiểm tra dữ liệu* trong hộp.
const kb = kichBanVanHanhHeThong();
const DS = '/he-thong/don-vi';

phuManTrongKhung('20-don-vi', [
  {
    ten: 'mặc định (có dữ liệu)',
    macDinh: true,
    mo: moManVaoH1(DS, [...kb, danhSachDonViCoDuLieu()]),
  },
  // Tải lần đầu (Screens/20 §Trạng thái, `loading-first`): lưới giữ hàng giữ chỗ trong vùng cuộn, tiêu đề cột đứng yên —
  // chờ chính hàng giữ chỗ hiện.
  {
    ten: 'đang tải',
    mo: moManDangTai(DS, kb, danhSachDonViCoDuLieu(), {
      khung: 'core-data-grid tbody[data-core-loop] tr',
    }),
  },
  { ten: 'rỗng (chưa có đơn vị)', mo: moManVaoH1(DS, [...kb, danhSachDonViRong()]) },
  {
    ten: 'rỗng (tìm không ra)',
    mo: moManVaoH1(`${DS}?searchText=khong-co-don-vi-nhu-vay`, [...kb, danhSachDonViTimKhongRa()]),
  },
  { ten: 'lỗi tải', mo: moManVaoH1(DS, [...kb, danhSachDonViLoiTai()]) },
]);

// Khối danh sách liền (ListScreen.md §2–§4, DataGrid.md §"Vai cột") — đo trên trình duyệt, project `rong-sang`.
test.describe('đơn vị — danh sách — khối liền và cột hành động', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachDonViCoDuLieu()));

  test('khung lưới liền: Toolbar chứa ô tìm và chế độ xem, PageHeader không nút, ô tìm có trần', async ({
    page,
  }) => {
    await kiemKhoiLien(page, DS);
  });

  test('Toolbar chỉ có hành động có BE: nút chính "Thêm mới"; không Nhập, Xuất, Cài đặt cột, bộ lọc; KHÔNG cột chọn', async ({
    page,
  }) => {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    const thanh = page.locator('core-data-grid core-toolbar');
    await expect(thanh.locator('button[data-role="primary"]')).toBeVisible();
    await expect(
      thanh.locator('[data-role="import"], [data-role="export"], [data-role="overflow"]'),
    ).toHaveCount(0);
    await expect(thanh.locator('core-toolbar-columns, .vung-loc, .vung-chip')).toHaveCount(0);
    await expect(page.locator('core-data-grid thead th.o-chon')).toHaveCount(0);
    await expect(page.locator('core-data-grid tbody input[type="checkbox"]')).toHaveCount(0);
    await expect(page.locator('core-data-grid')).not.toHaveAttribute('data-chon', /.*/);
  });

  test('chỉ thân bảng cuộn', async ({ page }) => {
    await kiemChiThanBangCuon(page, DS);
  });

  test('màn thấp: main cuộn, vùng cuộn giữ sàn', async ({ page }) => {
    await kiemSanVungCuon(page, DS);
  });

  // Toolbar.md *Responsive*: ở mọi bề rộng không phần tử nào của thanh chồng nhau, ô tìm không dưới sàn (kiểm HIG T1).
  test('thanh công cụ ở khổ hẹp (tới 390px): không phần tử nào chồng nhau, ô tìm không dưới sàn', async ({
    page,
  }) => {
    await kiemThanhCongCuKhongChong(page, DS);
  });

  // ListScreen.md §4, LW13: mọi màn danh sách đưa focus vào ô tìm khi mở; mở bằng liên kết mang điều kiện thì vùng cuộn.
  test('focus lúc mở: ô tìm; mở bằng liên kết mang điều kiện: vùng cuộn của lưới', async ({
    page,
  }) => {
    await kiemFocusLucMo(page, DS, `${DS}?searchText=a`);
  });

  // AppShell.md *Kích thước* (đệm dọc): khung lưới cách đáy vùng nội dung một khe; host hộp thoại rỗng không chiếm khe.
  test('đệm dưới của vùng nội dung: khung lưới không chạm đáy, không khe dôi', async ({ page }) => {
    await kiemDemDuoi(page, DS);
  });

  test('cột hành động luôn hiện: ghim phải, chiếm cột, không cần rê chuột, trong thứ tự Tab', async ({
    page,
  }) => {
    await kiemCotHanhDongLuonHien(page, DS);
  });

  // Hàng một dòng (DataGrid.md *Kích thước*): chữ dài cắt "…", đủ chữ nằm trong DOM; dòng thứ sáu của dữ liệu giả có
  // mã và tên dài.
  test('mã và tên dài: ô một dòng, cắt "…", chữ đủ còn trong DOM, hàng không cao hơn hàng thường', async ({
    page,
  }) => {
    await page.goto(DS);
    const hang = page.locator('core-data-grid tbody tr[data-row]');
    await expect(hang.first()).toBeVisible();
    const tenDai = hang.nth(5).locator('td[data-col="name"]');
    await expect(tenDai).toHaveCSS('white-space', 'nowrap');
    await expect(tenDai).toHaveCSS('text-overflow', 'ellipsis');
    const biCat = await tenDai.evaluate((e) => e.scrollWidth > e.clientWidth);
    expect(biCat, 'tên dài hơn ô thì bị cắt').toBe(true);
    await expect(tenDai).toContainText('hạ tầng kỹ thuật đô thị khu vực phía Nam');
    const caoThuong = (await hang.first().boundingBox())!.height;
    const caoDai = (await hang.nth(5).boundingBox())!.height;
    expect(Math.abs(caoDai - caoThuong)).toBeLessThanOrEqual(1);
  });
});

// Tải lần đầu (DataGrid.md bảng *Trạng thái*, `loading-first`): hàng giữ chỗ, `aria-busy` có ngay, khung không dời khi
// dữ liệu về — request danh sách bị giữ, không ngủ chờ.
test.describe('đơn vị — danh sách — tải lần đầu', () => {
  test('loading-first: aria-busy có ngay, hàng giữ chỗ, chưa dòng dữ liệu; dữ liệu về thì khung không dời', async ({
    page,
    apiGia,
  }) => {
    await kiemTaiLanDau(page, apiGia, DS, kb, danhSachDonViCoDuLieu());
  });
});

// Phân trang số (ADR-0152; ListScreen.md §6): `page`, `pageSize` trên URL, mỗi lần đổi một request, Back trở lại.
test.describe('đơn vị — danh sách — phân trang số', () => {
  test('đổi trang, đổi cỡ trang 50, Back — URL và request khớp', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachDonViNhieuTrang());
    await kiemDoiTrang(page, DS, /\/core\/system\/tenants(\?|$)/);
  });

  test('URL mang page=3: tải đúng trang 3, dòng "a–b / N" nêu 41 và 45, nút "Sau" ở biên bị khoá', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachDonViNhieuTrang());
    await page.goto(`${DS}?page=3`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(5);
    await expect(page.locator('core-pagination .khoang')).toContainText('41');
    await expect(page.locator('core-pagination .khoang')).toContainText('45');
    await expect(page.locator('core-pagination button[data-key="next"]')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  test('trang vượt trang cuối (page=9): tới trang cuối có dữ liệu, URL thay bằng page=3', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachDonViNhieuTrang());
    await page.goto(`${DS}?page=9`);
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(5);
    await expect.poll(() => new URL(page.url()).searchParams.get('page')).toBe('3');
    await expect(page.locator('core-data-grid core-empty-state')).toHaveCount(0);
  });

  test('sắp xếp: bấm tiêu đề "Mã đơn vị" → request mang sortBy=code; đang ở trang 2 thì về trang 1', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachDonViNhieuTrang());
    await page.goto(`${DS}?page=2`);
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
    const hoi = page.waitForRequest(
      (r) => r.url().includes('/core/system/tenants') && r.url().includes('sortBy=code'),
    );
    await page.locator('core-data-grid thead th[data-col="code"] button').click();
    const u = new URL((await hoi).url());
    expect(u.searchParams.get('page')).toBe('1');
    await expect(page.locator('core-data-grid thead th[data-col="code"]')).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(new URL(page.url()).searchParams.has('page')).toBe(false);
  });

  test('gõ ô tìm: request mang searchText, URL mang searchText, trang về 1', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachDonViNhieuTrang());
    await page.goto(`${DS}?page=2`);
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
    const hoi = page.waitForRequest(
      (r) => r.url().includes('/core/system/tenants') && r.url().includes('searchText=DV-04'),
    );
    await page.locator('core-data-grid core-toolbar core-search input').fill('DV-04');
    const u = new URL((await hoi).url());
    expect(u.searchParams.get('page')).toBe('1');
    await expect.poll(() => new URL(page.url()).searchParams.get('searchText')).toBe('DV-04');
    // DV-040 … DV-045
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(6);
  });
});

// Vùng báo kết quả của lưới (DataGrid.md *Accessibility*): bộ lọc ra 0 bản ghi → vùng mang câu "không có kết quả".
test.describe('20-don-vi — danh sách — vùng báo kết quả', () => {
  test('lọc ra 0 bản ghi: vùng role=status có câu "không có kết quả", không còn aria-live nào khác', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), danhSachDonViTimKhongRa());
    await kiemVungBaoKetQuaKhiKhongCo(page, '/he-thong/don-vi?searchText=khong-co-don-vi-nhu-vay');
  });
});

// Hộp thoại md "Tạo đơn vị" (Design/Screens/20-don-vi.md mục *Hộp thoại "Tạo đơn vị"*; Components/Dialog.md *Hành vi
// khi người dùng đóng*): modal có tên là tiêu đề, không nút ✕, chân Huỷ rồi nút chính; đóng khi chưa đổi thì đi ngay và
// trả focus về nút mở, khi đã đổi thì hỏi trước; bấm nền không đóng; Enter trong một ô gửi form dù nút chính nằm ngoài
// <form>.
phuDialogTao({
  ten: '20-don-vi — hộp tạo đơn vị — khung, đóng, trả focus, Enter',
  ca: [...kb, danhSachDonViCoDuLieu()],
  moHop: async (page) => {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('donVi.hanhDong.tao'), exact: true }).click();
    await expect(page.locator('input#dv-tao-ma')).toBeFocused();
  },
  oDau: (page) => page.locator('input#dv-tao-ma'),
  nutMo: (page) => page.getByRole('button', { name: t('donVi.hanhDong.tao'), exact: true }),
  moTaNutMo: 'nút "Thêm mới"',
  tieuDe: t('donVi.form.tieuDe'),
  nhanNutChinh: t('donVi.form.xacNhan'),
  idForm: 'hop-tao-don-vi-form',
  giaTriGo: 'SO-Y-TE',
});

// Hộp thoại md "Tạo quản trị mới" (Screens/20-don-vi.md mục *Hộp thoại "Tạo quản trị mới"*): mở từ menu hàng, cùng
// luật đóng như hộp tạo đơn vị; focus về nút ⋯ của hàng đã mở nó.
const TEN_DON_VI_QUAN_TRI = 'Sở Y tế'; // hàng đầu của dữ liệu giả
const nutMenuHang = (page: Page) =>
  page.getByRole('button', { name: t('donVi.menu.moMenu', { ten: TEN_DON_VI_QUAN_TRI }) });
phuDialogTao({
  ten: '20-don-vi — hộp tạo quản trị mới — khung, đóng, trả focus, Enter',
  ca: [...kb, danhSachDonViCoDuLieu()],
  moHop: async (page) => {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await nutMenuHang(page).click();
    await page.getByRole('menuitem', { name: t('donVi.menu.taoQuanTri') }).click();
    await expect(page.locator('input#dv-tq-ten-dang-nhap')).toBeFocused();
  },
  oDau: (page) => page.locator('input#dv-tq-ten-dang-nhap'),
  nutMo: nutMenuHang,
  moTaNutMo: 'nút ⋯ của hàng',
  tieuDe: t('donVi.taoQuanTri.tieuDe', { ten: TEN_DON_VI_QUAN_TRI }),
  nhanNutChinh: t('donVi.taoQuanTri.xacNhan'),
  idForm: 'hop-tao-quan-tri-form',
  giaTriGo: 'quan.tri.moi',
});
