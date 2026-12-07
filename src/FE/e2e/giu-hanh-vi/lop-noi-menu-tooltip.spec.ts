// GIỮ HÀNH VI TRƯỚC KHI GỠ PRIMENG — ADR-0131 quyết định 17, bước 2.0b, lượt B/6 (Menu, Tooltip), mức e2e.
//
// Ca đo toạ độ mà unit test không đo được vì không có bố cục thật: lớp nổi neo (menu, tooltip) phải ở SÁT
// nút/chữ neo của nó, và khi vùng cuộn (`main`, thân bảng) cuộn lúc lớp nổi đang mở thì nó chỉ được ở một
// trong hai trạng thái — ĐÓNG hẳn (nút báo `aria-expanded=false`) hoặc VẪN sát neo. Không bao giờ "mở mà lệch
// nút". Bản cũ (PrimeNG) đóng lớp nổi khi cuộn; khảo sát API của lô gỡ ghi lớp nổi mới phải "bám theo nút" —
// ca này chấp nhận cả hai kết cục, đúng điều call site cần (chỉ cấm lớp nổi mồ côi). Muốn ép "bám theo" là
// quyết định của `design-expert`; khi đó siết ca này.
//
// Truy vấn theo vai trò (`menu`, `menuitemradio`, `tooltip`, `main`, `banner`), `aria-*`, toạ độ; không `.p-*`.
// Chỗ bám DOM của app: nút ⋯ của hàng (`button[aria-haspopup="menu"]`) và vùng cuộn tìm bằng `overflow` và
// kích thước cuộn. Chạy ở project `rong-sang` (mọi spec dưới e2e/ chạy ở đó), `reducedMotion` bật theo
// playwright.config.ts.
import type { Locator, Page } from '@playwright/test';

import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { danhSachNguoiDungCoDuLieu } from '../du-lieu-gia/nguoi-dung';
import { quyenVaiTroHeThong } from '../du-lieu-gia/quyen-vai-tro';
import {
  ID_VAI_TRO_HE_THONG,
  chiTietVaiTroHeThong,
  danhSachVaiTroCoDuLieu,
} from '../du-lieu-gia/vai-tro';
import { expect, test } from '../ha-tang/fixture';
import { choLopNoiDungYen } from '../man/ca-lop-noi-neo';

const kb = kichBanQuanTriDonVi();

/** Khoảng cách lớn nhất (px) giữa lớp nổi và neo mà vẫn tính là "sát neo". Header menu cộng khe là ~40px. */
const SAT_NEO_PX = 64;

interface Khung {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Khoảng cách giữa hai hình chữ nhật theo từng trục; 0 nghĩa là chồng nhau hoặc chạm trên trục đó. */
function khoangCach(a: Khung, b: Khung): { ngang: number; doc: number } {
  const ngang = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width));
  const doc = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height));
  return { ngang, doc };
}

function khangDinhSatNeo(lopNoi: Khung, neo: Khung, moTa: string): void {
  const k = khoangCach(lopNoi, neo);
  expect(k.ngang, `${moTa}: lệch ngang so với neo`).toBeLessThanOrEqual(SAT_NEO_PX);
  expect(k.doc, `${moTa}: lệch dọc so với neo`).toBeLessThanOrEqual(SAT_NEO_PX);
}

/** Cuộn các tổ tiên cuộn được của `phanTu` thêm `px` (chỉ vùng gần nhất nếu `chiGanNhat`); trả số vùng đã cuộn thật. */
async function cuonCacVungCha(phanTu: Locator, px: number, chiGanNhat: boolean): Promise<number> {
  return phanTu.evaluate(
    (e, [soPx, gan]) => {
      let da = 0;
      for (let n = e.parentElement; n; n = n.parentElement) {
        const kieu = getComputedStyle(n);
        const cuonDoc = /(auto|scroll)/.test(kieu.overflowY) && n.scrollHeight > n.clientHeight;
        const cuonNgang = /(auto|scroll)/.test(kieu.overflowX) && n.scrollWidth > n.clientWidth;
        if (!cuonDoc && !cuonNgang) continue;
        const truoc = [n.scrollTop, n.scrollLeft];
        if (cuonDoc) n.scrollTop += soPx as number;
        else n.scrollLeft += soPx as number;
        if (n.scrollTop !== truoc[0] || n.scrollLeft !== truoc[1]) da++;
        if (gan) break;
      }
      return da;
    },
    [px, chiGanNhat] as const,
  );
}

