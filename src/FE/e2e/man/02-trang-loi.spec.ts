import type { Page } from '@playwright/test';

import type { ApiGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import { kichBanQuanTriDonVi, kichBanVanHanhHeThong } from '../du-lieu-gia/kich-ban';
import { a1MotH1, a2ChuHienThi, a4HoFont } from '../ha-tang/lop-a';
import { chanChunkLazy, chanChunkTuyen } from './ca-chunk-loi';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { cauCuaHop, hopLoi, kiemMotHopLoi, moiHopThongBao, nutDongHop } from './ca-hop-thong-bao';
import { axeTrangThai, lopA } from './ca-xac-thuc';
import type { MoTrangThai, PhepDoCuaMan } from './ca-xac-thuc';

// Ca khói F2 cho docs/Design/Screens/02-trang-loi.md: hai trang lỗi nằm TRONG khung ứng dụng.
test.describe('trang lỗi — ca khói', () => {
  // Screens/02 *Quyết định chung* (bảng dịch hàng 19, `toolbars` — Titles): tiêu đề chỉ MỘT lần — `<h1>` của EmptyState,
  // không PageHeader lặp cùng câu, không `<h2>`.
  for (const [ten, url] of [
    ['không có quyền', '/khong-co-quyen'],
    ['không tìm thấy', '/duong-dan-khong-ton-tai'],
  ] as const) {
    test(`${ten}: tiêu đề chỉ một lần — một h1 của EmptyState, không PageHeader, không h2`, async ({
      page,
      apiGia,
    }) => {
      apiGia.khaiBao(...kichBanQuanTriDonVi());
      await page.goto(url);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('main core-empty-state h1')).toHaveCount(1);
      await expect(page.locator('main core-page-header')).toHaveCount(0);
      await expect(page.locator('main h2')).toHaveCount(0);
    });
  }

  test('không có quyền: vào được, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await vaoVaKiemMotH1(page, '/khong-co-quyen');
  });

  test('không tìm thấy: URL lạ, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await vaoVaKiemMotH1(page, '/duong-dan-khong-ton-tai');
  });

  test('không tìm thấy: tài khoản vận hành hệ thống, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong());
    await vaoVaKiemMotH1(page, '/duong-dan-khong-ton-tai');
  });
});

// --- Lưới giao diện, đợt 1 (T3 của ADR-0117): hai trang lỗi nằm TRONG khung ứng dụng ----------------------------
// Spec màn: mặc định là trạng thái duy nhất (đang tải · rỗng · lỗi · kiểm tra dữ liệu: không áp dụng) và không
// có bảng *Cố ý không có* — nên không có A8. A3, A6 là luật của khung xác thực, không áp cho trang trong khung.
// Khung (Sidebar/Topbar) nằm trong ảnh và trong lần quét axe; phép đo riêng của khung là việc của T5.
const khongCoQuyen: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  await page.goto('/khong-co-quyen');
  await expect(page.locator('h1')).toBeVisible();
};

const khongTimThay: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  await page.goto('/duong-dan-khong-ton-tai');
  await expect(page.locator('h1')).toBeVisible();
};

const phepDoTrangLoi: PhepDoCuaMan[] = [
  { ten: 'A1 một h1', chay: (page) => a1MotH1.kiem(page) },
  { ten: 'A2 không null/NaN/khoá dịch', chay: (page) => a2ChuHienThi.kiem(page) },
  { ten: 'A4 họ font --core-font-family-sans', chay: (page) => a4HoFont.kiem(page) },
];

lopA('02-trang-loi', 'không có quyền', '@mac-dinh-a', khongCoQuyen, phepDoTrangLoi);
axeTrangThai('02-trang-loi', 'không có quyền', '@mac-dinh-axe', khongCoQuyen);
lopA('02-trang-loi', 'không tìm thấy', '@mac-dinh-a', khongTimThay, phepDoTrangLoi);
axeTrangThai('02-trang-loi', 'không tìm thấy', '@mac-dinh-axe', khongTimThay);

// --- Không tải được phần ứng dụng (chốt 2026-10-08) ------------------------------------------------------------------
// Hai nhánh của quy-uoc/fe-routing-guard.md §8.1: chưa màn nào hiện → khối toàn trang; đã có màn → hộp thông báo lỗi
// kèm nút (ADR-0142 — lỗi do tầng `core/` phát hiện hiện bằng hộp, không bằng toast).
// Chunk lazy bị chặn bằng `page.route` (ca-chunk-loi.ts); "Tải lại trang" thật sự tải lại toàn trang tại địa chỉ hiện tại.
const TIEU_DE_KHOI = 'Không tải được trang';
const NUT_TAI_LAI = 'Tải lại trang';
const CAU_LOI =
  'Hệ thống vừa được cập nhật hoặc kết nối bị gián đoạn nên trang chưa tải xong. Tải lại trang để tiếp tục.';
const TIEU_DE_KHONG_CO_QUYEN = 'Không có quyền truy cập';
const LIEN_KET_TRANG_CHU = 'a[href="/trang-chu"]';

const duongDanHienTai = (url: string): string => {
  const u = new URL(url);
  return u.pathname + u.search;
};

