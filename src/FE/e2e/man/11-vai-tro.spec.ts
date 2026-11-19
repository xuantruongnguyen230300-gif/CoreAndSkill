import { readFileSync } from 'node:fs';

import { expect, test } from '../ha-tang/fixture';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import {
  danhSachVaiTroCoDuLieu,
  danhSachVaiTroLoiTai,
  danhSachVaiTroRong,
  danhSachVaiTroTheoTrang,
  danhSachVaiTroTimKhongRa,
} from '../du-lieu-gia/vai-tro';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { moMenuVaKiemConMo } from './ca-lop-noi-neo';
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

// Ca khói F2 cho docs/Design/Screens/11-vai-tro.md.
test.describe('vai trò — ca khói', () => {
  test('có dữ liệu: vào được, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroCoDuLieu());
    await vaoVaKiemMotH1(page, '/quan-tri/vai-tro');
  });

  test('rỗng: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroRong());
    await vaoVaKiemMotH1(page, '/quan-tri/vai-tro');
  });

  test('tìm không ra: URL có searchText, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroTimKhongRa());
    await vaoVaKiemMotH1(page, '/quan-tri/vai-tro?searchText=khong-co-vai-tro-nhu-vay');
  });

  test('lỗi tải có chủ ý: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroLoiTai());
    await vaoVaKiemMotH1(page, '/quan-tri/vai-tro');
  });
});

// --- Lưới giao diện, đợt 2 (T3 lượt b của ADR-0117) ----------------------------------------------------------------
// Trạng thái theo mục *Trạng thái* của 11-vai-tro.md. CHƯA bật — không có dữ liệu giả cho ca POST/PUT: hộp tạo/đổi
// tên, *kiểm tra dữ liệu* trong hộp, xung đột đồng thời 409 và nhánh "Tải lại".
const kb = kichBanQuanTriDonVi();
const DS = '/quan-tri/vai-tro';

phuManTrongKhung('11-vai-tro', [
  {
    ten: 'mặc định (có dữ liệu)',
    macDinh: true,
    mo: moManVaoH1(DS, [...kb, danhSachVaiTroCoDuLieu()]),
  },
  // Tải lần đầu (Screens/11 §Trạng thái *đang tải*, DataGrid.md `loading-first`): hàng giữ chỗ trong vùng cuộn — không
  // lớp phủ bận; chờ chính các hàng đó hiện.
  {
    ten: 'đang tải',
    mo: moManDangTai(DS, kb, danhSachVaiTroCoDuLieu(), {
      khung: 'core-data-grid tbody[data-core-loop] tr',
    }),
  },
  { ten: 'rỗng (chưa có vai trò)', mo: moManVaoH1(DS, [...kb, danhSachVaiTroRong()]) },
  {
    ten: 'rỗng (tìm không ra)',
    mo: moManVaoH1(`${DS}?searchText=khong-co-vai-tro-nhu-vay`, [
      ...kb,
      danhSachVaiTroTimKhongRa(),
    ]),
  },
  { ten: 'lỗi tải', mo: moManVaoH1(DS, [...kb, danhSachVaiTroLoiTai()]) },
]);

// Khối danh sách liền (ListScreen.md §2–§4, DataGrid.md mục *Vai cột*) — đo trên trình duyệt, project `rong-sang`.
test.describe('vai trò — danh sách — khối liền và cột hành động', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu()));

  test('Toolbar (ô tìm, chế độ xem, nút chính), vùng cuộn, Pagination trong một khung; PageHeader không nút; ô tìm có trần', async ({
    page,
  }) => {
    await kiemKhoiLien(page, DS);
  });

  test('chỉ vùng cuộn của lưới cuộn', async ({ page }) => {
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

  test('không cột chọn; "Tên vai trò" là cột định danh ghim trái', async ({ page }) => {
    await page.goto(DS);
    const khung = page.locator('core-data-grid');
    await expect(khung.locator('tbody tr[data-row]').first()).toBeVisible();
    await expect(khung.locator('thead th.o-chon')).toHaveCount(0);
    const dinhDanh = khung.locator('tbody tr[data-row]').first().locator('th[scope="row"]');
    await expect(dinhDanh).toHaveAttribute('data-col', 'name');
    await expect(dinhDanh).toHaveCSS('position', 'sticky');
    await expect(dinhDanh).toHaveCSS('left', '0px');
  });

  test('ô một dòng, chữ dài cắt "…" (vai trò tên dài)', async ({ page }) => {
    await page.goto(DS);
    // Hàng thứ năm của dữ liệu mẫu mang tên dài (du-lieu-gia/vai-tro.ts, `TEN_DAI`).
    const o = page.locator('core-data-grid tbody tr[data-row]').nth(4).locator('[data-col="name"]');
    await expect(o).toBeVisible();
    await expect(o).toHaveCSS('white-space', 'nowrap');
    await expect(o).toHaveCSS('text-overflow', 'ellipsis');
    const cao = (await o.boundingBox())!.height;
    const caoHang = (await page.locator('core-data-grid tbody tr[data-row]').first().boundingBox())!
      .height;
    expect(cao, 'ô tên dài vẫn một dòng, cao bằng hàng thường').toBeLessThanOrEqual(caoHang + 1);
  });
});

