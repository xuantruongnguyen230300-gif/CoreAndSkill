import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { cheDoXemChuaLuu } from '../du-lieu-gia/che-do-xem';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { danhSachNguoiDungCoDuLieu } from '../du-lieu-gia/nguoi-dung';
import { danhSachVaiTroCoDuLieu } from '../du-lieu-gia/vai-tro';

// GIỮ HÀNH VI NHẬP LIỆU trước khi gỡ PrimeNG (ADR-0131 quyết định 17; lượt E/6, bước 2.0b) — phần chỉ
// trình duyệt thật làm được: gõ phím thật (`pressSequentially`), rời ô bằng Tab thật, đếm request thật.
// Unit test cùng tên `*.giu-hanh-vi-nhap-lieu.spec.ts` phủ phần còn lại; ở đây chỉ những ca mà bắn sự kiện giả
// không thay được. API giả đóng mặc định (ADR-0117): endpoint chưa khai báo là đỏ.
//
// Đo trên combobox đa chọn của hộp "Sửa người dùng" (màn người dùng). Truy vấn bám vai trò ARIA (`dialog`,
// `combobox`, `listbox`, `option`, `menuitem`), không lớp `.p-*`. Xanh trên bản PrimeNG cũ và trên Combobox tự dựng
// theo NXT. Chỗ bám DOM của app (đã sửa khi thay): hàm `moHopGanVaiTro` (mở menu hàng), `danhSachGoiY` (listbox của
// gợi ý), nhãn của một gợi ý (chữ của `.core-combobox__option-label`) và mục đã chọn (`.core-combobox__token`).
//
// API giả của `GET /core/roles` trả cả mười vai trò bất kể `searchText` — nên ca "không dấu" khẳng định FE không tự
// lọc lại và không chuẩn hoá chữ gõ, không khẳng định BE tìm không dấu (việc đó của BE).
//
// Ngưỡng ký tự của ô Vai trò là 0 (người dùng chốt 2026-11-18, ADR-0159; Screens/10 mục *Ô chọn vai trò*): MỞ ô — nhấp hay
// mũi tên xuống — đã gọi máy chủ với `searchText` rỗng để danh sách hiện ngay; chỉ focus (chưa mở, chưa gõ) thì chưa gọi.
// Gõ vẫn qua debounce, mỗi nhịp gõ liền chỉ một request mang chuỗi cuối. Vì mở ô là một lời tìm rỗng đi trước, ca nào gõ
// SAU khi mở đọc request theo chuỗi gõ, không đòi danh sách request chỉ có đúng một phần tử.

// Màn người dùng nối `ViewSet`: chờ `GET /core/list-views/core.users` trước lần tải đầu (API giả đóng mặc định).
const kb = [...kichBanQuanTriDonVi(), cheDoXemChuaLuu('core.users')];
const DS = '/quan-tri/nguoi-dung';
const DUONG_DAN_VAI_TRO = '/core/roles';
/** Dài hơn debounce của ô tìm (250 ms, mã `combobox.ts` chuỗi `readonly debounce = input(250`) — chờ để KHẲNG ĐỊNH VẮNG request. */
const CHO_QUA_DEBOUNCE_MS = 800;

/** Ghi lại mọi request GET `/core/roles` (kể cả `searchText` rỗng) từ lúc gọi. */
function ghiRequestTimVaiTro(page: Page): { readonly searchText: (string | null)[] } {
  const ghi: { searchText: (string | null)[] } = { searchText: [] };
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (r.method() === 'GET' && u.pathname.endsWith(DUONG_DAN_VAI_TRO)) {
      ghi.searchText.push(u.searchParams.get('searchText'));
    }
  });
  return ghi;
}

async function moHopGanVaiTro(page: Page) {
  await page.goto(DS);
  // Dòng dữ liệu thật của lưới — không trúng hàng giữ chỗ của lần tải đầu (`loading-first`).
  const hang = page.locator('core-data-grid tbody tr[data-row]').first();
  // Vai trò sửa trong hộp "Sửa người dùng" (ADR-0159 quyết định 12): nút Sửa (icon) ở cột hành động.
  await hang.getByRole('button', { name: /^Sửa người dùng/ }).click();
  const hop = page.getByRole('dialog');
  await expect(hop).toBeVisible();
  const o = hop.getByRole('combobox');
  await expect(o).toBeVisible();
  return { hop, o };
}

