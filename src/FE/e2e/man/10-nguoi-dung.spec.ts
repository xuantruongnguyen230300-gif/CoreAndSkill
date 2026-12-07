import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import type { MoTrangThai } from './ca-xac-thuc';
import { cheDoXemChuaLuu, luuCheDoXemThanhCong } from '../du-lieu-gia/che-do-xem';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import {
  chiTietNguoiDungBiKhoa,
  chiTietNguoiDungBuocDoiMatKhau,
  chiTietNguoiDungChinhMinh,
  chiTietNguoiDungKhongCoQuyen,
  chiTietNguoiDungKhongTimThay,
  chiTietNguoiDungLoiTai,
  chiTietNguoiDungMau,
  chiTietNguoiDungTenDai,
  danhSachNguoiDungCoDuLieu,
  danhSachNguoiDungKhongCoQuyen,
  danhSachNguoiDungLoiTai,
  danhSachNguoiDungRong,
  danhSachNguoiDungTheoTong,
  danhSachNguoiDungTimKhongRa,
  ID_NGUOI_DUNG_BI_KHOA,
  ID_NGUOI_DUNG_BUOC_DOI_MAT_KHAU,
  ID_NGUOI_DUNG_CHINH_MINH,
  ID_NGUOI_DUNG_MAU,
  ID_NGUOI_DUNG_TEN_DAI,
  TEN_TEP_XUAT_NGUOI_DUNG,
  hangLoatNguoiDung,
  idNguoiDungThu,
  suaNguoiDungThanhCong,
  xoaNguoiDungThanhCong,
  xuatNguoiDungKhongConDongChon,
  xuatNguoiDungThanhCong,
} from '../du-lieu-gia/nguoi-dung';
import { meQuanTriDonVi, QUYEN_QUAN_TRI_DON_VI } from '../du-lieu-gia/phien';
import { danhSachVaiTroCoDuLieu, danhSachVaiTroRong } from '../du-lieu-gia/vai-tro';
import { docDo } from '../ha-tang/lop-a/chung';
import { hopLoi, moiHopThongBao, nutDaHieuHop, nutDongHop } from './ca-hop-thong-bao';
import { HANG_CHINH, NUT_TRONG_DAU_TRANG } from './ca-dau-trang';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { phuDialogTao } from './ca-dialog-tao';
import { t } from './dich';
import { choLopNoiDungYen, moMenuVaKiemConMo } from './ca-lop-noi-neo';
import { moManDangTai, moManVaoH1, phuManTrongKhung } from './ca-trong-khung';
import {
  kiemChiThanBangCuon,
  kiemCotHanhDongLuonHien,
  kiemDemDuoi,
  kiemDoiTrang,
  kiemFocusLucMo,
  kiemKhoiLien,
  kiemNutSoTrang,
  kiemNutSoTrangVienThuoc,
  kiemSanVungCuon,
  kiemTaiLanDau,
  kiemVungBamNutSapXep,
  kiemThanhCongCuKhongChong,
  kiemVungBaoKetQuaKhiKhongCo,
} from './ca-khoi-danh-sach';

// Mọi màn danh sách nối `ViewSet` gọi `GET /core/list-views/{listKey}` lúc mở trang (list-views.md §1); API giả đóng
// mặc định nên kịch bản của màn người dùng phải có ca cho khoá `core.users`, kể cả khi người dùng chưa lưu gì.
const kb = [...kichBanQuanTriDonVi(), cheDoXemChuaLuu('core.users')];
const DS = '/quan-tri/nguoi-dung';
const ID_KHONG_TON_TAI = '0192f3c1-0000-7000-8000-00000000dead';
const ID_BANG_LOC = 'nguoi-dung-bang-loc';
// Panel lọc của `core-filter` (mã sinh từ NXT, lô 2): hộp `role="dialog"` của CDK trong lớp `core-filter-pane`. `ID_BANG_LOC`
// là `aria-controls` mà Filter.md đòi trên nút lọc khi panel mở.
const BANG_LOC = '.core-filter-pane [role="dialog"]';
const TEN_DON_VI_PHIEN = 'Đơn vị mẫu';

// Ca khói F2 cho docs/Design/Screens/10-nguoi-dung.md (danh sách và chi tiết).
test.describe('người dùng — danh sách — ca khói', () => {
  test('có dữ liệu: vào được, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu());
    await vaoVaKiemMotH1(page, DS);
  });

  test('rỗng: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungRong());
    await vaoVaKiemMotH1(page, DS);
  });

  test('tìm không ra: URL có searchText, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungTimKhongRa());
    await vaoVaKiemMotH1(page, `${DS}?searchText=khong-co-ai-ten-nhu-vay`);
  });

  test('lỗi tải có chủ ý: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungLoiTai());
    await vaoVaKiemMotH1(page, DS);
  });

  test('không có quyền (403): đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungKhongCoQuyen());
    await vaoVaKiemMotH1(page, DS);
  });
});

test.describe('người dùng — chi tiết — ca khói', () => {
  test('người dùng bình thường: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await vaoVaKiemMotH1(page, `${DS}/${ID_NGUOI_DUNG_MAU}`);
  });

  test('người dùng bị khoá: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungBiKhoa());
    await vaoVaKiemMotH1(page, `${DS}/${ID_NGUOI_DUNG_BI_KHOA}`);
  });

  test('chuỗi dài: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungTenDai());
    await vaoVaKiemMotH1(page, `${DS}/${ID_NGUOI_DUNG_TEN_DAI}`);
  });

  test('không tồn tại (404): đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungKhongTimThay(ID_KHONG_TON_TAI));
    await vaoVaKiemMotH1(page, `${DS}/${ID_KHONG_TON_TAI}`);
  });

  test('không có quyền (403): đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungKhongCoQuyen(ID_NGUOI_DUNG_MAU));
    await vaoVaKiemMotH1(page, `${DS}/${ID_NGUOI_DUNG_MAU}`);
  });

  test('lỗi tải có chủ ý: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungLoiTai(ID_NGUOI_DUNG_MAU));
    await vaoVaKiemMotH1(page, `${DS}/${ID_NGUOI_DUNG_MAU}`);
  });
});

// --- Lưới giao diện, đợt 2 (T3 lượt b của ADR-0117) ----------------------------------------------------------------
// Trạng thái theo mục *Trạng thái* của 10-nguoi-dung.md, cả hai màn (danh sách · chi tiết). CHƯA bật — không có dữ
// liệu giả cho các ca POST/PUT của màn: ba hộp thoại (tạo, đổi vai trò, khoá/đặt lại mật khẩu) và trạng thái
// *kiểm tra dữ liệu* trong hộp; lỗi `ROLE_NOT_FOUND` của danh sách (cần thêm `GET /core/roles/{id}` cho chip lọc).
const nutLoc = (page: Page): Locator => page.locator('button.core-filter__trigger');

/** Mở màn rồi bấm nút lọc: trạng thái "panel lọc mở" của Filter.md §Trạng thái. */
function moBangLocMo(): MoTrangThai {
  const moMan = moManVaoH1(DS, [...kb, danhSachNguoiDungCoDuLieu()]);
  return async (page, apiGia) => {
    const don = await moMan(page, apiGia);
    await nutLoc(page).click();
    await expect(page.locator(BANG_LOC)).toBeVisible();
    return don;
  };
}