// Tải lần đầu: hàng giữ chỗ trong vùng cuộn, khung không dời khi dữ liệu về (DataGrid.md bảng *Trạng thái*).
test.describe('vai trò — danh sách — tải lần đầu', () => {
  test('aria-busy có ngay, hàng giữ chỗ, không dòng dữ liệu; dữ liệu về thì khung không dời', async ({
    page,
    apiGia,
  }) => {
    await kiemTaiLanDau(page, apiGia, DS, kb, danhSachVaiTroCoDuLieu());
  });
});

// Phân trang số phía máy chủ (DataGrid.md mục *URL*; Pagination.md): đổi trang, đổi cỡ trang, Back.
test.describe('vai trò — danh sách — phân trang số', () => {
  test('sang trang 2, đổi cỡ 50, Back; URL và request khớp', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachVaiTroTheoTrang());
    await kiemDoiTrang(page, DS, /\/core\/roles(\?|$)/);
  });
});

// Vùng báo kết quả của lưới (DataGrid.md *Accessibility*): bộ lọc ra 0 bản ghi → vùng mang câu "không có kết quả".
test.describe('11-vai-tro — danh sách — vùng báo kết quả', () => {
  test('lọc ra 0 bản ghi: vùng role=status có câu "không có kết quả", không còn aria-live nào khác', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), danhSachVaiTroTimKhongRa());
    await kiemVungBaoKetQuaKhiKhongCo(
      page,
      '/quan-tri/vai-tro?searchText=khong-co-vai-tro-nhu-vay',
    );
  });
});

const vi = JSON.parse(readFileSync('public/i18n/vi.json', 'utf-8')) as {
  vaiTro: { menu: { sua: string } };
};

// Lớp nổi neo dưới giảm chuyển động (project `rong-sang` đặt `reducedMotion: 'reduce'`): menu hàng còn mở sau khi hiện.
// Hồi quy: menu để tại chỗ trong khung cuộn của bảng bị cú cuộn của chính nó đóng sau ~15ms.
test.describe('vai trò — danh sách — lớp nổi neo khi giảm chuyển động', () => {
  test('menu hàng: mở xong còn mở, role=menu, chọn được mục', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu());
    await page.goto(DS);
    // Hàng thứ hai là vai trò thường (hàng đầu là vai trò hệ thống, mục "Đổi tên" bị khoá).
    const hang = page.locator('core-data-grid tbody tr[data-row]').nth(1);
    await hang.hover();
    const menu = await moMenuVaKiemConMo(page, hang.locator('button[aria-haspopup="menu"]'));
    await menu.getByRole('menuitem', { name: vi.vaiTro.menu.sua }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('menu')).toHaveCount(0);
  });
});

// Màn ma trận phân quyền chung đã bỏ (ADR-0159): Toolbar không còn liên kết phụ, nên không còn nút "…" — quyền của MỘT vai
// trò sửa ở trang chi tiết, vào bằng liên kết ở ô tên.
test.describe('vai trò — danh sách — Toolbar không còn liên kết sang ma trận', () => {
  test('không nút "…" ở Toolbar; nút "Thêm" vẫn ở đó', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu());
    await page.goto(DS);
    await expect(page.locator('core-toolbar button[data-role="primary"]')).toBeVisible();
    await expect(page.locator('core-toolbar button[data-role="overflow"]')).toHaveCount(0);
    await expect(page.locator('core-toolbar [data-link]')).toHaveCount(0);
  });
});