test.describe('không tải được phần ứng dụng — chưa có màn nào (khối toàn trang)', () => {
  test('khối thay trang trắng: một h1, một nút, không khung, thanh địa chỉ giữ URL đích', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await chanChunkTuyen(page, apiGia, '/khong-co-quyen');

    await page.goto('/khong-co-quyen?lan=1');

    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(TIEU_DE_KHOI);
    await expect(page.getByText(CAU_LOI)).toBeVisible();
    await expect(page.getByRole('button', { name: NUT_TAI_LAI })).toHaveCount(1);
    await expect(page.locator('main button')).toHaveCount(1);
    // Không Sidebar, không Topbar: khối đứng một mình.
    await expect(page.locator('core-app-shell, core-sidenav, core-topbar, nav, aside')).toHaveCount(0);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen?lan=1');
  });

  test('focus: Tab đầu tiên vào nút "Tải lại trang"', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await chanChunkTuyen(page, apiGia, '/khong-co-quyen');
    await page.goto('/khong-co-quyen');
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHOI);

    await page.keyboard.press('Tab');

    await expect(page.getByRole('button', { name: NUT_TAI_LAI })).toBeFocused();
  });

  test('bấm "Tải lại trang": tải lại toàn trang tại ĐÚNG địa chỉ đích, không về /', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    const chan = await chanChunkTuyen(page, apiGia, '/khong-co-quyen');
    await page.goto('/khong-co-quyen?lan=2');
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHOI);

    chan.tat(); // mạng/bản mới đã ổn lại
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: NUT_TAI_LAI }).click(),
    ]);

    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen?lan=2');
  });
});

test.describe('không tải được phần ứng dụng — đã có màn đang hiện (hộp thông báo)', () => {
  async function vaoManRoiChan(page: Page, apiGia: ApiGia) {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    const chan = await chanChunkLazy(page, apiGia);
    await page.goto('/khong-co-quyen');
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    chan.bat();
    return chan;
  }

  test('màn giữ nguyên, hộp lỗi kèm nút, URL ở lại màn cũ, không khối toàn trang', async ({
    page,
    apiGia,
  }) => {
    await vaoManRoiChan(page, apiGia);

    await page.locator(LIEN_KET_TRANG_CHU).first().click();

    const hop = await kiemMotHopLoi(page, null);
    expect(await cauCuaHop(hop)).toBe(CAU_LOI);
    await expect(hop.getByRole('button', { name: NUT_TAI_LAI })).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen');
    // Lỗi không tự biến mất: hộp vẫn còn sau thời gian dài hơn mọi mốc tự tắt của toast.
    await page.waitForTimeout(8500);
    await expect(hop).toBeVisible();
  });

  test('focus: hộp chặn nhận focus ở nút "Đóng" (nút đầu của chân); Tab tới nút "Tải lại trang"; đóng → focus về liên kết đã bấm', async ({
    page,
    apiGia,
  }) => {
    await vaoManRoiChan(page, apiGia);

    const lienKet = page.locator(LIEN_KET_TRANG_CHU).first();
    await lienKet.focus();
    await page.keyboard.press('Enter');
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    // Dialog.md §Chân hộp, §Focus lúc mở — hộp thông báo: nút Đóng đứng trước, nút hành động sau; focus vào nút Đóng.
    await expect(nutDongHop(hop)).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(hop.getByRole('button', { name: NUT_TAI_LAI })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(nutDongHop(hop)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(moiHopThongBao(page)).toHaveCount(0);
    await expect(lienKet).toBeFocused();
  });

  test('bấm "Tải lại trang": tải lại toàn trang tại địa chỉ hiện tại, hộp biến mất cùng trang cũ', async ({
    page,
    apiGia,
  }) => {
    const chan = await vaoManRoiChan(page, apiGia);
    await page.locator(LIEN_KET_TRANG_CHU).first().click();
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();

    chan.tat();
    await Promise.all([
      page.waitForEvent('load'),
      hop.getByRole('button', { name: NUT_TAI_LAI }).click(),
    ]);

    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    await expect(moiHopThongBao(page)).toHaveCount(0);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen');
  });
});

// axe WCAG A/AA cho hai trạng thái mới (ADR-0117 QC5): khối toàn trang, và màn có hộp lỗi kèm nút.
const khoiToanTrang: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  await chanChunkTuyen(page, apiGia, '/khong-co-quyen');
  await page.goto('/khong-co-quyen');
  await expect(page.locator('h1')).toHaveText(TIEU_DE_KHOI);
};

const manCoHopLoi: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  const chan = await chanChunkLazy(page, apiGia);
  await page.goto('/khong-co-quyen');
  await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
  chan.bat();
  await page.locator(LIEN_KET_TRANG_CHU).first().click();
  await expect(hopLoi(page)).toBeVisible();
  await page.waitForTimeout(400); // hoạt ảnh mờ vào của hộp
};

lopA('02-trang-loi', 'không tải được phần ứng dụng', '@khac-a', khoiToanTrang, [
  { ten: 'A1 một h1', chay: (page) => a1MotH1.kiem(page) },
  { ten: 'A2 không null/NaN/khoá dịch', chay: (page) => a2ChuHienThi.kiem(page) },
  { ten: 'A4 họ font --core-font-family-sans', chay: (page) => a4HoFont.kiem(page) },
]);
axeTrangThai('02-trang-loi', 'không tải được phần ứng dụng', '@khac-axe', khoiToanTrang);
axeTrangThai('02-trang-loi', 'điều hướng hỏng khi đã có màn (hộp lỗi)', '@khac-axe', manCoHopLoi);