phuManTrongKhung('10-nguoi-dung', [
  {
    ten: 'danh sách · mặc định (có dữ liệu)',
    macDinh: true,
    mo: moManVaoH1(DS, [...kb, danhSachNguoiDungCoDuLieu()]),
  },
  {
    ten: 'danh sách · panel lọc mở (Filter)',
    mo: moBangLocMo(),
  },
  // Tải lần đầu (Screens/10 §Trạng thái, `loading-first`): hàng giữ chỗ của `core-data-grid` trong vùng cuộn — chờ
  // chính các hàng đó hiện.
  {
    ten: 'danh sách · đang tải',
    mo: moManDangTai(DS, kb, danhSachNguoiDungCoDuLieu(), {
      khung: 'core-data-grid tbody[data-core-loop] tr',
    }),
  },
  {
    ten: 'danh sách · rỗng (chưa có người dùng)',
    mo: moManVaoH1(DS, [...kb, danhSachNguoiDungRong()]),
  },
  {
    ten: 'danh sách · rỗng (tìm không ra)',
    mo: moManVaoH1(`${DS}?searchText=khong-co-ai-ten-nhu-vay`, [
      ...kb,
      danhSachNguoiDungTimKhongRa(),
    ]),
  },
  { ten: 'danh sách · lỗi tải', mo: moManVaoH1(DS, [...kb, danhSachNguoiDungLoiTai()]) },
  {
    ten: 'danh sách · không có quyền (403)',
    mo: moManVaoH1(DS, [...kb, danhSachNguoiDungKhongCoQuyen()]),
  },
  {
    ten: 'chi tiết · mặc định',
    macDinh: true,
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_MAU}`, [...kb, chiTietNguoiDungMau()]),
  },
  {
    ten: 'chi tiết · bị khoá',
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_BI_KHOA}`, [...kb, chiTietNguoiDungBiKhoa()]),
  },
  {
    ten: 'chi tiết · buộc đổi mật khẩu, chưa có vai trò',
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_BUOC_DOI_MAT_KHAU}`, [
      ...kb,
      chiTietNguoiDungBuocDoiMatKhau(),
    ]),
  },
  {
    ten: 'chi tiết · chuỗi dài',
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_TEN_DAI}`, [...kb, chiTietNguoiDungTenDai()]),
  },
  {
    ten: 'chi tiết · đang tải',
    khongCoH1: true,
    // Lần tải đầu quá 1000 ms (Screens/10 §Trạng thái màn chi tiết, Fiori): tiêu đề đầu trang vào `loading` (không h1),
    // lớp phủ bận ba chấm trên thân trang — không khung giữ chỗ; chờ chính lớp phủ đó hiện.
    mo: moManDangTai(`${DS}/${ID_NGUOI_DUNG_MAU}`, kb, chiTietNguoiDungMau(), {
      coH1: false,
      // Gốc hàng chính, không phải phần tử chủ: từ 600px hàng chính nằm ở thanh đầu (ADR-0172).
      chiBao: `${HANG_CHINH} [data-loading]`,
      khung: '.chi-tiet-nguoi-dung__than core-busy-indicator[data-shown]',
    }),
  },
  {
    ten: 'chi tiết · không tồn tại (record-not-found)',
    mo: moManVaoH1(`${DS}/${ID_KHONG_TON_TAI}`, [
      ...kb,
      chiTietNguoiDungKhongTimThay(ID_KHONG_TON_TAI),
    ]),
  },
  {
    ten: 'chi tiết · không có quyền (403)',
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_MAU}`, [
      ...kb,
      chiTietNguoiDungKhongCoQuyen(ID_NGUOI_DUNG_MAU),
    ]),
  },
  {
    ten: 'chi tiết · lỗi tải',
    mo: moManVaoH1(`${DS}/${ID_NGUOI_DUNG_MAU}`, [
      ...kb,
      chiTietNguoiDungLoiTai(ID_NGUOI_DUNG_MAU),
    ]),
  },
]);

// Pagination.md *Kích thước* (2026-11-23): bề rộng nút số trang theo số chữ số của TỔNG số trang. Cỡ trang mặc định 20,
// nên 1980 người = 99 trang, 2000 người = 100 trang — hai bên ranh giới tròn ↔ viên thuốc. Mỗi ca tự khai dữ liệu giả.
test.describe('người dùng — phân trang — bề rộng nút số theo số chữ số của tổng số trang', () => {
  test('phân trang: 99 trang, mọi nút số trang tròn, rộng bằng cao', async ({ page, apiGia }) => {
    await apiGia.khaiBao(...kb, danhSachNguoiDungTheoTong(1980));
    await kiemNutSoTrang(page, DS);
  });

  test('phân trang: 100 trang, mọi nút cùng viên thuốc đủ chứa ba chữ số; lật trang không đổi bề rộng', async ({
    page,
    apiGia,
  }) => {
    await apiGia.khaiBao(...kb, danhSachNguoiDungTheoTong(2000));
    await kiemNutSoTrangVienThuoc(page, DS, 100);
  });
});

// Khối danh sách liền (ListScreen.md §2–§4, DataGrid.md bảng *Vai cột*, ADR-0152) — đo trên trình duyệt, project `rong-sang`.
test.describe('người dùng — danh sách — khối liền và cột hành động', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu()));

  test('một khung lưới: Toolbar · vùng cuộn · Pagination; chế độ xem và ô tìm trong Toolbar, PageHeader không nút, ô tìm có trần', async ({
    page,
  }) => {
    await kiemKhoiLien(page, DS);
  });

  // Pagination.md *Kích thước* (2026-11-23): dưới 100 trang mọi nút tròn (rộng bằng cao); ô Tới trang không chật.
  test('phân trang: nút số trang dưới 100 trang tròn, rộng bằng cao; ô Tới trang chứa số bốn chữ số', async ({
    page,
  }) => {
    await kiemNutSoTrang(page, DS);
  });

  test('nút sắp xếp ở tiêu đề cột: vùng bấm không dưới 24px', async ({ page }) => {
    await kiemVungBamNutSapXep(page, DS);
  });

  test('chỉ vùng cuộn của lưới cuộn; th dính đỉnh', async ({ page }) => {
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
    await kiemFocusLucMo(page, DS, `${DS}?status=active`);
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

  // Screens/10 §Sơ đồ bố cục, cột hành động: nút Sửa (icon) và nút ⋯ như nhau ở mọi bề rộng — bảng hẹp thì cuộn ngang.
  test('cột hành động ở khung hẹp (420px): vẫn Sửa và ⋯, ô ghim phải trong vùng cuộn ngang', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 420, height: 800 });
    await page.goto(DS);
    const o = page.locator('core-data-grid tbody tr[data-row]').first().locator('td.o-hanh-dong');
    await expect(o.locator('button')).toHaveCount(2);
    await expect(o.locator('button').first().locator('core-icon[data-icon="edit"]')).toHaveCount(1);
    await expect(o.locator('button[aria-haspopup="menu"]')).toHaveCount(1);
    const vung = page.locator('core-data-grid .vung-cuon');
    const [cuonNgang, rongVung] = await vung.evaluate((e) => [e.scrollWidth, e.clientWidth]);
    expect(cuonNgang, 'lưới cuộn ngang trong vùng của nó').toBeGreaterThan(rongVung);
    // Ô hành động dính mép phải của vùng cuộn: mép phải ô trùng mép phải vùng (trừ thanh cuộn giữ chỗ).
    const hopO = (await o.boundingBox())!;
    const hopVung = (await vung.boundingBox())!;
    expect(hopO.x + hopO.width).toBeLessThanOrEqual(hopVung.x + hopVung.width + 1);
    expect(hopO.x + hopO.width).toBeGreaterThan(hopVung.x + hopVung.width - 24);
  });

  // ADR-0154 quyết định 8: quản trị đơn vị mẫu có core.user.lock (không core.user.delete) → cột chọn ghim đầu, hai nút
  // hàng loạt Khoá · Mở khoá vô hiệu kèm lý do khi chưa chọn; không Nhập (ADR-0152 quyết định 6).
  test('cột chọn ghim đầu; hàng loạt Khoá · Mở khoá vô hiệu khi chưa chọn; không Nhập, không Xoá khi thiếu core.user.delete', async ({
    page,
  }) => {
    await page.goto(DS);
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
    await expect(page.locator('core-data-grid thead th.o-chon')).toHaveCount(1);
    await expect(page.locator('core-toolbar [data-role="import"]')).toHaveCount(0);
    const nutBulk = page.locator('core-toolbar [data-role="bulk"]');
    await expect(nutBulk).toHaveCount(2);
    for (const nut of await nutBulk.all()) {
      await expect(nut).toBeDisabled();
      await expect(nut).toHaveAttribute('data-reason', t('chung.thanhCongCu.hangLoatChonTruoc'));
    }
    await expect(page.locator('core-toolbar [data-action="xoa"]')).toHaveCount(0);
  });

  test('đổi trang, đổi cỡ trang: một request mỗi lần, URL mang page, pageSize; Back trở lại trang trước', async ({
    page,
  }) => {
    await kiemDoiTrang(page, DS, /\/core\/users(\?|$)/);
  });
});

// Ô một dòng, chữ dài cắt "…", MỘT Tooltip ủy quyền cho cả thân (Screens/10 §Sơ đồ bố cục; DataGrid.md mục *Kích
// thước*) — đo trên trình duyệt ở khổ 1440. Dòng thứ 7 của dữ liệu giả có họ tên, email và tên đăng nhập rất dài.
test.describe('người dùng — danh sách — ô một dòng, cắt "…"', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu()));

  const DONG_DAI = 6;
  const SAN_HANG = 'var(--core-size-row-md)'; // --core-data-grid-row-height

  const oCua = (page: Page, i: number, khoa: string): Locator =>
    page.locator('core-data-grid tbody tr[data-row]').nth(i).locator(`[data-col="${khoa}"]`);

  test('mọi hàng cao đúng một dòng — kể cả hàng chữ dài; ô dài bị cắt bằng "…", chữ đủ vẫn trong DOM', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(DS);
    const hang = page.locator('core-data-grid tbody tr[data-row]');
    await expect(hang).toHaveCount(20);
    const sanHang = await docDo(page, SAN_HANG);
    const caoCacHang = await hang.evaluateAll((ds) =>
      ds.map((h) => h.getBoundingClientRect().height),
    );
    for (const cao of caoCacHang) expect(Math.abs(cao - sanHang)).toBeLessThanOrEqual(1);

    for (const khoa of ['userName', 'fullName', 'email']) {
      const o = oCua(page, DONG_DAI, khoa);
      await expect(o).toHaveCSS('white-space', 'nowrap');
      await expect(o).toHaveCSS('text-overflow', 'ellipsis');
      expect(
        await o.evaluate((e) => {
          const con = e.firstElementChild as HTMLElement | null;
          return e.scrollWidth > e.clientWidth || (!!con && con.scrollWidth > con.clientWidth);
        }),
        `${khoa}: ô dài bị cắt`,
      ).toBe(true);
    }
    // Tiêu đề cột cũng một dòng.
    await expect(page.locator('core-data-grid thead th[data-col="fullName"]')).toHaveCSS(
      'white-space',
      'nowrap',
    );
  });

  test('focus vào ô bị cắt → lời chú hiện toàn văn; ô không cắt không có lời chú', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(DS);
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(20);
    const dai = oCua(page, DONG_DAI, 'email');
    const chuDu = (await dai.textContent())!.trim();
    await dai.dispatchEvent('focusin');
    await expect(page.getByRole('tooltip')).toHaveText(chuDu);
    await dai.dispatchEvent('focusout');
    await expect(page.getByRole('tooltip')).toHaveCount(0);

    await oCua(page, 0, 'createdAt').dispatchEvent('focusin');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
  });
});

// Panel lọc (Filter.md §Accessibility, §Trạng thái) — đo trên trình duyệt thật, project `rong-sang`. Không phép đo nào
// khẳng định theo chuỗi tiếng Việt (hướng khoá K21); bộ chọn bám class/id. Hành vi ghim từ bảng lọc cũ (FilterPanel trong
// Drawer) sang `core-filter`: popover không modal, không bẫy focus toàn trang, Esc trả focus, áp một lần, Xoá hết giữ panel mở (ADR-0131 QĐ 17).
test.describe('người dùng — danh sách — panel lọc', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu()));

  // Trường đầu tiên là ô chọn vai trò — combobox tự dựng; trong panel chỉ có một.
  const truongDau = (page: Page) => page.locator(`${BANG_LOC} input[role="combobox"]`);
  // `core-form-field` đặt id của chính nó lên ô (nối nhãn, aria-describedby) — tìm ô "Trạng thái" theo vai trong panel.
  const truongTrangThai = (page: Page) => page.locator(`${BANG_LOC} select`);
  const nutAp = (page: Page) =>
    page.locator(`${BANG_LOC} .core-filter__footer button[type=submit]`);
  const soDieuKien = (page: Page) =>
    page.locator('button.core-filter__trigger .core-filter__count');
  // Chỉ chip điều kiện gỡ được (`core-filter-chips`); không chip đơn vị (người dùng chốt 2026-11-17).
  const chip = (page: Page) => page.locator('core-filter-chips li');

  async function vaoVaMo(page: Page): Promise<void> {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await nutLoc(page).click();
    await expect(page.locator(BANG_LOC)).toBeVisible();
  }

  test('nút lọc mở hộp thoại KHÔNG modal; focus vào trường đầu tiên; aria-expanded theo panel, aria-controls chỉ khi mở', async ({
    page,
  }) => {
    await page.goto(DS);
    await expect(nutLoc(page)).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(nutLoc(page)).toHaveAttribute('aria-expanded', 'false');
    // Filter.md §Accessibility, dòng *Nút*: `aria-controls` = `panelId` KHI panel đang mở.
    await expect(nutLoc(page)).not.toHaveAttribute('aria-controls', /.+/);
    await nutLoc(page).click();
    const bang = page.locator(BANG_LOC);
    await expect(bang).toBeVisible();
    await expect(bang).toHaveAttribute('role', 'dialog');
    await expect(bang).not.toHaveAttribute('aria-modal', /.+/);
    await expect(nutLoc(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(nutLoc(page)).toHaveAttribute('aria-controls', ID_BANG_LOC);
    await expect(truongDau(page)).toBeFocused();
    // Mỗi trường có <label> thật nhìn thấy được; hộp có tên truy cập là tiêu đề.
    await expect(bang.locator('label')).toHaveCount(2);
    await expect(bang.locator('label').first()).toBeVisible();
    await expect(bang).toHaveAccessibleName(t('nguoiDung.loc.tieuDe'));
  });

  test('không bẫy focus toàn trang: Shift+Tab ở trường đầu dừng ở nút lọc; Tab ra khỏi trường cuối đóng bảng', async ({
    page,
  }) => {
    await vaoVaMo(page);
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(BANG_LOC)).toHaveCount(0);
    await expect(nutLoc(page)).toBeFocused();
    await nutLoc(page).click();
    await expect(page.locator(BANG_LOC)).toBeVisible();
    for (let i = 0; i < 12 && (await page.locator(BANG_LOC).count()) > 0; i++) {
      await page.keyboard.press('Tab');
    }
    await expect(page.locator(BANG_LOC)).toHaveCount(0);
  });

  test('Escape đóng hộp thoại và trả focus về nút lọc', async ({ page }) => {
    await vaoVaMo(page);
    await page.keyboard.press('Escape');
    await expect(page.locator(BANG_LOC)).toHaveCount(0);
    await expect(nutLoc(page)).toBeFocused();
    await expect(nutLoc(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('áp lọc: hộp thoại đóng, focus về nút lọc, URL và chip cập nhật, nút lọc mang số điều kiện', async ({
    page,
  }) => {
    await vaoVaMo(page);
    // "Áp dụng" luôn bật — Filter theo NXT (phiên chính chốt 2026-11-12, bảng NXT A19 người dùng đã duyệt).
    await expect(nutAp(page)).toBeEnabled();
    await truongTrangThai(page).selectOption('locked');
    await expect(nutAp(page)).toBeEnabled();
    await nutAp(page).click();

    await expect(page.locator(BANG_LOC)).toHaveCount(0);
    await expect(nutLoc(page)).toBeFocused();
    await expect(page).toHaveURL(/[?&]status=locked(&|$)/);
    // Chỉ chip điều kiện vừa áp — không chip đơn vị.
    await expect(chip(page)).toHaveCount(1);
    await expect(soDieuKien(page)).toHaveCount(1);
    await expect(soDieuKien(page)).toHaveText('1');
    // Nút chỉ có icon: tên truy cập là aria-label, khoá `chung.loc.nutLocCoDieuKien`, mang số điều kiện.
    await expect(nutLoc(page)).toHaveAccessibleName(/^Bộ lọc, 1 điều kiện đang bật$/);
  });

  test('đóng mà chưa áp: bỏ phần chưa áp, không đổi URL', async ({ page }) => {
    await vaoVaMo(page);
    await truongTrangThai(page).selectOption('locked');
    await page.keyboard.press('Escape');
    await expect(page.locator(BANG_LOC)).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has('status')).toBe(false);
    await nutLoc(page).click();
    await expect(truongTrangThai(page)).toHaveValue('');
  });

  test('Xoá hết: gỡ điều kiện ngay, hộp thoại giữ mở, focus về trường đầu', async ({ page }) => {
    await page.goto(`${DS}?status=active`);
    await expect(page.locator('h1')).toBeVisible();
    await nutLoc(page).click();
    await expect(truongTrangThai(page)).toHaveValue('active');
    await page.locator(`${BANG_LOC} .core-filter__footer button`).first().click();

    await expect(page.locator(BANG_LOC)).toBeVisible();
    await expect(truongDau(page)).toBeFocused();
    await expect(truongTrangThai(page)).toHaveValue('');
    expect(new URL(page.url()).searchParams.has('status')).toBe(false);
  });
});

// Hàng chip (Filter.md §"Chip", ListScreen.md §3): chỉ chip điều kiện gỡ được (không chip đơn vị — người dùng chốt
// 2026-11-17), gỡ chip, "Xoá bộ lọc" từ hai chip gỡ được.
test.describe('người dùng — danh sách — hàng chip', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu()));

  test('không chip đơn vị: thanh công cụ chỉ có chip điều kiện gỡ được; tên đơn vị nằm ở thanh trên cùng', async ({
    page,
  }) => {
    await page.goto(`${DS}?status=locked`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-chip-khoa')).toHaveCount(0);
    await expect(page.locator('core-filter-chips li button.core-filter-chip')).toHaveCount(1);
    await expect(page.locator('core-data-grid core-toolbar')).not.toContainText(TEN_DON_VI_PHIEN);
    // Tên đơn vị ở thương hiệu của thanh trên cùng (AppShell.md mục *Thương hiệu*).
    await expect(page.locator('core-topbar core-brand .core-brand__subtitle')).toHaveText(
      TEN_DON_VI_PHIEN,
    );
  });

  test('không điều kiện nào: không vùng chip trên thanh công cụ', async ({ page }) => {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-data-grid core-toolbar .vung-chip')).toHaveCount(0);
  });

  test('gỡ chip điều kiện cuối: URL bỏ điều kiện, không còn chip nào, focus về nút lọc', async ({
    page,
  }) => {
    // Khoá · Mở khoá hàng loạt luôn hiện ở chế độ thường (ADR-0154 quyết định 8): ở khung 1280 chip duy nhất không
    // còn chỗ, gộp vào "+1" (chip tràn thì "+n"). Ca này đo đường gỡ chip TRONG HÀNG — khung đủ rộng để chip nằm hàng.
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto(`${DS}?status=locked`);
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('core-filter-chips button.core-filter-chip').click();
    await expect(page).not.toHaveURL(/status=/);
    await expect(page.locator('core-filter-chips li')).toHaveCount(0);
    await expect(page.locator('core-chip-khoa')).toHaveCount(0);
    await expect(nutLoc(page)).toBeFocused();
  });

  test('từ hai chip gỡ được: "Xoá bộ lọc" gỡ cả từ khoá lẫn bộ lọc', async ({ page }) => {
    await page.goto(`${DS}?searchText=an&status=locked`);
    await expect(page.locator('h1')).toBeVisible();
    // Từ khoá + trạng thái; điều kiện của chip từ khoá không tính vào số trên nút lọc.
    await expect(page.locator('core-filter-chips li')).toHaveCount(2);
    const xoaBoLoc = page.locator('core-filter-chips .core-filter-chips__clear');
    await expect(xoaBoLoc).toBeVisible();
    await xoaBoLoc.click();
    await expect(page).not.toHaveURL(/searchText=|status=/);
    await expect(page.locator('core-filter-chips li')).toHaveCount(0);
  });

  test('một chip gỡ được: không có "Xoá bộ lọc" (trùng nút gỡ của chính chip)', async ({
    page,
  }) => {
    await page.goto(`${DS}?status=locked`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-filter-chips .core-filter-chips__clear')).toHaveCount(0);
  });
});

// Tải lần đầu (DataGrid.md bảng *Trạng thái*, `loading-first`): hàng giữ chỗ trong vùng cuộn, không lớp phủ bận.
test.describe('người dùng — danh sách — tải lần đầu', () => {
  test('loading-first: aria-busy, hàng giữ chỗ, tiêu đề cột giữ; dữ liệu về thì khung lưới không dời', async ({
    page,
    apiGia,
  }) => {
    await kiemTaiLanDau(page, apiGia, DS, kb, danhSachNguoiDungCoDuLieu());
  });
});

// Vùng báo kết quả của lưới (DataGrid.md *Accessibility*): bộ lọc ra 0 bản ghi → vùng mang câu "không có kết quả".
test.describe('10-nguoi-dung — danh sách — vùng báo kết quả', () => {
  test('lọc ra 0 bản ghi: vùng role=status có câu "không có kết quả", không còn aria-live nào khác', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungTimKhongRa());
    await kiemVungBaoKetQuaKhiKhongCo(page, `${DS}?searchText=khong-co-ai-ten-nhu-vay`);
  });
});

// Chế độ xem, Cài đặt bảng, Xuất theo cột (Screens/10 §"Chế độ xem đã lưu", §"Xuất theo cột"; ViewManager.md, Toolbar.md).
test.describe('người dùng — danh sách — chế độ xem đã lưu', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu()));

  const quanLyXem = (page: Page): Locator =>
    page.locator('core-data-grid core-toolbar .vung-xem core-view-manager');
  const tieuDeCot = (page: Page): Locator => page.locator('core-data-grid thead th[data-col]');
  const nutCot = (page: Page): Locator =>
    page.getByRole('button', { name: t('chung.thanhCongCu.cot'), exact: true });
  const congTac = (page: Page, khoa: string): Locator =>
    page.locator(`core-checkbox[data-column="${khoa}"] input[type="checkbox"]`);

  test('mở trang không truy vấn: gọi GET list-views/core.users đúng một lần, nút "Tiêu chuẩn"; KHÔNG câu đếm ở hàng chế độ xem', async ({
    page,
  }) => {
    let soLanDoc = 0;
    page.on('request', (r) => {
      if (r.method() === 'GET' && r.url().endsWith('/core/list-views/core.users')) soLanDoc++;
    });
    await page.goto(DS);
    const quanLy = quanLyXem(page);
    await expect(quanLy.locator('.core-view-manager__trigger')).toContainText(
      t('chung.cheDoXem.tenChuan'),
    );
    await expect(quanLy.locator('.core-view-manager__modified')).toHaveCount(0);
    // Người dùng chốt 2026-11-16: bỏ câu đếm — số bản ghi chỉ ở dòng "a–b / N" của Pagination.
    await expect(quanLy.locator('.core-view-manager__count')).toHaveCount(0);
    await expect(page.locator('core-pagination .khoang')).toHaveText(
      t('chung.phanTrang.khoang', { tu: 1, den: 20, tong: 137 }),
    );
    await page.waitForLoadState('networkidle');
    expect(soLanDoc, 'GET chế độ xem đã lưu phải đúng một lần mỗi lần mở trang').toBe(1);
  });

  test('mở trang không truy vấn: danh sách chỉ tải SAU khi chế độ xem mặc định áp xong (không tải hai lần)', async ({
    page,
  }) => {
    let soLanTaiDanhSach = 0;
    page.on('request', (r) => {
      if (r.method() === 'GET' && /\/core\/users(\?|$)/.test(r.url())) soLanTaiDanhSach++;
    });
    await page.goto(DS);
    await expect(page.locator('tbody tr[data-row]').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(soLanTaiDanhSach, 'GET /core/users đúng một lần').toBe(1);
  });

  test('Cài đặt bảng: tắt cột Email — cột biến mất ngay, chế độ xem hiện "Đã sửa", cột KHÔNG lên URL; "Tên đăng nhập" khoá', async ({
    page,
  }) => {
    await page.goto(DS);
    await expect(tieuDeCot(page)).toHaveCount(6);
    await nutCot(page).click();
    const hop = page.getByRole('dialog', { name: t('chung.thanhCongCu.cot') });
    await expect(hop).toBeVisible();
    // Toolbar.md *API* (`columnLayout`; HIG `toggles`): ô TICK, không công tắc — mỗi hàng ô tick đứng đầu, nhãn sau, nên
    // mọi ô tick thẳng một cột. Cột định danh luôn hiện: ô đã chọn chỉ đọc, chú thích "Luôn hiện".
    await expect(hop.locator('core-switch, [role="switch"]')).toHaveCount(0);
    await expect(congTac(page, 'userName')).toBeChecked();
    await expect(congTac(page, 'userName')).toHaveAttribute('aria-readonly', 'true');
    await expect(hop.locator('core-checkbox[data-column="userName"]')).toContainText(
      t('chung.thanhCongCu.cotLuonHien'),
    );
    const trai = await hop
      .locator('core-checkbox input[type="checkbox"]')
      .evaluateAll((os) => os.map((o) => Math.round(o.getBoundingClientRect().left)));
    expect(trai.length, 'mỗi cột một ô tick').toBe(6);
    expect(new Set(trai).size, 'mọi ô tick thẳng một cột').toBe(1);
    await congTac(page, 'email').click();
    await expect(congTac(page, 'email')).not.toBeChecked();
    await page.keyboard.press('Escape');
    await expect(hop).toHaveCount(0);

    await expect(tieuDeCot(page)).toHaveCount(5);
    await expect(page.locator('core-data-grid thead th[data-col="email"]')).toHaveCount(0);
    await expect(quanLyXem(page).locator('.core-view-manager__modified')).toBeVisible();
    expect(new URL(page.url()).search, 'cột không nằm trên URL').toBe('');
  });

  test('Cài đặt bảng: bật lại Email — đủ sáu cột, hết "Đã sửa"', async ({ page }) => {
    await page.goto(DS);
    await nutCot(page).click();
    await congTac(page, 'email').click();
    await expect(tieuDeCot(page)).toHaveCount(5);
    await congTac(page, 'email').click();
    await expect(tieuDeCot(page)).toHaveCount(6);
    await expect(quanLyXem(page).locator('.core-view-manager__modified')).toHaveCount(0);
  });

  test('đổi cỡ trang thì chế độ xem hiện "Đã sửa"; đổi trang thì KHÔNG', async ({ page }) => {
    await page.goto(DS);
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
    await page.locator('core-pagination button[data-key="next"]').click();
    await expect(page).toHaveURL(/[?&]page=2(&|$)/);
    await expect(quanLyXem(page).locator('.core-view-manager__modified')).toHaveCount(0);
    await page.locator('core-pagination select.chon').selectOption('50');
    await expect(page).toHaveURL(/[?&]pageSize=50(&|$)/);
    await expect(quanLyXem(page).locator('.core-view-manager__modified')).toBeVisible();
  });

  test('lưu thành chế độ xem mới: PUT list-views/core.users mang tên, bộ lọc và cỡ trang, nút đổi sang tên mới', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(luuCheDoXemThanhCong('core.users'));
    await page.goto(`${DS}?status=locked&pageSize=50`);
    const quanLy = quanLyXem(page);
    await expect(quanLy.locator('.core-view-manager__modified')).toBeVisible();
    await quanLy.locator('.core-view-manager__trigger').click();
    await page.getByRole('menuitem', { name: t('chung.cheDoXem.luuThanh') }).click();
    const hop = page.getByRole('dialog');
    await hop.getByLabel(t('chung.cheDoXem.nhanTen')).fill('Đã khoá');
    const [yeuCau] = await Promise.all([
      page.waitForRequest(
        (r) => r.method() === 'PUT' && r.url().endsWith('/core/list-views/core.users'),
      ),
      hop.getByRole('button', { name: t('chung.cheDoXem.luu'), exact: true }).click(),
    ]);
    const tai = yeuCau.postDataJSON() as {
      document: {
        views: { name: string; state: { filters: Record<string, string>; pageSize?: number } }[];
      };
    };
    expect(tai.document.views.map((v) => v.name)).toEqual(['Đã khoá']);
    expect(tai.document.views[0]!.state.filters).toEqual({ status: 'locked' });
    expect(tai.document.views[0]!.state.pageSize).toBe(50);
    await expect(quanLy.locator('.core-view-manager__trigger')).toContainText('Đã khoá');
    await expect(quanLy.locator('.core-view-manager__modified')).toHaveCount(0);
  });
});

// Mục Xuất của Toolbar (Screens/10 §"Xuất theo cột"; users.md §12): theo bộ lọc hiện tại, không kèm số lượng.
test.describe('người dùng — danh sách — xuất xlsx theo cột đang xem', () => {
  const nutXuat = (page: Page): Locator => page.locator('core-toolbar button[data-action="xuat"]');

  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), xuatNguoiDungThanhCong()),
  );

  test('bấm Xuất: GET export với format=xlsx, đủ sáu cột theo thứ tự, không page/pageSize, có X-XSRF-TOKEN; tệp lấy tên từ Content-Disposition', async ({
    page,
  }) => {
    await page.goto(`${DS}?page=2&pageSize=50`);
    await expect(nutXuat(page)).toBeEnabled();
    await expect(nutXuat(page)).toHaveAccessibleName(t('chung.thanhCongCu.xuat'));
    const [yeuCau, tep] = await Promise.all([
      page.waitForRequest((r) => r.url().includes('/core/users/export')),
      page.waitForEvent('download'),
      nutXuat(page).click(),
    ]);
    const url = new URL(yeuCau.url());
    expect(url.searchParams.get('format')).toBe('xlsx');
    expect(url.searchParams.getAll('columns')).toEqual([
      'userName',
      'fullName',
      'email',
      'roles',
      'status',
      'createdAt',
    ]);
    expect(url.searchParams.has('page')).toBe(false);
    expect(url.searchParams.has('pageSize')).toBe(false);
    expect(yeuCau.headers()['x-xsrf-token'], 'GET xuất phải mang X-XSRF-TOKEN').toBeTruthy();
    expect(tep.suggestedFilename()).toBe(TEN_TEP_XUAT_NGUOI_DUNG);
    await expect(page.getByText(t('nguoiDung.xuat.thanhCong'))).toBeVisible();
  });

  test('Xuất chỉ icon: không chữ thấy được, tên truy cập và lời chú là "Xuất" (người dùng chốt 2026-11-17)', async ({
    page,
  }) => {
    await page.goto(`${DS}?status=active`);
    await expect(nutXuat(page)).toBeEnabled();
    await expect(nutXuat(page)).toHaveAttribute('data-display', 'icon');
    await expect(nutXuat(page)).toHaveText('');
    await expect(nutXuat(page)).toHaveAccessibleName(t('chung.thanhCongCu.xuat'));
    await nutXuat(page).focus();
    await expect(page.getByRole('tooltip')).toHaveText(t('chung.thanhCongCu.xuat'));
  });

  test('đang lọc và đã tắt cột Email: request mang status và chỉ năm cột còn lại', async ({
    page,
  }) => {
    await page.goto(`${DS}?status=active`);
    await page.getByRole('button', { name: t('chung.thanhCongCu.cot'), exact: true }).click();
    await page.locator('core-checkbox[data-column="email"] input[type="checkbox"]').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('core-data-grid thead th[data-col="email"]')).toHaveCount(0);

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.url().includes('/core/users/export')),
      page.waitForEvent('download'),
      nutXuat(page).click(),
    ]);
    const url = new URL(yeuCau.url());
    expect(url.searchParams.get('status')).toBe('active');
    expect(url.searchParams.getAll('columns')).toEqual([
      'userName',
      'fullName',
      'roles',
      'status',
      'createdAt',
    ]);
  });

  test('danh sách rỗng: Xuất bị khoá, lý do "Không có dòng nào để xuất."', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(danhSachNguoiDungRong());
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-data-grid')).toHaveAttribute('data-state', 'empty');
    await expect(nutXuat(page)).toBeDisabled();
    await expect(nutXuat(page)).toHaveAttribute('data-reason', t('chung.thanhCongCu.xuatTrong'));
  });

  test('thiếu core.user.export: mục Xuất không được vẽ; Cài đặt bảng vẫn có', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      meQuanTriDonVi({
        permissions: QUYEN_QUAN_TRI_DON_VI.filter((q) => q !== 'core.user.export'),
      }),
    );
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('tbody tr[data-row]').first()).toBeVisible();
    await expect(nutXuat(page)).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: t('chung.thanhCongCu.cot'), exact: true }),
    ).toBeVisible();
  });
});

// Hàng loạt, Xoá, Xuất theo dòng đã chọn — Screens/10 mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* (ADR-0154
// quyết định 7–10); BE theo users.md §10, §12, §13. Phiên mang thêm core.user.delete.
test.describe('người dùng — danh sách — chọn dòng, hàng loạt, Xoá, Xuất N', () => {
  const QUYEN_XOA = [...QUYEN_QUAN_TRI_DON_VI, 'core.user.delete'];
  const oChon = (page: Page, i: number): Locator =>
    page.locator('core-data-grid tbody tr[data-row]').nth(i).locator('td.o-chon input');
  const nutHanhDong = (page: Page, id: string): Locator =>
    page.locator(`core-toolbar [data-action="${id}"]`);
  const ID = [0, 1, 2].map(idNguoiDungThu);

  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, meQuanTriDonVi({ permissions: QUYEN_XOA }), danhSachNguoiDungCoDuLieu()),
  );

  test('chọn dòng: Toolbar sang chế độ chọn cùng chiều cao, đếm số đã chọn; ba nút Khoá · Mở khoá · Xoá đúng thứ tự', async ({
    page,
  }) => {
    await page.goto(DS);
    const thanh = page.locator('core-data-grid > core-toolbar');
    await expect(oChon(page, 0)).toBeVisible();
    const caoTruoc = (await thanh.boundingBox())!.height;
    await oChon(page, 0).check();
    await oChon(page, 1).check();
    await expect(thanh.locator('[data-role="clear-selection"]')).toBeVisible();
    await expect(thanh).toContainText(t('chung.thanhCongCu.daChon', { n: 2 }));
    expect((await thanh.boundingBox())!.height).toBe(caoTruoc);
    const ids = await thanh
      .locator('.phai--chon [data-role="bulk"]')
      .evaluateAll((ds) => ds.map((d) => d.getAttribute('data-action')));
    expect(ids).toEqual(['khoa', 'mo-khoa', 'xoa']);
    await expect(nutHanhDong(page, 'xuat')).toHaveText(t('chung.thanhCongCu.xuatN', { n: 2 }));
  });

  test('Khoá hàng loạt: hộp warning có mô tả; xác nhận gửi bulk-lock mang version từng dòng; xong thì toast, hết chế độ chọn', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(hangLoatNguoiDung('bulk-lock', [ID[0]!, ID[1]!]));
    await page.goto(DS);
    await oChon(page, 0).check();
    await oChon(page, 1).check();
    await nutHanhDong(page, 'khoa').click();
    const hop = page.getByRole('alertdialog');
    await expect(hop).toContainText(t('nguoiDung.hangLoat.khoa.tieuDe', { n: 2 }));
    await expect(hop).toContainText(t('nguoiDung.hangLoat.khoa.moTa'));
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.url().endsWith('/core/users/bulk-lock')),
      hop.getByRole('button', { name: t('nguoiDung.hanhDong.khoa'), exact: true }).click(),
    ]);
    const than = yeuCau.postDataJSON() as { items: { id: string; version: string }[] };
    expect(than.items.map((m) => m.id)).toEqual([ID[0], ID[1]]);
    expect(than.items.every((m) => m.version.length > 0)).toBe(true);
    await expect(
      page.locator('[data-toast-id]').filter({
        hasText: t('nguoiDung.hangLoat.thanhCong', {
          viec: t('nguoiDung.hangLoat.viec.khoa'),
          n: 2,
        }),
      }),
    ).toHaveCount(1);
    await expect(page.locator('core-toolbar [data-role="clear-selection"]')).toHaveCount(0);
  });

  test('Mở khoá hàng loạt: không hỏi, gửi bulk-unlock ngay', async ({ page, apiGia }) => {
    apiGia.khaiBao(hangLoatNguoiDung('bulk-unlock', [ID[2]!]));
    await page.goto(DS);
    await oChon(page, 2).check();
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.url().endsWith('/core/users/bulk-unlock')),
      nutHanhDong(page, 'mo-khoa').click(),
    ]);
    expect((yeuCau.postDataJSON() as { items: { id: string }[] }).items[0]!.id).toBe(ID[2]);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
  });

  test('Xoá hàng loạt có mục hỏng: hộp danger mô tả hậu quả; hộp kết quả warning nêu thành công/tổng; mục hỏng ở lại trong lựa chọn', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      hangLoatNguoiDung('bulk-delete', [ID[0]!, ID[1]!], { [ID[1]!]: 'CORE.USER.DELETE_FAILED' }),
    );
    await page.goto(DS);
    await oChon(page, 0).check();
    await oChon(page, 1).check();
    await nutHanhDong(page, 'xoa').click();
    const hopHoi = page.getByRole('alertdialog');
    await expect(hopHoi).toContainText(t('nguoiDung.hangLoat.xoa.moTa'));
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.url().endsWith('/core/users/bulk-delete')),
      hopHoi.getByRole('button', { name: t('nguoiDung.hanhDong.xoa'), exact: true }).click(),
    ]);
    // `bulk-delete` không mang version (users.md §13).
    expect(yeuCau.postDataJSON()).toEqual({ items: [{ id: ID[0] }, { id: ID[1] }] });
    const viec = t('nguoiDung.hangLoat.viec.xoa');
    const hopKq = page.getByRole('alertdialog', {
      name: t('nguoiDung.hangLoat.motPhan.tieuDe', { viec, thanhCong: 1, tong: 2 }),
    });
    await expect(hopKq).toBeVisible();
    await expect(hopKq).toContainText(t('loi.CORE.USER.DELETE_FAILED'));
    // Hộp kết quả là `warning` không kèm hành động: một nút "Đã hiểu" thay "Đóng" (Dialog.md, hàng Hộp thông báo `warning`).
    await nutDaHieuHop(hopKq).click();
    await expect(page.locator('core-toolbar')).toContainText(
      t('chung.thanhCongCu.daChon', { n: 1 }),
    );
    await expect(oChon(page, 1)).toBeChecked();
    await expect(oChon(page, 0)).not.toBeChecked();
  });

  test('trần 100: chọn 101 dòng → ba nút hàng loạt và "Xuất N" vô hiệu kèm lý do', async ({
    page,
  }) => {
    await page.goto(`${DS}?pageSize=100`);
    await expect(page.locator('core-data-grid tbody tr[data-row]')).toHaveCount(100);
    await page.locator('core-data-grid thead th.o-chon input').check();
    await page
      .getByRole('button', { name: t('chung.phanTrang.trangSo', { trang: 2 }), exact: true })
      .click();
    await expect(page).toHaveURL(/page=2/);
    await oChon(page, 0).check();
    await expect(page.locator('core-toolbar')).toContainText(
      t('chung.thanhCongCu.daChon', { n: 101 }),
    );
    for (const id of ['khoa', 'mo-khoa', 'xoa']) {
      await expect(nutHanhDong(page, id)).toBeDisabled();
      await expect(nutHanhDong(page, id)).toHaveAttribute(
        'data-reason',
        t('chung.thanhCongCu.hangLoatVuotTran', { tran: 100 }),
      );
    }
    await expect(nutHanhDong(page, 'xuat')).toBeDisabled();
    await expect(nutHanhDong(page, 'xuat')).toHaveAttribute(
      'data-reason',
      t('chung.thanhCongCu.xuatVuotTran', { tran: 100 }),
    );
  });

  test('Xuất N: gửi ids đúng các dòng đã chọn, không searchText, không bộ lọc', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(xuatNguoiDungThanhCong());
    await page.goto(`${DS}?status=active`);
    await oChon(page, 0).check();
    await oChon(page, 2).check();
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.url().includes('/core/users/export')),
      page.waitForEvent('download'),
      nutHanhDong(page, 'xuat').click(),
    ]);
    const url = new URL(yeuCau.url());
    expect(url.searchParams.getAll('ids')).toEqual([ID[0], ID[2]]);
    expect(url.searchParams.has('status')).toBe(false);
    expect(url.searchParams.has('searchText')).toBe(false);
    expect(url.searchParams.get('format')).toBe('xlsx');
  });

  test('Xoá ở menu dòng: mục danger cuối menu; hộp danger; xoá xong toast, tải lại', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(xoaNguoiDungThanhCong(ID[1]!));
    await page.goto(DS);
    const nut = page
      .locator('core-data-grid tbody tr[data-row]')
      .nth(1)
      .locator('button[aria-haspopup="menu"]');
    const menu = await moMenuVaKiemConMo(page, nut);
    const muc = menu.getByRole('menuitem');
    await expect(muc.last()).toHaveText(t('nguoiDung.hanhDong.xoa'));
    await muc.last().click();
    const hop = page.getByRole('alertdialog');
    await expect(hop).toContainText(t('nguoiDung.xoa.tieuDe', { tenDangNhap: 'nguoi.dung.2' }));
    await expect(hop).toContainText(t('nguoiDung.xoa.moTa'));
    const soTai = { n: 0 };
    page.on('request', (r) => {
      if (r.method() === 'GET' && /\/core\/users(\?|$)/.test(r.url())) soTai.n++;
    });
    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'DELETE'),
      hop.getByRole('button', { name: t('nguoiDung.xoa.xacNhan'), exact: true }).click(),
    ]);
    expect(yeuCau.url()).toContain(`/core/users/${ID[1]}`);
    await expect(
      page.locator('[data-toast-id]').filter({
        hasText: t('nguoiDung.thongBao.xoaThanhCong', { tenDangNhap: 'nguoi.dung.2' }),
      }),
    ).toHaveCount(1);
    await expect.poll(() => soTai.n).toBe(1);
  });

  test('Xuất N mà không dòng chọn nào còn (422 NO_SELECTED_ROWS): toast lỗi; bỏ chọn tất cả, tải lại', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(xuatNguoiDungKhongConDongChon());
    await page.goto(DS);
    await oChon(page, 0).check();
    await nutHanhDong(page, 'xuat').click();
    // Lỗi 4xx thường của thao tác không tự hiện tại chỗ: toast lỗi (định tuyến lỗi 2026-11-18), không hộp.
    const toast = page.locator('[data-toast-id][data-tone="loi"]').filter({
      hasText: t('loi.CORE.EXPORT.NO_SELECTED_ROWS'),
    });
    await expect(toast).toBeVisible();
    await expect(moiHopThongBao(page)).toHaveCount(0);
    await expect(page.locator('core-toolbar [data-role="clear-selection"]')).toHaveCount(0);
    await expect(oChon(page, 0)).not.toBeChecked();
  });

  test('khung ≤ 700px, chế độ chọn: nút hàng loạt và "Xuất N" chỉ còn icon, chữ là tên truy cập; một hàng', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto(DS);
    await oChon(page, 0).check();
    const phai = page.locator('core-toolbar .phai--chon');
    const nut = phai.locator('button');
    await expect(nut).toHaveCount(4);
    await expect(nutHanhDong(page, 'xoa')).toHaveAccessibleName(t('nguoiDung.hanhDong.xoa'));
    await expect(nutHanhDong(page, 'xuat')).toHaveAccessibleName(
      t('chung.thanhCongCu.xuatN', { n: 1 }),
    );
    const hop = await nut.evaluateAll((ds) =>
      ds.map((d) => {
        const r = d.getBoundingClientRect();
        const chu = d.querySelector('.chu')?.getBoundingClientRect();
        return { top: r.top, w: r.width, h: r.height, chuW: chu?.width ?? 0 };
      }),
    );
    for (const h of hop) {
      expect(Math.abs(h.w - h.h), 'nút vuông — chỉ icon').toBeLessThanOrEqual(1);
      expect(h.chuW, 'chữ ẩn thị giác').toBeLessThanOrEqual(1);
      expect(h.top, 'cùng một hàng').toBe(hop[0]!.top);
    }
  });
});

// Lối vào chi tiết duy nhất là liên kết ở ô tên đăng nhập (Screens/10, sơ đồ danh sách): không rowClick, không nút xem.
test.describe('người dùng — danh sách — lối vào chi tiết', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau()),
  );

  test('ô tên đăng nhập là liên kết tới trang chi tiết; bấm ô khác của dòng không điều hướng', async ({
    page,
  }) => {
    await page.goto(DS);
    const hang = page.locator('tbody tr[data-row]').first();
    await expect(hang.locator('th[scope="row"] a')).toHaveAttribute(
      'href',
      `${DS}/${ID_NGUOI_DUNG_MAU}`,
    );
    await hang.locator('td').first().click();
    await expect(page).toHaveURL(new RegExp(`${DS}$`));
    await hang.locator('th[scope="row"] a').click();
    await expect(page).toHaveURL(new RegExp(`${DS}/${ID_NGUOI_DUNG_MAU}$`));
    await expect(page.locator('h1')).toBeVisible();
  });

  test('mở trang không truy vấn: focus ở ô tìm của Toolbar; mở trang mang truy vấn: focus ở vùng cuộn của lưới', async ({
    page,
  }) => {
    await page.goto(DS);
    await expect(page.locator('core-data-grid [role="search"] input')).toBeFocused();
    await page.goto(`${DS}?status=locked`);
    await expect(page.locator('h1')).toBeVisible();
    const vung = page.locator('core-data-grid .vung-cuon');
    await expect(vung).toHaveAttribute('role', 'region');
    await expect(vung).toBeFocused();
  });
});

// Ô đầu của hộp tạo tự nhận focus lúc hộp hiện (Dialog.md §Accessibility; fe-ui-conventions.md §6.5):
// Tab rời ô khi chưa gõ thì không báo lỗi; gõ rồi xoá hết rồi rời ô thì báo.
test.describe('10-nguoi-dung — hộp tạo — ô đầu tự nhận focus', () => {
  const oTen = (page: Page) => page.locator('input#nd-tao-ten');

  async function moHopTao(page: Page): Promise<void> {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.them'), exact: true }).click();
    await expect(oTen(page)).toBeFocused();
  }

  test('Tab rời ô đầu khi chưa gõ: không dòng lỗi, aria-invalid không bật', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    await moHopTao(page);
    await page.keyboard.press('Tab');
    await expect(oTen(page)).not.toBeFocused();
    await expect(oTen(page)).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('core-form-field:has(input#nd-tao-ten) [role="alert"]')).toHaveCount(
      0,
    );
  });

  test('gõ rồi xoá hết rồi Tab rời ô: báo lỗi', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    await moHopTao(page);
    await page.keyboard.type('a');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Tab');
    await expect(oTen(page)).toHaveAttribute('aria-invalid', 'true');
  });
});

// Hộp thoại md "Thêm người dùng" (Design/Screens/10-nguoi-dung.md mục *Hộp thoại "Thêm người dùng"*): modal có tên là
// tiêu đề, không nút ✕, chân Huỷ rồi nút chính; đóng khi chưa đổi thì đi ngay và trả focus về nút mở, khi đã đổi thì
// hỏi trước; bấm nền không đóng; Enter trong một ô gửi form dù nút chính nằm ngoài <form>.
phuDialogTao({
  ten: '10-nguoi-dung — hộp tạo — khung, đóng, trả focus, Enter',
  // Mở hộp tạo gọi `GET /core/roles?page=1&pageSize=1` để biết đơn vị đã có vai trò chưa (ADR-0159, Screens/10 hộp "Thêm người dùng").
  ca: [...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu()],
  moHop: async (page) => {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.them'), exact: true }).click();
    await expect(page.locator('input#nd-tao-ten')).toBeFocused();
  },
  oDau: (page) => page.locator('input#nd-tao-ten'),
  nutMo: (page) => page.getByRole('button', { name: t('nguoiDung.hanhDong.them'), exact: true }),
  moTaNutMo: 'nút "Thêm mới"',
  tieuDe: t('nguoiDung.form.tieuDeTao'),
  nhanNutChinh: t('nguoiDung.form.xacNhanTao'),
  idForm: 'hop-tao-nguoi-dung-form',
  giaTriGo: 'an.nguyen',
});

// Hộp "Thêm người dùng": ô Vai trò chọn nhiều, BẮT BUỘC ít nhất một (ADR-0159; Screens/10 mục *Hộp "Thêm người dùng"*, *Ô chọn
// vai trò*); mở ô là tải danh sách (ngưỡng 0); đơn vị chưa có vai trò thì có lời nhắc kèm đường tới "Thêm vai trò". Hộp "Gán vai
// trò" riêng đã gỡ — vai trò chỉ gán ở form Thêm/Sửa người dùng.
test.describe('10-nguoi-dung — hộp tạo — ô Vai trò (chọn nhiều, bắt buộc)', () => {
  const hop = (page: Page) => page.getByRole('dialog');
  const oVaiTro = (page: Page) => hop(page).getByRole('combobox');

  async function moHopTao(page: Page): Promise<void> {
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.them'), exact: true }).click();
    await expect(page.locator('input#nd-tao-ten')).toBeFocused();
  }

  test('mở ô Vai trò: danh sách vai trò hiện ngay, chưa gõ gì — một request searchText rỗng', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    const tim: (string | null)[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (
        r.method() === 'GET' &&
        u.pathname.endsWith('/core/roles') &&
        u.searchParams.has('searchText')
      ) {
        tim.push(u.searchParams.get('searchText'));
      }
    });
    await moHopTao(page);

    await oVaiTro(page).click();

    await expect(page.getByRole('option').first()).toBeVisible();
    expect(tim).toStrictEqual(['']);
  });

  test('chọn hai vai trò: cả hai hiện trong ô (chọn nhiều), ô vẫn mở lại được', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    await moHopTao(page);
    await oVaiTro(page).click();
    await page.getByRole('option', { name: /Nhân viên/ }).click();
    await oVaiTro(page).click();
    await page.getByRole('option', { name: /Kế toán trưởng/ }).click();

    await expect(hop(page).getByText('Nhân viên', { exact: true })).toBeVisible();
    await expect(hop(page).getByText('Kế toán trưởng', { exact: true })).toBeVisible();
  });

  test('điền đủ ba ô còn lại mà chưa chọn vai trò, bấm Tạo: không gọi API, lỗi bắt buộc dưới ô Vai trò', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    await moHopTao(page);
    await page.locator('input#nd-tao-ten').fill('an.nguyen');
    await page.locator('input#nd-tao-email').fill('an.nguyen@don-vi-mau.example');
    await page.locator('input#nd-tao-ho-ten').fill('Nguyễn Văn An');
    await hop(page)
      .getByRole('button', { name: t('chung.matKhauTam.tao'), exact: true })
      .click();

    // POST /core/users không khai báo: nếu FE gọi, lưới H2 đỏ nêu request đó.
    await hop(page)
      .getByRole('button', { name: t('nguoiDung.form.xacNhanTao'), exact: true })
      .click();

    const truong = hop(page)
      .locator('core-form-field')
      .filter({ hasText: t('nguoiDung.form.vaiTro') });
    await expect(truong).toContainText(t('loi.CORE.CLIENT.VALIDATION_REQUIRED'));
    await expect(oVaiTro(page)).toBeFocused();
  });

  test('đơn vị chưa có vai trò nào: lời nhắc tạo vai trò kèm đường tới "Thêm vai trò"', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroRong());

    await moHopTao(page);

    await expect(hop(page)).toContainText(t('nguoiDung.form.chuaCoVaiTro'));
    await expect(
      hop(page).getByRole('link', { name: t('nguoiDung.form.themVaiTro'), exact: true }),
    ).toHaveAttribute('href', '/quan-tri/vai-tro');
  });

  test('menu ⋯ của hàng không còn mục "Gán vai trò" — vai trò sửa trong hộp Sửa người dùng', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu());
    await page.goto(DS);
    const hang = page.locator('tbody tr[data-row]').first();

    const menu = await moMenuVaKiemConMo(page, hang.locator('button[aria-haspopup="menu"]'));

    await expect(menu.getByRole('menuitem', { name: /Gán vai trò/ })).toHaveCount(0);
  });
});

// Ô mật khẩu tạm có thêm hai nút phụ "Tạo mật khẩu" và "Sao chép" (Components/FormField.md khối *Ô mật khẩu tạm*): ở hàng riêng
// dưới ô, nên chọn nút theo TÊN truy cập, không theo vị trí trong hộp. Hộp tạo người dùng là một trong năm nơi dùng.
test.describe('10-nguoi-dung — hộp tạo — ô Mật khẩu tạm: Tạo mật khẩu, Sao chép', () => {
  const hop = (page: Page) => page.getByRole('dialog');
  const oMk = (page: Page) => page.locator('input#nd-tao-mk');
  const nutTao = (page: Page) =>
    hop(page).getByRole('button', { name: t('chung.matKhauTam.tao'), exact: true });
  const nutSaoChep = (page: Page) =>
    hop(page).getByRole('button', { name: t('chung.matKhauTam.saoChep'), exact: true });

  test.beforeEach(async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu());
    await page.goto(DS);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.them'), exact: true }).click();
    await expect(page.locator('input#nd-tao-ten')).toBeFocused();
  });

  test('lúc ô còn trống: có hai nút; "Sao chép" khoá, "Tạo mật khẩu" mở; ô ở chế độ ẩn', async ({
    page,
  }) => {
    await expect(nutTao(page)).toBeEnabled();
    await expect(nutSaoChep(page)).toBeDisabled();
    await expect(oMk(page)).toHaveAttribute('type', 'password');
  });

  test('bấm "Tạo mật khẩu": ô có mật khẩu 16 ký tự, chuyển sang hiện chữ, nút hiện/ẩn đổi thành "Ẩn mật khẩu", "Sao chép" mở, focus ở lại nút', async ({
    page,
  }) => {
    await nutTao(page).click();

    await expect(oMk(page)).toHaveAttribute('type', 'text');
    await expect(oMk(page)).toHaveValue(/^\S{16}$/);
    await expect(hop(page).getByRole('button', { name: t('xacThuc.matKhau.an') })).toBeVisible();
    await expect(nutSaoChep(page)).toBeEnabled();
    await expect(nutTao(page), 'focus ở lại nút vừa bấm, không nhảy sang ô').toBeFocused();
  });

  test('bấm "Tạo mật khẩu" lần nữa: sinh mật khẩu mới thay giá trị cũ', async ({ page }) => {
    await nutTao(page).click();
    const truoc = await oMk(page).inputValue();

    await nutTao(page).click();

    expect(await oMk(page).inputValue()).not.toBe(truoc);
    await expect(oMk(page)).toHaveValue(/^\S{16}$/);
  });

  test('bấm "Sao chép" khi ô đã có mật khẩu: nhãn nút đổi thành "Đã sao chép"', async ({
    page,
  }) => {
    await nutTao(page).click();

    await nutSaoChep(page).click();

    await expect(
      hop(page).getByRole('button', { name: t('chung.matKhauTam.daSaoChep'), exact: true }),
    ).toBeVisible();
  });
});

// Lớp nổi neo dưới giảm chuyển động (project `rong-sang` đặt `reducedMotion: 'reduce'`): menu hàng và bảng gợi ý
// của hộp "Sửa người dùng" (ô vai trò) phải còn mở sau khi hiện. Hồi quy: lớp nổi để tại chỗ trong khung cuộn bị cú cuộn của chính nó
// đóng sau ~15ms; component mới dựng lớp nổi ở lớp phủ CDK (`shared/components/menu`, `combobox`).
test.describe('người dùng — danh sách — lớp nổi neo khi giảm chuyển động', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu()),
  );

  async function nutMenuDongDau(page: Page) {
    await page.goto(DS);
    // Thao tác hàng luôn hiện (Fiori) — không cần rê chuột vào hàng.
    const hang = page.locator('tbody tr[data-row]').first();
    return hang.locator('button[aria-haspopup="menu"]');
  }

  test('menu hàng: mở xong còn mở, role=menu, chọn được mục', async ({ page }) => {
    const menu = await moMenuVaKiemConMo(page, await nutMenuDongDau(page));
    await menu.getByRole('menuitem', { name: t('nguoiDung.hanhDong.khoa') }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expect(page.getByRole('menu')).toHaveCount(0);
  });

  test('bảng gợi ý trong hộp "Sửa người dùng": hiện, còn mở, chọn được gợi ý', async ({ page }) => {
    await page.goto(DS);
    await page
      .locator('tbody tr[data-row]')
      .first()
      .getByRole('button', { name: /^Sửa người dùng/ })
      .click();
    const o = page.getByRole('dialog').getByRole('combobox');
    await expect(o).toBeVisible();
    await o.click();
    await o.pressSequentially('Nh');
    const danhSach = page.locator('.core-combobox__listbox[role="listbox"]');
    const chip = page.locator('.core-combobox__token');
    const soChipTruoc = await chip.count();
    await expect(danhSach).toBeVisible();
    await choLopNoiDungYen(page);
    await expect(danhSach).toBeVisible();
    await expect(o).toHaveAttribute('aria-expanded', 'true');
    await danhSach.getByRole('option', { name: 'Nhân viên' }).click();
    await expect(chip).toHaveCount(soChipTruoc + 1);
  });
});

// =====================================================================================================================
// Màn chi tiết — Object Page, menu ⋯, 403 và 404, nút quay lại (Screens/10-nguoi-dung.md §"Chi tiết người dùng";
// Components/ObjectPage.md §Accessibility, *Cần chốt* 4: e2e cho thanh dính, snapping, focus không bị che).
// =====================================================================================================================
const CHI_TIET = `${DS}/${ID_NGUOI_DUNG_MAU}`;
const thanhNeo = (page: Page): Locator => page.locator('core-object-page .core-object-page__bar');
const neo = (page: Page): Locator => page.locator('core-object-page .core-object-page-nav__item');
const phanTu = (page: Page, id: string): Locator => page.locator(`core-object-page section#${id}`);
const tieuDePhan = (page: Page, id: string): Locator => phanTu(page, id).locator('h2');
const nutMenuChiTiet = (page: Page, tenDangNhap: string): Locator =>
  page.getByRole('button', { name: t('nguoiDung.menu.moMenu', { tenDangNhap }) });