/** Danh sách gợi ý — phần tử mà combobox trỏ tới bằng `aria-controls`. */
const danhSachGoiY = (page: Page, id: string | null) =>
  page.locator(`[id="${id}"]`).getByRole('option');

test.describe('giữ hành vi nhập liệu — combobox đa chọn (hộp "Sửa người dùng")', () => {
  test.beforeEach(({ apiGia }) =>
    apiGia.khaiBao(...kb, danhSachNguoiDungCoDuLieu(), danhSachVaiTroCoDuLieu()),
  );

  test('chỉ focus vào ô (chưa mở danh sách, chưa gõ) → CHƯA gọi API tìm vai trò', async ({
    page,
  }) => {
    const ghi = ghiRequestTimVaiTro(page);
    const { o } = await moHopGanVaiTro(page);

    await o.focus();
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);

    expect(ghi.searchText).toStrictEqual([]);
  });

  test('nhấp vào ô khi ô rỗng (ngưỡng 0) → đúng MỘT request tìm vai trò với searchText rỗng, danh sách hiện ngay', async ({
    page,
  }) => {
    const ghi = ghiRequestTimVaiTro(page);
    const { o } = await moHopGanVaiTro(page);

    await o.click();
    await expect(o).toHaveAttribute('aria-expanded', 'true');
    const id = await o.getAttribute('aria-controls');
    await expect(danhSachGoiY(page, id).first()).toBeVisible();
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);

    expect(ghi.searchText).toStrictEqual(['']);
  });

  test('mũi tên xuống khi ô rỗng (ngưỡng 0) → mở danh sách, đúng MỘT request tìm vai trò với searchText rỗng', async ({
    page,
  }) => {
    const ghi = ghiRequestTimVaiTro(page);
    const { o } = await moHopGanVaiTro(page);

    await o.focus();
    await o.press('ArrowDown');
    await expect(o).toHaveAttribute('aria-expanded', 'true');
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);

    expect(ghi.searchText).toStrictEqual(['']);
  });

  test('gõ 1 ký tự (ngưỡng 0) → có request mang đúng ký tự đó, đúng MỘT lần; gõ tiếp tới 2 ký tự → thêm đúng MỘT request mang cả chuỗi', async ({
    page,
  }) => {
    const ghi = ghiRequestTimVaiTro(page);
    const { o } = await moHopGanVaiTro(page);

    await o.click();
    await o.pressSequentially('n');
    await expect.poll(() => ghi.searchText.filter((c) => c === 'n').length).toBe(1);
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);
    expect(
      ghi.searchText.filter((c) => c === 'n'),
      'một ký tự là đủ để gọi',
    ).toHaveLength(1);

    await o.pressSequentially('h');
    await expect.poll(() => ghi.searchText.filter((c) => c === 'nh').length).toBe(1);
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);

    expect(
      ghi.searchText.filter((c) => c === 'nh'),
      'chuỗi cuối đi đúng một lần',
    ).toHaveLength(1);
  });

  test('gõ không dấu "nhan vien" → chuỗi đi lên nguyên văn một lần; gợi ý máy chủ trả (có dấu) hiện đủ, không bị lọc lại', async ({
    page,
  }) => {
    const ghi = ghiRequestTimVaiTro(page);
    const { o } = await moHopGanVaiTro(page);

    await o.click();
    await o.pressSequentially('nhan vien');
    await expect(o).toHaveAttribute('aria-expanded', 'true');
    const id = await o.getAttribute('aria-controls');
    await expect(danhSachGoiY(page, id).first()).toBeVisible();
    await page.waitForTimeout(CHO_QUA_DEBOUNCE_MS);

    expect(
      ghi.searchText.filter((c) => c !== ''),
      'gõ liền một nhịp → một request, chuỗi cuối (lời tìm rỗng của lúc mở ô không tính)',
    ).toStrictEqual(['nhan vien']);
    await expect(danhSachGoiY(page, id).filter({ hasText: 'Nhân viên' })).toHaveCount(1);
    await expect(danhSachGoiY(page, id).filter({ hasText: 'Kế toán trưởng' })).toHaveCount(1);
  });

  test('chọn bằng bàn phím (mũi tên xuống, Enter) một vai trò hộp CHƯA có → số mục mang nhãn đó tăng đúng 1; ô nhập trống lại', async ({
    page,
  }) => {
    const { hop, o } = await moHopGanVaiTro(page);
    await o.click();
    await o.pressSequentially('nh');
    await expect(o).toHaveAttribute('aria-expanded', 'true');
    const id = await o.getAttribute('aria-controls');
    const goiY = danhSachGoiY(page, id);
    await expect(goiY.first()).toBeVisible();
    // Combobox mới hiện NGAY mục đã chọn, kết quả của máy chủ tới sau debounce: chờ có thêm gợi ý rồi mới đọc danh sách.
    await expect.poll(() => goiY.count()).toBeGreaterThan(1);

    // Chọn gợi ý đầu tiên mà hộp chưa có mục đã chọn nào mang nhãn đó (dữ liệu giả gán sẵn "Quản trị hệ thống"
    // cho hàng đầu, và API giả trả đủ mười vai trò bất kể chữ gõ).
    const nhan = await goiY.evaluateAll((es) =>
      es.map(
        (e) =>
          e.getAttribute('aria-label') ??
          e.querySelector('.core-combobox__option-label')?.textContent?.trim() ??
          '',
      ),
    );
    let viTri = -1;
    for (const [i, ten] of nhan.entries()) {
      if ((await hop.getByText(ten, { exact: true }).count()) === 0) {
        viTri = i;
        break;
      }
    }
    expect(viTri, 'phải có ít nhất một gợi ý hộp chưa gán').toBeGreaterThanOrEqual(0);
    const ten = nhan[viTri]!;

    // Mũi tên xuống tới khi mục SÁNG (`aria-activedescendant`) là mục cần chọn, rồi Enter (Combobox.md hàng 7: Enter chọn
    // đúng mục đang sáng). Không đếm số lần bấm: combobox mới có thể đã tô sẵn một mục lúc danh sách hiện ra.
    // `aria-activedescendant` cập nhật SAU lần render kế: đọc ngay sau `press` thấy mục cũ, bấm tiếp thì vọt qua mục cần chọn
    // (đo 2026-11-19: hai lần bấm liền nhau cho `option-0` rồi `option-2`, bỏ qua `option-1`). Mỗi lần bấm chờ thuộc tính ĐỔI rồi mới đọc.
    const idMuc = await goiY.nth(viTri).getAttribute('id');
    let sang = await o.getAttribute('aria-activedescendant');
    for (let i = 0; i <= nhan.length && sang !== idMuc; i++) {
      const truoc = sang;
      await o.press('ArrowDown');
      await expect.poll(() => o.getAttribute('aria-activedescendant')).not.toBe(truoc);
      sang = await o.getAttribute('aria-activedescendant');
    }
    expect(sang, 'mũi tên xuống phải đưa được tới gợi ý cần chọn').toBe(idMuc);
    await o.press('Enter');

    await expect(hop.getByText(ten, { exact: true })).toHaveCount(1);
    await expect(o).toHaveValue('');
  });

  test('gõ chữ không khớp mục nào rồi Tab rời ô → không mục nào được chọn thêm (chữ tự do không thành giá trị)', async ({
    page,
  }) => {
    const { hop, o } = await moHopGanVaiTro(page);
    const soMucTruoc = await hop.locator('.core-combobox__token').count();
    await o.click();
    await o.pressSequentially('zzzz');

    await o.press('Tab');

    // Combobox.md: nhiều giá trị, rời ô thì bỏ chữ đang gõ dở — chữ tự do không ở lại trong ô.
    await expect(o).toHaveValue('');
    expect(await hop.locator('.core-combobox__token').count(), 'không thêm mục đã chọn nào').toBe(
      soMucTruoc,
    );
  });

  test('Escape khi danh sách gợi ý đang mở → chỉ đóng danh sách, hộp thoại VẪN mở', async ({
    page,
  }) => {
    const { hop, o } = await moHopGanVaiTro(page);
    await o.click();
    await o.pressSequentially('nh');
    await expect(o).toHaveAttribute('aria-expanded', 'true');

    await o.press('Escape');

    await expect(o).toHaveAttribute('aria-expanded', 'false');
    await expect(hop).toBeVisible();
  });
});