async function khungCua(l: Locator): Promise<Khung> {
  const k = await l.boundingBox();
  if (!k) throw new Error('Phần tử không có hộp (ẩn hoặc đã gỡ)');
  return k;
}

test.describe('menu — lớp nổi neo: sát nút sau khi mở', () => {
  test('menu tài khoản của Topbar: mở xong còn mở, nằm trong khung nhìn, sát nút tài khoản', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu());
    await page.goto('/quan-tri/vai-tro');
    // Menu tài khoản là lớp nổi có đầu và chân theo `ui5-user-menu` (AppShell.md): nút mở `aria-haspopup="dialog"`,
    // lớp nổi vai `dialog` chứa danh sách `role="menu"`.
    // Chuông thông báo (A16, khe `[coreTopbarEnd]`) cũng mở một lớp nổi vai `dialog`, nên chỉ `aria-haspopup` không đủ phân biệt:
    // nút tài khoản là nút có tên truy cập bắt đầu bằng "Tài khoản".
    const nut = page
      .getByRole('banner')
      .locator('button[aria-haspopup="dialog"]')
      .and(page.getByRole('button', { name: /^Tài khoản/ }));

    await nut.click();

    const menu = page.getByRole('dialog');
    await expect(menu).toBeVisible();
    await choLopNoiDungYen(page);
    await expect(menu).toHaveCount(1);
    await expect(menu.getByRole('menu')).toHaveCount(1);
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    const m = await khungCua(menu);
    const khung = page.viewportSize()!;
    expect(m.x).toBeGreaterThanOrEqual(0);
    expect(m.x + m.width).toBeLessThanOrEqual(khung.width);
    expect(m.y + m.height).toBeLessThanOrEqual(khung.height);
    khangDinhSatNeo(m, await khungCua(nut), 'menu tài khoản');
  });

  test('menu theme của Topbar: mở xong còn mở, ba menuitemradio một mục được chọn, sát nút theme', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu());
    await page.goto('/quan-tri/vai-tro');
    // Từ 600px hành động của trang (có thể có menu ⋯) đứng trong `<header>` TRƯỚC nút theme (ADR-0172): bám vùng cuối của
    // thanh đầu — nơi chỉ có nút theme và nút tài khoản —, không `.first()` của cả `<header>`.
    const nut = page
      .getByRole('banner')
      .locator('.core-topbar__end')
      .locator('button[aria-haspopup="menu"]');
    await expect(nut).toHaveCount(1);

    await nut.click();

    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await choLopNoiDungYen(page);
    await expect(menu).toHaveCount(1);
    await expect(menu.getByRole('menuitemradio')).toHaveCount(3);
    await expect(menu.getByRole('menuitemradio', { checked: true })).toHaveCount(1);
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    khangDinhSatNeo(await khungCua(menu), await khungCua(nut), 'menu theme');
  });
});