/**
 * Khung nhìn đủ thấp để `main` cuộn được với nội dung của trang chi tiết (ListScreen.md §4: `main` là vùng cuộn dọc).
 * 320 thay 360 khi hộp header rỗng của ObjectPage hết vẽ (trang này không chiếu `[coreObjectPageHeader]`): nội dung
 * ngắn đi một hộp nên khung cũ chỉ còn cuộn được 137px, dưới ngưỡng 150px của ca thanh neo dính. 300 thay 320 sau lô 3
 * (đầu trang Fiori gọn hơn, đo 2026-11-12: `main` cao 268, nội dung 415 — chỉ cuộn được 147px): chỉ đổi khung để đủ
 * chỗ cuộn, mọi khẳng định của các ca giữ nguyên. 220 thay 300 sau đợt đổi giao diện iOS gọn (ADR-0143, mật độ gọn:
 * hàng, thanh công cụ thấp hơn — đo 2026-11-16: ở 300 `main` chỉ cuộn được 94px, dưới ngưỡng 150px): cùng lý do. 200 thay
 * 220 khi hàng chính của đầu trang lên thẻ thanh đầu (ADR-0172; đo 2026-11-23: ở 220 `main` chỉ cuộn được 146px, vùng nội
 * dung hết hàng tiêu đề): cùng lý do, mọi khẳng định giữ nguyên.
 */
async function khungThap(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 200 });
}

async function mainCuonDuoc(page: Page): Promise<number> {
  return page.locator('main').evaluate((m) => m.scrollHeight - m.clientHeight);
}

/** Phần tử có đang nằm trên cùng tại tâm của nó — tức không bị thanh dính hay lớp nào khác che (WCAG 2.2 SC 2.4.11). */
async function khongBiChe(muc: Locator): Promise<boolean> {
  return muc.evaluate((el) => {
    const hop = el.getBoundingClientRect();
    const tam = document.elementFromPoint(hop.left + hop.width / 2, hop.top + hop.height / 2);
    return tam !== null && (el === tam || el.contains(tam));
  });
}

test.describe('người dùng — chi tiết — Object Page', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, chiTietNguoiDungMau()));

  test('thanh neo là nav có tên, hai neo đúng thứ tự, neo đầu aria-current, mỗi phần là section có tên theo h2', async ({
    page,
  }) => {
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('core-object-page nav.core-object-page-nav')).toHaveAccessibleName(
      /.+/,
    );
    await expect(neo(page)).toHaveText([
      t('nguoiDung.chiTietTrang.theThongTin'),
      t('nguoiDung.chiTietTrang.theVaiTro'),
    ]);
    await expect(neo(page).nth(0)).toHaveAttribute('aria-current', 'true');
    await expect(neo(page).nth(1)).not.toHaveAttribute('aria-current', 'true');
    // Đích neo là `<button>`, không phải `<a href="#id">` (ObjectPage.md §Accessibility: `<base href>` sẽ điều hướng khỏi trang).
    await expect(page.locator('core-object-page .core-object-page-nav a')).toHaveCount(0);
    for (const [id, tieuDe] of [
      ['thong-tin', t('nguoiDung.chiTietTrang.theThongTin')],
      ['vai-tro', t('nguoiDung.chiTietTrang.theVaiTro')],
    ] as const) {
      await expect(page.getByRole('region', { name: tieuDe })).toHaveAttribute('id', id);
      await expect(tieuDePhan(page, id)).toHaveText(tieuDe);
    }
    // Không khối tóm tắt, không thanh chân, không nút ghim (Screens/10 sơ đồ chi tiết).
    await expect(
      page.locator(
        'core-object-page .core-object-page__pin, core-object-page .core-object-page__toggle',
      ),
    ).toHaveCount(0);
    await expect(page.locator('core-object-page .core-object-page__footer > *')).toHaveCount(0);
  });

  test('thanh neo dính: cuộn main xuống thì thanh đứng yên sát đỉnh vùng cuộn, không trôi theo nội dung', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    const cuon = await mainCuonDuoc(page);
    expect(cuon, 'cần đủ nội dung để main cuộn').toBeGreaterThan(150);
    await expect(thanhNeo(page)).toHaveCSS('position', 'sticky');
    const main = page.locator('main');
    const dinhMain = (await main.boundingBox())!.y;
    const yBar = async () => (await thanhNeo(page).boundingBox())!.y;
    const yNghi = await yBar();
    await main.evaluate((m) => (m.scrollTop = m.scrollHeight));
    await expect.poll(() => main.evaluate((m) => m.scrollTop)).toBeGreaterThan(150);
    const yCuoi = await yBar();
    expect(
      yNghi - yCuoi,
      'thanh phải đã lên cao hơn chỗ nghỉ — tức là dính lại, không cuộn mất',
      // 40 thay 50: hàng chính của đầu trang lên thẻ thanh đầu (ADR-0172) nên trên thanh neo chỉ còn đường dẫn và đệm —
      // đo 2026-11-23: thanh chỉ cách đỉnh vùng cuộn đúng 50px lúc nghỉ. Ngưỡng vẫn nói "đã lên rõ rệt"; vị trí dính
      // đúng đỉnh vùng cuộn do hai khẳng định ngay dưới canh.
    ).toBeGreaterThanOrEqual(40);
    // Chừa tối đa đệm của main phía trên (trình duyệt tính đệm của vùng cuộn vào vị trí dính): không trôi khỏi đỉnh.
    expect(yCuoi - dinhMain, 'thanh dính không sát đỉnh vùng cuộn').toBeLessThanOrEqual(32);
    expect(yCuoi, 'thanh không được tụt ra khỏi khung nhìn').toBeGreaterThanOrEqual(dinhMain);
    await main.evaluate((m) => (m.scrollTop = m.scrollHeight - 40));
    await expect.poll(yBar).toBeCloseTo(yCuoi, 0);
  });

  test('bấm neo "Vai trò": cuộn tới phần, tiêu đề h2 nhận focus, neo đó thành aria-current', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.locator('main').evaluate((m) => m.scrollTop)).toBe(0);
    await neo(page).nth(1).click();
    await expect(tieuDePhan(page, 'vai-tro')).toBeFocused();
    await expect(neo(page).nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(neo(page).nth(0)).not.toHaveAttribute('aria-current', 'true');
    expect(
      await page.locator('main').evaluate((m) => m.scrollTop),
      'main phải đã cuộn',
    ).toBeGreaterThan(0);
    // Phần đích nằm DƯỚI thanh dính, không bị thanh che đỉnh.
    const duoiThanh = (await thanhNeo(page).boundingBox())!;
    const phan = (await phanTu(page, 'vai-tro').boundingBox())!;
    expect(phan.y, 'đỉnh phần "Vai trò" không nằm dưới thanh dính').toBeGreaterThanOrEqual(
      duoiThanh.y + duoiThanh.height - 1,
    );
  });

  test('bấm neo "Thông tin tài khoản" khi đang ở cuối trang: cuộn ngược lên, neo đầu thành aria-current', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await neo(page).nth(1).click();
    await expect(neo(page).nth(1)).toHaveAttribute('aria-current', 'true');
    await neo(page).nth(0).click();
    await expect(tieuDePhan(page, 'thong-tin')).toBeFocused();
    await expect(neo(page).nth(0)).toHaveAttribute('aria-current', 'true');
    await expect(neo(page).nth(1)).not.toHaveAttribute('aria-current', 'true');
  });

  test('scroll-spy: cuộn tới đáy trang thì neo của phần cuối thành aria-current, không thông báo', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('main').evaluate((m) => (m.scrollTop = m.scrollHeight));
    await expect(neo(page).nth(1)).toHaveAttribute('aria-current', 'true');
    // Đổi neo do cuộn không đưa focus đi đâu và không thêm vùng aria-live (ObjectPage.md: scroll-spy không thông báo).
    await expect(page.locator('core-object-page [aria-live]')).toHaveCount(0);
  });

  test('focus không bị che: tiêu đề phần đích của neo nằm trên cùng tại tâm của nó, cho cả hai neo', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await neo(page).nth(1).click();
    await expect(tieuDePhan(page, 'vai-tro')).toBeFocused();
    expect(await khongBiChe(tieuDePhan(page, 'vai-tro')), 'h2 "Vai trò" bị thanh dính che').toBe(
      true,
    );
    await neo(page).nth(0).click();
    await expect(tieuDePhan(page, 'thong-tin')).toBeFocused();
    expect(
      await khongBiChe(tieuDePhan(page, 'thong-tin')),
      'h2 "Thông tin" bị thanh dính che',
    ).toBe(true);
  });

  test('scroll-margin-block-start của phần bằng chiều cao thanh dính phía trên (ObjectPage.md §Accessibility, dòng *Focus không bị che*)', async ({
    page,
  }) => {
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    const [chuaTren, cao] = await page.locator('core-object-page').evaluate((goc) => {
      const phan = goc.querySelector<HTMLElement>('section#vai-tro')!;
      const bar = goc.querySelector<HTMLElement>('.core-object-page__bar')!;
      return [parseFloat(getComputedStyle(phan).scrollMarginTop), bar.offsetHeight];
    });
    expect(chuaTren).toBeGreaterThanOrEqual(cao);
  });

  test('Tab bằng bàn phím tới nút "Sửa" ở đầu trang: nút nằm trên cùng, không bị thanh dính che', async ({
    page,
  }) => {
    await khungThap(page);
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    const nutGan = page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true });
    let toi = false;
    for (let i = 0; i < 30 && !toi; i++) {
      await page.keyboard.press('Tab');
      toi = await nutGan.evaluate((n) => n === document.activeElement);
    }
    expect(toi, 'Tab phải tới được nút "Sửa"').toBe(true);
    expect(await khongBiChe(nutGan), 'nút "Sửa" bị thanh dính che khi nhận focus').toBe(true);
  });

  test('phần Thông tin: đủ nhãn trường chỉ đọc; người dùng bình thường không có dòng "Khoá"', async ({
    page,
  }) => {
    await page.goto(CHI_TIET);
    const phan = phanTu(page, 'thong-tin');
    await expect(phan).toContainText(t('nguoiDung.cot.tenDangNhap'));
    await expect(phan).toContainText(t('nguoiDung.cot.hoTen'));
    await expect(phan).toContainText(t('nguoiDung.chiTietTrang.buocDoiMatKhau'));
    await expect(phan).not.toContainText(t('nguoiDung.chiTietTrang.khoa'));
  });
});