test.describe('menu hàng — cuộn vùng cuộn khi menu đang mở: đóng hẳn hoặc vẫn sát nút, không mồ côi', () => {
  test.beforeEach(({ apiGia }) => apiGia.khaiBao(...kb, danhSachVaiTroCoDuLieu()));

  async function moMenuHang(page: Page, cao: number): Promise<{ nut: Locator; menu: Locator }> {
    await page.setViewportSize({ width: 1280, height: cao });
    await page.goto('/quan-tri/vai-tro');
    const hang = page.locator('tbody tr').nth(1);
    await hang.hover();
    const nut = hang.locator('button[aria-haspopup="menu"]');
    await nut.click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await choLopNoiDungYen(page);
    await expect(menu).toBeVisible();
    return { nut, menu };
  }

  async function kiemKhongMoCoi(page: Page, nut: Locator, menu: Locator): Promise<void> {
    await choLopNoiDungYen(page);
    if ((await menu.count()) === 0) {
      await expect(nut).toHaveAttribute('aria-expanded', 'false');
      return;
    }
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toHaveCount(1);
    khangDinhSatNeo(await khungCua(menu), await khungCua(nut), 'menu còn mở sau cuộn');
  }

  test('cuộn `main` (vùng cuộn của trang) 40px', async ({ page }) => {
    const { nut, menu } = await moMenuHang(page, 420);
    const daCuon = await page.getByRole('main').evaluate((m) => {
      m.scrollTop += 40;
      return m.scrollTop;
    });
    expect(
      daCuon,
      'main phải cuộn được ở khung nhìn thấp — nếu không, ca này không đo gì',
    ).toBeGreaterThan(0);

    await kiemKhongMoCoi(page, nut, menu);
  });

  test('cuộn vùng cuộn GẦN NHẤT quanh nút (thân bảng) 40px', async ({ page }) => {
    // 420 như ca `main` ở trên: hàng gọn 32px (DESIGN.md §5.1) nên ở 800 thân bảng vừa khung, không còn vùng cuộn nào.
    const { nut, menu } = await moMenuHang(page, 420);

    const soVung = await cuonCacVungCha(nut, 40, true);
    expect(
      soVung,
      'phải có một vùng cuộn quanh nút — nếu không, ca này không đo gì',
    ).toBeGreaterThan(0);

    await kiemKhongMoCoi(page, nut, menu);
  });
});

test.describe('tooltip — lớp nổi neo: sát chữ neo, và khi cuộn thì ẩn hẳn hoặc vẫn sát', () => {
  // Trang chi tiết vai trò hệ thống: hai lời đọc đầu trang cộng khu Người dùng (có `core.user.read`).
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(
      ...kb,
      chiTietVaiTroHeThong(),
      quyenVaiTroHeThong(),
      danhSachNguoiDungCoDuLieu(),
    ),
  );

  /**
   * Ô khoá đầu tiên của bảng quyền (ô `core.role.grant` của vai trò hệ thống, `aria-readonly`): neo của lời chú lý do khoá
   * (Screens/11 mục *Chi tiết vai trò*, `CheckMatrix`).
   */
  function oKhoaDau(page: Page): Locator {
    return page.locator('core-checkbox:has(input[aria-readonly="true"])').first();
  }

  /**
   * Khung của hộp lời chú NHÌN THẤY (bỏ phần tử `sr-only` 1px của kênh nghe); `null` nếu chưa có. Nhìn thấy = `opacity` đã
   * lên 1: khung hình đầu của lớp nổi (opacity 0) còn ở toạ độ chưa định vị và người dùng không thấy nó.
   */
  async function hopLoiChu(page: Page): Promise<Khung | null> {
    return page.evaluate(() => {
      for (const e of Array.from(document.querySelectorAll('[role="tooltip"]'))) {
        const r = e.getBoundingClientRect();
        const kieu = getComputedStyle(e);
        if (
          r.width >= 8 &&
          r.height >= 8 &&
          kieu.visibility !== 'hidden' &&
          parseFloat(kieu.opacity) >= 0.99
        ) {
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }
      }
      return null;
    });
  }

  async function hienLoiChu(page: Page): Promise<Locator> {
    await page.goto(`/quan-tri/vai-tro/${ID_VAI_TRO_HE_THONG}`);
    const ten = oKhoaDau(page);
    await ten.hover();
    await expect.poll(() => hopLoiChu(page), { timeout: 3000 }).not.toBeNull();
    return ten;
  }

  test('rê chuột lên ô khoá: hộp lời chú hiện sát ô khoá', async ({ page }) => {
    const ten = await hienLoiChu(page);

    khangDinhSatNeo((await hopLoiChu(page))!, await khungCua(ten), 'lời chú ô khoá');
  });

  test('cuộn vùng cuộn gần nhất khi lời chú đang hiện: ẩn hẳn hoặc vẫn sát chữ neo', async ({
    page,
  }) => {
    const ten = await hienLoiChu(page);

    const soVung = await cuonCacVungCha(ten, 40, false);
    expect(
      soVung,
      'phải có một vùng cuộn quanh ô khoá và cuộn được thật — nếu không, ca này không đo gì',
    ).toBeGreaterThan(0);
    await choLopNoiDungYen(page);

    const hop = await hopLoiChu(page);
    if (hop) khangDinhSatNeo(hop, await khungCua(ten), 'lời chú còn hiện sau cuộn');
  });
});