test.describe('người dùng — chi tiết — trạng thái của tài khoản', () => {
  test('người dùng bị khoá bởi quản trị: phần Thông tin có dòng "Khoá" nói "Quản trị khoá"', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungBiKhoa());
    await page.goto(`${DS}/${ID_NGUOI_DUNG_BI_KHOA}`);
    const phan = phanTu(page, 'thong-tin');
    await expect(phan).toContainText(t('nguoiDung.chiTietTrang.khoa'));
    await expect(phan).toContainText(t('nguoiDung.khoa.boiQuanTri'));
    await expect(page.locator(`${HANG_CHINH} core-tag`)).toHaveText(
      t('nguoiDung.trangThai.daKhoa'),
    );
    // Screens/10 sơ đồ chi tiết: Tag ở đầu trang là ObjectStatus `inverted`.
    await expect(page.locator(`${HANG_CHINH} core-tag`)).toHaveAttribute('data-inverted');
  });

  test('mustChangePassword: Alert warning ngay dưới PageHeader, phần Vai trò rỗng hiện câu "Chưa có vai trò" và không có nút gán riêng (vai trò sửa trong hộp Sửa)', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungBuocDoiMatKhau());
    await page.goto(`${DS}/${ID_NGUOI_DUNG_BUOC_DOI_MAT_KHAU}`);
    const canhBao = page.locator('core-alert').first();
    await expect(canhBao).toContainText(t('nguoiDung.chiTietTrang.bannerDoiMatKhau'));
    // Tối đa một thông báo cấp đối tượng.
    await expect(page.locator('core-alert')).toHaveCount(1);
    const vaiTro = phanTu(page, 'vai-tro');
    await expect(vaiTro).toContainText(t('nguoiDung.vaiTro.chuaCo'));
    await expect(vaiTro.getByRole('button')).toHaveCount(0);
  });

  test('mở trang: focus ở tiêu đề trang (PageHeader.focusTitle)', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeFocused();
  });
});

test.describe('người dùng — chi tiết — menu ⋯ ở đầu trang', () => {
  test('người dùng đang hoạt động: ⋯ gom "Đặt lại mật khẩu", "Khoá tài khoản" và "Buộc đăng xuất…", đúng thứ tự, "Sửa" đứng riêng ngoài menu', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await expect(
      page
        .locator(HANG_CHINH)
        .getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }),
    ).toBeVisible();
    const nut = nutMenuChiTiet(page, 'nguoi.dung.1');
    await expect(nut).toHaveAttribute('aria-haspopup', 'menu');
    const menu = await moMenuVaKiemConMo(page, nut);
    await expect(menu.getByRole('menuitem')).toHaveText([
      t('nguoiDung.hanhDong.datLaiMatKhau'),
      t('nguoiDung.hanhDong.khoa'),
      t('nguoiDung.hanhDong.buocDangXuat'),
    ]);
  });

  test('người dùng đã khoá: ⋯ gom "Đặt lại mật khẩu", "Mở khoá" và "Buộc đăng xuất…" (không còn "Khoá tài khoản")', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungBiKhoa());
    await page.goto(`${DS}/${ID_NGUOI_DUNG_BI_KHOA}`);
    await expect(page.locator('h1')).toBeVisible();
    const menu = await moMenuVaKiemConMo(page, nutMenuChiTiet(page, 'nguoi.dung.3'));
    await expect(menu.getByRole('menuitem')).toHaveText([
      t('nguoiDung.hanhDong.datLaiMatKhau'),
      t('nguoiDung.hanhDong.moKhoa'),
      t('nguoiDung.hanhDong.buocDangXuat'),
    ]);
  });

  test('chọn "Khoá tài khoản": hộp xác nhận mở; Huỷ đóng hộp và trả focus về nút ⋯', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    const nut = nutMenuChiTiet(page, 'nguoi.dung.1');
    const menu = await moMenuVaKiemConMo(page, nut);
    await menu.getByRole('menuitem', { name: t('nguoiDung.hanhDong.khoa') }).click();
    const hop = page.getByRole('alertdialog');
    await expect(hop).toBeVisible();
    await expect(hop).toContainText(t('nguoiDung.khoa.tieuDe', { tenDangNhap: 'nguoi.dung.1' }));
    await hop.getByRole('button', { name: t('chung.huy') }).click();
    await expect(hop).toHaveCount(0);
    await expect(nut).toBeFocused();
  });

  // Screens/10 *Xoá một người dùng*: mục "Xoá" `danger` cuối menu ⋯; xoá xong về danh sách GIỮ truy vấn.
  test('có core.user.delete: "Xoá" cuối menu ⋯; xác nhận → DELETE, về danh sách giữ truy vấn', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      ...kb,
      meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, 'core.user.delete'] }),
      chiTietNguoiDungMau(),
      danhSachNguoiDungCoDuLieu(),
      xoaNguoiDungThanhCong(ID_NGUOI_DUNG_MAU),
    );
    await page.goto(`${CHI_TIET}?status=active`);
    const menu = await moMenuVaKiemConMo(page, nutMenuChiTiet(page, 'nguoi.dung.1'));
    await expect(menu.getByRole('menuitem').last()).toHaveText(t('nguoiDung.hanhDong.xoa'));
    await menu.getByRole('menuitem').last().click();
    const hop = page.getByRole('alertdialog');
    await expect(hop).toContainText(t('nguoiDung.xoa.moTa'));
    await Promise.all([
      page.waitForRequest((r) => r.method() === 'DELETE'),
      hop.getByRole('button', { name: t('nguoiDung.xoa.xacNhan'), exact: true }).click(),
    ]);
    await expect(page).toHaveURL(new RegExp(`${DS}\\?status=active$`));
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.tieuDe'));
  });

  test('chọn "Đặt lại mật khẩu": hộp mở với focus ở ô Mật khẩu tạm; Esc trả focus về nút ⋯', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    const nut = nutMenuChiTiet(page, 'nguoi.dung.1');
    const menu = await moMenuVaKiemConMo(page, nut);
    await menu.getByRole('menuitem', { name: t('nguoiDung.hanhDong.datLaiMatKhau') }).click();
    const hop = page.getByRole('dialog');
    await expect(hop).toBeVisible();
    await expect(hop.locator('input[type="password"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(hop).toHaveCount(0);
    await expect(nut).toBeFocused();
  });

  test('hộp "Đặt lại mật khẩu": có "Tạo mật khẩu" và "Sao chép" (theo tên truy cập); Tạo điền mật khẩu 16 ký tự, Sao chép mở', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    const menu = await moMenuVaKiemConMo(page, nutMenuChiTiet(page, 'nguoi.dung.1'));
    await menu.getByRole('menuitem', { name: t('nguoiDung.hanhDong.datLaiMatKhau') }).click();
    const hop = page.getByRole('dialog');
    const nutSaoChep = hop.getByRole('button', {
      name: t('chung.matKhauTam.saoChep'),
      exact: true,
    });
    await expect(nutSaoChep).toBeDisabled();

    await hop.getByRole('button', { name: t('chung.matKhauTam.tao'), exact: true }).click();

    await expect(hop.getByLabel(t('nguoiDung.form.matKhauTam'))).toHaveValue(/^\S{16}$/);
    await expect(nutSaoChep).toBeEnabled();
  });

  test('bấm "Sửa": hộp mở với focus ở ô Email (ô sửa được đầu tiên)', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau());
    await page.goto(CHI_TIET);
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }).click();
    const hop = page.getByRole('dialog');
    await expect(hop).toBeVisible();
    await expect(hop.getByLabel(t('nguoiDung.form.email'))).toBeFocused();
  });

  // Dialog.md mục *Hộp thoại có form*: nút chính ngoài <form> gắn vào form qua `form=`, nên Enter trong một ô nhập một dòng
  // phải gửi form — như bấm Lưu: đúng MỘT PUT, hộp đóng, toast thành công, focus về nút "Sửa".
  test('hộp Sửa: Enter trong ô Họ tên gửi form đúng một lần — hộp đóng, toast "đã lưu", như bấm Lưu', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau(), suaNguoiDungThanhCong(ID_NGUOI_DUNG_MAU));
    const dsPut: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'PUT') dsPut.push(r.url());
    });
    await page.goto(CHI_TIET);
    const nutSua = page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true });
    await nutSua.click();
    const hop = page.getByRole('dialog');
    await expect(hop.getByLabel(t('nguoiDung.form.email'))).toBeFocused();

    await hop.getByLabel(t('nguoiDung.form.hoTen')).fill('Tên mới do thử Enter');
    await page.keyboard.press('Enter');

    await expect(hop).toHaveCount(0);
    await expect(
      page.locator('[data-toast-id]').filter({ hasText: t('nguoiDung.thongBao.suaThanhCong') }),
    ).toHaveCount(1);
    await expect(nutSua).toBeFocused();
    expect(dsPut, 'Enter gửi đúng một PUT').toHaveLength(1);
    expect(dsPut[0]).toContain(`/core/users/${ID_NGUOI_DUNG_MAU}`);
  });

  test('xem CHÍNH MÌNH: không "Khoá tài khoản", không "Đặt lại mật khẩu" nên không có nút ⋯; "Sửa" vẫn có', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungChinhMinh());
    await page.goto(`${DS}/${ID_NGUOI_DUNG_CHINH_MINH}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(
      page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }),
    ).toBeVisible();
    await expect(nutMenuChiTiet(page, 'an.nv')).toHaveCount(0);
  });

  test('thiếu core.user.lock và core.user.reset-password: không vẽ nút ⋯ (menu không còn mục nào)', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      ...kb,
      chiTietNguoiDungMau(),
      meQuanTriDonVi({
        permissions: QUYEN_QUAN_TRI_DON_VI.filter(
          (q) => q !== 'core.user.lock' && q !== 'core.user.reset-password',
        ),
      }),
    );
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await expect(
      page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }),
    ).toBeVisible();
    await expect(nutMenuChiTiet(page, 'nguoi.dung.1')).toHaveCount(0);
  });

  test('chỉ có quyền đọc: không "Sửa", không ⋯', async ({ page, apiGia }) => {
    apiGia.khaiBao(
      ...kb,
      chiTietNguoiDungMau(),
      meQuanTriDonVi({ permissions: ['core.user.read'] }),
    );
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await expect(phanTu(page, 'vai-tro')).toBeVisible();
    await expect(
      page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }),
    ).toHaveCount(0);
    await expect(nutMenuChiTiet(page, 'nguoi.dung.1')).toHaveCount(0);
  });

  test('thiếu core.user.assign-role: hộp Sửa vẫn mở, ô "Vai trò" CHỈ ĐỌC kèm gợi ý — không ẩn', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      ...kb,
      chiTietNguoiDungMau(),
      meQuanTriDonVi({
        permissions: QUYEN_QUAN_TRI_DON_VI.filter((q) => q !== 'core.user.assign-role'),
      }),
    );
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: t('nguoiDung.hanhDong.sua'), exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText(t('nguoiDung.form.vaiTroChiDoc'));
  });
});

test.describe('người dùng — chi tiết — 404 và 403 thay thân trang', () => {
  test('404: EmptyState record-not-found là h2, đường đi tiếp là liên kết về danh sách; không Object Page, không nhóm hành động', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungKhongTimThay(ID_KHONG_TON_TAI));
    await page.goto(`${DS}/${ID_KHONG_TON_TAI}`);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.chiTiet'));
    await expect(
      page.getByRole('heading', { level: 2, name: t('nguoiDung.chiTietTrang.khongTimThay') }),
    ).toBeVisible();
    await expect(page.locator('core-empty-state')).toContainText(
      t('nguoiDung.chiTietTrang.khongTimThayMoTa'),
    );
    await expect(page.locator('core-object-page')).toHaveCount(0);
    // Ca dương cùng phạm vi: hàng chính có mặt (tiêu đề, nút quay lại) — ca đếm 0 không xanh rỗng khi hàng chính vắng.
    await expect(page.locator(`${HANG_CHINH} h1`)).toHaveCount(1);
    await expect(page.locator(`${HANG_CHINH} a`)).toHaveCount(1);
    await expect(page.locator(NUT_TRONG_DAU_TRANG)).toHaveCount(0);
    const lienKet = page.getByRole('link', { name: t('nguoiDung.chiTietTrang.veDanhSach') });
    await expect(lienKet).toHaveAttribute('href', DS);
    // Nút quay lại của PageHeader vẫn còn.
    await expect(
      page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') }),
    ).toBeVisible();
  });

  test('404: bấm "Về danh sách người dùng" tới đúng danh sách', async ({ page, apiGia }) => {
    apiGia.khaiBao(
      ...kb,
      chiTietNguoiDungKhongTimThay(ID_KHONG_TON_TAI),
      danhSachNguoiDungCoDuLieu(),
    );
    await page.goto(`${DS}/${ID_KHONG_TON_TAI}`);
    await page.getByRole('link', { name: t('nguoiDung.chiTietTrang.veDanhSach') }).click();
    await expect(page).toHaveURL(new RegExp(`${DS}$`));
    await expect(page.locator('core-data-grid')).toBeVisible();
  });

  test('403: EmptyState no-permission là h2, không nút và không liên kết; không Object Page, không nhóm hành động', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungKhongCoQuyen(ID_NGUOI_DUNG_MAU));
    await page.goto(CHI_TIET);
    // 403 `CORE.AUTH.*` là lớp lỗi xuyên suốt: interceptor LUÔN mở hộp thông báo lỗi (ADR-0094, ADR-0142) — hộp modal
    // làm phần còn lại của trang `inert`; đóng nó rồi mới đọc thân trang theo vai.
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    await nutDongHop(hop).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.chiTiet'));
    const trong = page.locator('core-empty-state');
    await expect(
      trong.getByRole('heading', { level: 2, name: t('nguoiDung.chiTietTrang.khongCoQuyen') }),
    ).toBeVisible();
    await expect(trong).toContainText(t('nguoiDung.chiTietTrang.khongCoQuyenMoTa'));
    await expect(trong.locator('button, a')).toHaveCount(0);
    await expect(page.locator('core-object-page')).toHaveCount(0);
    await expect(page.locator(`${HANG_CHINH} h1`)).toHaveCount(1);
    await expect(page.locator(`${HANG_CHINH} a`)).toHaveCount(1);
    await expect(page.locator(NUT_TRONG_DAU_TRANG)).toHaveCount(0);
    await expect(
      page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') }),
    ).toBeVisible();
  });

  test('danh sách 403: EmptyState no-permission, không nút', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungKhongCoQuyen());
    await page.goto(DS);
    const trong = page.locator('core-data-grid core-empty-state');
    await expect(trong).toContainText(t('nguoiDung.loi.khongCoQuyen'));
    await expect(trong.locator('button, a')).toHaveCount(0);
  });
});

test.describe('người dùng — chi tiết — nút quay lại', () => {
  test('nút quay lại và mục "Người dùng" của đường dẫn đều là liên kết về danh sách', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau(), danhSachNguoiDungCoDuLieu());
    await page.goto(CHI_TIET);
    await expect(page.locator('h1')).toBeVisible();
    const quayLai = page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') });
    await expect(quayLai).toHaveAttribute('href', DS);
    const duongDan = page
      .locator('core-page-header')
      .getByRole('link', { name: t('nguoiDung.tieuDe'), exact: true });
    await expect(duongDan).toHaveAttribute('href', DS);
  });

  test('bấm nút quay lại: về danh sách, tiêu đề danh sách hiện', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kb, chiTietNguoiDungMau(), danhSachNguoiDungCoDuLieu());
    await page.goto(CHI_TIET);
    await page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') }).click();
    await expect(page).toHaveURL(new RegExp(`${DS}$`));
    await expect(page.locator('h1')).toHaveText(t('nguoiDung.tieuDe'));
  });

  // Screens/10 dòng đầu §Chi tiết: nút quay lại → danh sách "kèm query param cũ (tuyến cha, không history.back)"; đường dẫn
  // "Người dùng" cũng "trở về danh sách cũ". Liên kết ở ô tên đăng nhập mang truy vấn của danh sách sang URL chi tiết
  // (`queryParamsHandling="preserve"`), nút quay lại và mục đường dẫn giữ nó khi về tuyến cha.
  test('danh sách đang lọc → chi tiết → nút quay lại giữ nguyên bộ lọc trên URL', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau());
    await page.goto(`${DS}?searchText=an&status=locked`);
    await page.locator('tbody tr[data-row]').first().locator('th[scope="row"] a').click();
    await expect(page).toHaveURL(new RegExp(`${DS}/${ID_NGUOI_DUNG_MAU}`));
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('link', { name: t('nguoiDung.chiTietTrang.quayLai') }).click();
    await expect(page).toHaveURL(new RegExp(`${DS}\\?`));
    const q = new URL(page.url()).searchParams;
    expect(q.get('searchText')).toBe('an');
    expect(q.get('status')).toBe('locked');
  });

  test('danh sách đang lọc → chi tiết → mục "Người dùng" của đường dẫn trở về đúng danh sách cũ', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), chiTietNguoiDungMau());
    await page.goto(`${DS}?searchText=an&status=locked`);
    await page.locator('tbody tr[data-row]').first().locator('th[scope="row"] a').click();
    await expect(page.locator('h1')).toBeVisible();
    await page
      .locator('core-page-header')
      .getByRole('link', { name: t('nguoiDung.tieuDe'), exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`${DS}\\?`));
    const q = new URL(page.url()).searchParams;
    expect(q.get('searchText')).toBe('an');
    expect(q.get('status')).toBe('locked');
  });
});
