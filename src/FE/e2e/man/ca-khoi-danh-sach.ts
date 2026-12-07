// Ca khói chung của MÀN DANH SÁCH dựng trên `core-data-grid` (docs/Design/Templates/ListScreen.md §2–§4,
// Components/DataGrid.md, Toolbar.md, Pagination.md). Các phép đo ở đây ĐO TRÊN TRÌNH DUYỆT thứ unit test không dựng
// được: chuỗi flex thật trong khung ứng dụng, thứ tự Tab thật, đổi trang và URL thật. Không phép đo nào khẳng định
// theo chuỗi tiếng Việt (hướng khoá K21); bộ chọn bám thẻ, class và thuộc tính của component Core.
import { readFileSync } from 'node:fs';

import type { Page } from '@playwright/test';

import type { ApiGia, CaGia } from '../ha-tang/api-gia';
import { expect } from '../ha-tang/fixture';
import { docDo } from '../ha-tang/lop-a/chung';
import { HANG_CHINH, NUT_VA_LIEN_KET_TRONG_DAU_TRANG } from './ca-dau-trang';

/** Bề rộng trần ô tìm — `--core-layout-toolbar-search-width` = `--core-size-400` (DESIGN.md §12.4). */
const TRAN_O_TIM_PX = 400;

/**
 * Khối liền: một khung `core-data-grid` gồm Toolbar, vùng cuộn, Pagination theo đúng thứ tự, không vùng nào chèn
 * giữa; chế độ xem và ô tìm nằm trong Toolbar; PageHeader không nút; nút chính ở Toolbar; khung chỉ bóng, không viền; ô tìm có
 * trần. Không còn nút "Tải thêm" (ADR-0152 quyết định 4).
 */
export async function kiemKhoiLien(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await expect(page.locator('h1')).toBeVisible();
  const khung = page.locator('core-data-grid');
  await expect(khung).toHaveCount(1);
  await expect(khung.locator('> core-toolbar')).toHaveCount(1);
  await expect(khung.locator('> .vung-cuon')).toHaveCount(1);
  await expect(khung.locator('> core-pagination')).toHaveCount(1);
  // Thứ tự DOM của khung: Toolbar → vùng cuộn → Pagination (vùng báo kết quả ẩn thị giác đứng cuối).
  const thuTu = await khung.evaluate((e) =>
    [...e.children].map((c) =>
      c.tagName === 'DIV' ? `div.${c.className}` : c.tagName.toLowerCase(),
    ),
  );
  expect(thuTu.slice(0, 3), 'Toolbar, vùng cuộn, Pagination — không vùng nào chèn giữa').toEqual([
    'core-toolbar',
    'div.vung-cuon',
    'core-pagination',
  ]);
  await expect(khung.locator('core-toolbar .vung-xem core-view-manager')).toHaveCount(1);
  await expect(khung.locator('core-toolbar .vung-tim core-search')).toHaveCount(1);
  // Ca dương cùng phạm vi trước ca đếm 0: hàng chính có mặt (ở thanh đầu từ 600px, tại chỗ dưới 600px) — không xanh rỗng.
  await expect(page.locator(`${HANG_CHINH} h1`)).toHaveCount(1);
  await expect(page.locator(NUT_VA_LIEN_KET_TRONG_DAU_TRANG)).toHaveCount(0);
  // Nút chính nằm ở Toolbar, không ở PageHeader.
  await expect(khung.locator('core-toolbar button[data-role="primary"]')).toBeVisible();

  // Khung chỉ bóng, không viền (DataGrid.md hàng `default`, như Card); không bọc khối trong Card; bảng cũ và "Tải thêm" đã gỡ.
  await expect(khung).toHaveCSS('border-top-width', '0px');
  await expect(khung).not.toHaveCSS('box-shadow', 'none');
  await expect(page.locator('core-card core-data-grid')).toHaveCount(0);
  await expect(page.locator('.table__growing')).toHaveCount(0);

  // Ô tìm không vượt trần (đo ở khung rộng ≥ $bp-md).
  const o = khung.locator('core-toolbar .vung-tim core-search').first();
  const rong = (await o.boundingBox())!.width;
  expect(rong).toBeLessThanOrEqual(TRAN_O_TIM_PX + 1);
}

/** Chỉ vùng cuộn của lưới cuộn: trang/`main` không cuộn khi nội dung vừa khung; tiêu đề dính đỉnh vùng cuộn. */
export async function kiemChiThanBangCuon(page: Page, url: string): Promise<void> {
  await page.goto(url);
  const vung = page.locator('core-data-grid .vung-cuon');
  await expect(vung).toBeVisible();
  const so = await page.evaluate(() => {
    const main = document.querySelector('main')!;
    const khung = document.querySelector('core-data-grid .vung-cuon')!;
    return {
      mainCuon: main.scrollHeight - main.clientHeight,
      trangCuon: document.documentElement.scrollHeight - window.innerHeight,
      khungCuon: khung.scrollHeight - khung.clientHeight,
    };
  });
  expect(so.trangCuon, 'trang không cuộn ở mức body').toBeLessThanOrEqual(1);
  expect(so.mainCuon, 'main không có gì để cuộn khi khối vừa chiều cao').toBeLessThanOrEqual(1);

  // Cuộn trong vùng (nếu bảng đủ dài) thì tiêu đề giữ nguyên ở đỉnh vùng cuộn.
  if (so.khungCuon > 0) {
    const th = page.locator('core-data-grid thead th').first();
    const topTruoc = (await th.boundingBox())!.y;
    await vung.evaluate((e) => (e.scrollTop = 200));
    const topSau = (await th.boundingBox())!.y;
    expect(Math.abs(topSau - topTruoc)).toBeLessThanOrEqual(1);
  }
}

/**
 * Màn thấp hơn tổng các dải + sàn: `main` cuộn, vùng cuộn của lưới giữ đúng sàn, không co tiếp. Sàn là token
 * `--core-data-grid-scroll-min-height` ← `--core-layout-scroll-region-min` (DataGrid.md mục *Kích thước*) — đọc từ
 * trang, không chép con số.
 */
export async function kiemSanVungCuon(page: Page, url: string): Promise<void> {
  // 320: màn phải THẤP hơn tổng các dải + sàn mới ép `main` cuộn (hàng 32px, thanh công cụ thấp).
  await page.setViewportSize({ width: 1280, height: 320 });
  await page.goto(url);
  const vung = page.locator('core-data-grid .vung-cuon');
  await expect(vung).toBeVisible();
  const san = await docDo(page, 'var(--core-layout-scroll-region-min)');
  const cao = (await vung.boundingBox())!.height;
  expect(cao).toBeGreaterThanOrEqual(san - 1);
  const mainCuon = await page.evaluate(() => {
    const m = document.querySelector('main')!;
    return m.scrollHeight - m.clientHeight;
  });
  expect(mainCuon, 'đường lui duy nhất: main cuộn').toBeGreaterThan(0);
}

/**
 * Cột hành động (DataGrid.md bảng *Vai cột*): thao tác của hàng LUÔN hiện ở mọi màn có quyền — không kiểu rê chuột
 * mới hiện. Ô là ô CUỐI của dòng, dính mép phải và CHIẾM cột; nút nằm trong thứ tự Tab; vùng cuộn tới được bằng phím.
 */
export async function kiemCotHanhDongLuonHien(page: Page, url: string): Promise<void> {
  await page.goto(url);
  const th = page.locator('core-data-grid thead th.o-hanh-dong');
  await expect(th).toHaveCount(1);
  // Tên cột ẩn thị giác nhưng có chữ — trình đọc màn hình đọc được tên cột.
  await expect(th.locator('.core-visually-hidden')).not.toHaveText('');

  const hang = page.locator('core-data-grid tbody tr[data-row]').first();
  const o = hang.locator('td.o-hanh-dong');
  const nut = o.locator('button').first();
  await expect(o).toHaveCount(1);
  await expect(o).toHaveCSS('position', 'sticky');
  await expect(o).toHaveCSS('right', '0px');
  await expect(hang.locator('> td, > th').last()).toHaveClass(/o-hanh-dong/);
  // Chiếm cột: ô có bề rộng thật (không phải thanh nổi rộng 0).
  expect((await o.boundingBox())!.width).toBeGreaterThan(1);

  // Nghỉ — chuột ở xa, chưa focus gì: nút VẪN hiện.
  await page.mouse.move(0, 0);
  await expect(nut).toBeVisible();
  await expect(nut).toHaveCSS('visibility', 'visible');
  await expect(nut).toHaveCSS('opacity', '1');

  // Bàn phím: vùng cuộn nhận focus, rồi Tab tới được nút trong ô.
  const vung = page.locator('core-data-grid .vung-cuon');
  await vung.focus();
  await expect(vung).toBeFocused();
  let toi = false;
  for (let i = 0; i < 40 && !toi; i++) {
    await page.keyboard.press('Tab');
    toi = await o
      .locator(':focus')
      .count()
      .then((n) => n > 0);
  }
  expect(toi, 'Tab phải tới được nút trong cột hành động').toBe(true);
}

/**
 * Vùng báo kết quả (DataGrid.md *Accessibility*): đúng một vùng `role="status"` là con trực tiếp của `core-data-grid`,
 * không `aria-live` nào khác trong khung; mở màn với bộ lọc ra 0 bản ghi (`urlKhongCoKetQua`) thì vùng mang câu "không
 * có kết quả". Câu đọc từ `public/i18n/vi.json` (hướng khoá K21: không gõ chuỗi tiếng Việt vào phép đo).
 */
export async function kiemVungBaoKetQuaKhiKhongCo(
  page: Page,
  urlKhongCoKetQua: string,
): Promise<void> {
  const vi = JSON.parse(readFileSync('public/i18n/vi.json', 'utf-8')) as {
    chung: { luoi: { khongCoKetQua: string } };
  };
  await page.goto(urlKhongCoKetQua);
  await expect(page.locator('h1')).toBeVisible();
  // Vùng của chính lưới (con trực tiếp của `core-data-grid`): `core-view-manager` ở Toolbar có vùng `role="status"` riêng.
  const vung = page.locator('core-data-grid > [role="status"]');
  await expect(vung).toHaveCount(1);
  await expect(page.locator('core-data-grid [aria-live]')).toHaveCount(0);
  await expect(vung).toHaveText(vi.chung.luoi.khongCoKetQua);
}

/**
 * Tải lần đầu (DataGrid.md bảng *Trạng thái*, hàng `loading`): request danh sách bị giữ (`caTre`) tới khi hàm kết
 * thúc, trong lúc đó lưới ở `loading-first` — `<table>` mang `aria-busy="true"`, hàng giữ chỗ trong vùng cuộn, KHÔNG
 * dòng dữ liệu, tiêu đề cột giữ nguyên, không ca rỗng hay lỗi, không lớp phủ bận (BusyIndicator đã rời bảng). Khi dữ
 * liệu về, `aria-busy` hết, dòng hiện, và khung lưới giữ nguyên toạ độ lẫn kích thước (không dời bố cục).
 */
export async function kiemTaiLanDau(
  page: Page,
  apiGia: ApiGia,
  url: string,
  ca: readonly CaGia[],
  caTre: CaGia,
): Promise<void> {
  let giaiPhong!: () => void;
  const cho = new Promise<void>((xong) => (giaiPhong = xong));
  apiGia.khaiBao(...ca, { ...caTre, cho });
  const khung = page.locator('core-data-grid');
  const dongDuLieu = khung.locator('tbody tr[data-row]');
  try {
    await page.goto(url);
    await expect(page.locator('h1')).toBeVisible();
    await expect(khung).toHaveAttribute('data-state', 'loading-first');
    await expect(khung.locator('table')).toHaveAttribute('aria-busy', 'true');
    // LW14, DataGrid.md dòng `loading`: giây đầu thân lưới TRỐNG — hàng giữ chỗ chỉ hiện khi việc tải kéo dài quá trễ
    // `deferredLoading()` (1000ms mặc định, Skeleton.md *Thời gian*); tải nhanh hơn thì không nháy skeleton.
    await expect(
      khung.locator('tbody[data-core-loop] tr'),
      'giây đầu: chưa hàng giữ chỗ (trễ LW14)',
    ).toHaveCount(0);
    await expect(khung.locator('tbody[data-core-loop] tr').first()).toBeVisible({ timeout: 8_000 });
    await expect(dongDuLieu, 'đang tải lần đầu: chưa có dòng dữ liệu').toHaveCount(0);
    await expect(khung.locator('thead th').first(), 'tiêu đề cột giữ nguyên').toBeVisible();
    await expect(khung.locator('.trang-thai'), 'không ca rỗng hay lỗi').toHaveCount(0);
    await expect(khung.locator('core-busy-indicator'), 'không lớp phủ bận').toHaveCount(0);
    const truoc = (await khung.boundingBox())!;

    giaiPhong();
    await expect(dongDuLieu.first()).toBeVisible();
    await expect(khung.locator('table')).not.toHaveAttribute('aria-busy', 'true');
    const sau = (await khung.boundingBox())!;
    for (const k of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(sau[k] - truoc[k]), `khung lưới không dời: ${k}`).toBeLessThanOrEqual(1);
    }
  } finally {
    giaiPhong();
  }
}

/**
 * Đổi trang và cỡ trang (DataGrid.md mục *URL*; ListScreen.md §6; fe-architecture.md §2.8): `duongDanApi` khớp request
 * danh sách của màn, ca giả phải ĐỌC query (`caDanhSachTheoTrang` ở `du-lieu-gia/chung.ts`) và đủ dòng cho ít nhất
 * hai trang. Phép đo:
 *  - lần tải đầu gửi `page=1&pageSize=20`; URL mặc định không mang `page`, `pageSize`;
 *  - sang trang 2: MỘT request mới (`page=2`), dòng của trang mới thay dòng cũ, URL mang `page=2` và không `pageSize`;
 *  - đổi cỡ trang 50: MỘT request mới về trang 1 (`pageSize=50`), URL mang `pageSize=50` và không `page`;
 *  - Back: URL và request trở lại trang 2, cỡ 20 (mỗi lần đổi trang, đổi cỡ trang thêm một bước lịch sử).
 */
export async function kiemDoiTrang(page: Page, url: string, duongDanApi: RegExp): Promise<void> {
  const request: URL[] = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && duongDanApi.test(r.url())) request.push(new URL(r.url()));
  });
  const thamSo = (u: URL, khoa: string): string | null => u.searchParams.get(khoa);
  const diaChi = (): URL => new URL(page.url());

  await page.goto(url);
  await expect(page.locator('h1')).toBeVisible();
  const dong = page.locator('core-data-grid tbody tr[data-row]');
  await expect(dong.first()).toBeVisible();
  const dauTrang1 = await dong.first().innerText();
  expect(thamSo(request.at(-1)!, 'page'), 'lần tải đầu hỏi trang 1').toBe('1');
  expect(thamSo(request.at(-1)!, 'pageSize'), 'lần tải đầu hỏi cỡ 20').toBe('20');
  expect(diaChi().searchParams.has('page'), 'URL mặc định không mang page').toBe(false);
  expect(diaChi().searchParams.has('pageSize'), 'URL mặc định không mang pageSize').toBe(false);

  // Sang trang 2.
  const truocTrang = request.length;
  await page.locator('core-pagination button[data-key="next"]').click();
  await expect.poll(() => thamSo(request.at(-1)!, 'page')).toBe('2');
  await expect.poll(() => dong.first().innerText()).not.toBe(dauTrang1);
  expect(request.length - truocTrang, 'sang trang 2: đúng một request').toBe(1);
  expect(await dong.count()).toBe(20);
  expect(diaChi().searchParams.get('page'), 'URL mang page=2').toBe('2');
  expect(diaChi().searchParams.has('pageSize'), 'cỡ mặc định không lên URL').toBe(false);

  // Đổi cỡ trang: về trang 1.
  const truocCo = request.length;
  await page.locator('core-pagination select.chon').selectOption('50');
  await expect.poll(() => thamSo(request.at(-1)!, 'pageSize')).toBe('50');
  await expect.poll(() => diaChi().searchParams.get('pageSize')).toBe('50');
  expect(thamSo(request.at(-1)!, 'page'), 'đổi cỡ trang về trang 1').toBe('1');
  expect(request.length - truocCo, 'đổi cỡ trang: đúng một request').toBe(1);
  expect(diaChi().searchParams.has('page'), 'trang 1 không lên URL').toBe(false);

  // Back: trở lại trang 2, cỡ 20.
  await page.goBack();
  await expect.poll(() => diaChi().searchParams.get('page')).toBe('2');
  expect(diaChi().searchParams.has('pageSize')).toBe(false);
  await expect.poll(() => thamSo(request.at(-1)!, 'pageSize')).toBe('20');
  expect(thamSo(request.at(-1)!, 'page')).toBe('2');
}

/**
 * Thanh công cụ ở khổ hẹp (Toolbar.md mục *Responsive*): ở MỌI bề rộng, kể cả khổ điện thoại hẹp nhất mà lưới giao diện
 * đo (390px), không phần tử nào của thanh chồng lên phần tử khác, không phần tử nào tràn khỏi khung thanh, ô tìm không
 * dưới sàn. Phép đo lấy mọi nút của thanh (trừ nút trong ô tìm), khối ô tìm, vạch ngăn và chip — ô vuông bao của từng
 * phần tử, so từng cặp. Dung sai nửa điểm ảnh (làm tròn).
 */
export async function kiemThanhCongCuKhongChong(
  page: Page,
  url: string,
  beRong: readonly number[] = [1024, 749, 520, 390],
): Promise<void> {
  const SAN_O_TIM_PX = 100; // Toolbar.md *Kích thước*: ô tìm co tới sàn token, không dưới
  for (const w of beRong) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto(url);
    await expect(page.locator('core-data-grid core-toolbar .khung')).toBeVisible();
    await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
    const kq = await page.evaluate(() => {
      const khung = document.querySelector('core-data-grid core-toolbar .khung') as HTMLElement;
      const k = khung.getBoundingClientRect();
      const hien = (e: Element): boolean => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
      };
      const ten = (e: Element): string =>
        (e.getAttribute('data-role') ||
          e.getAttribute('aria-label') ||
          e.className ||
          e.tagName.toLowerCase()) as string;
      const tim = khung.querySelector('.vung-tim') as HTMLElement | null;
      const phanTu = [
        ...(tim ? [tim] : []),
        ...Array.from(khung.querySelectorAll('button')).filter((b) => !tim?.contains(b)),
        ...Array.from(khung.querySelectorAll('.vach, .vung-chip > *')),
      ].filter(hien);
      const hop = phanTu.map((e) => ({ ten: ten(e), r: e.getBoundingClientRect() }));
      const chong: string[] = [];
      for (let i = 0; i < hop.length; i++) {
        for (let j = i + 1; j < hop.length; j++) {
          const a = hop[i].r;
          const b = hop[j].r;
          const ngang = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const doc = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ngang > 0.5 && doc > 0.5)
            chong.push(`${hop[i].ten} ↔ ${hop[j].ten} (${ngang.toFixed(1)}px)`);
        }
      }
      const tran = hop
        .filter((h) => h.r.left < k.left - 0.5 || h.r.right > k.right + 0.5)
        .map((h) => h.ten);
      return { chong, tran, tim: tim ? tim.getBoundingClientRect().width : null };
    });
    expect(kq.chong, `${w}px: phần tử của thanh chồng nhau`).toEqual([]);
    expect(kq.tran, `${w}px: phần tử tràn khỏi khung thanh`).toEqual([]);
    expect(kq.tim, `${w}px: ô tìm không dưới sàn`).toBeGreaterThanOrEqual(SAN_O_TIM_PX - 1);
  }
}

/**
 * Focus lúc mở trang (ListScreen.md §4, LW13, hàng 31): mở màn danh sách không mang truy vấn thì focus vào ô tìm; mở bằng
 * liên kết đã mang điều kiện (`urlCoDieuKien`) thì focus vùng cuộn của lưới, để đọc ngay kết quả. Luật áp cho mọi màn
 * danh sách.
 */
export async function kiemFocusLucMo(
  page: Page,
  url: string,
  urlCoDieuKien: string,
): Promise<void> {
  await page.goto(url);
  await expect(page.locator('core-data-grid tbody tr[data-row]').first()).toBeVisible();
  await expect(
    page.locator('core-data-grid [role="search"] input'),
    'mở trơn: focus ô tìm',
  ).toBeFocused();
  await page.goto(urlCoDieuKien);
  await expect(page.locator('core-data-grid .vung-cuon')).toBeVisible();
  await expect(
    page.locator('core-data-grid [role="region"]'),
    'mở bằng liên kết mang điều kiện: focus vùng cuộn',
  ).toBeFocused();
}

/**
 * Đệm dưới của vùng nội dung (AppShell.md mục *Kích thước*, đoạn *Đệm dọc*): khung lưới lấp chiều cao dừng cách đáy
 * `<main>` đúng một khe `--core-space-section-md` — không chạm đáy (bo góc dưới không bị cắt) — và phần tử không vẽ gì
 * (host hộp thoại) không chiếm khe của cột flex.
 */
export async function kiemDemDuoi(page: Page, url: string): Promise<void> {
  await page.goto(url);
  const khung = page.locator('core-data-grid');
  await expect(khung.locator('tbody tr[data-row]').first()).toBeVisible();
  const khe = await docDo(page, 'var(--core-space-section-md)');
  const so = await page.evaluate(() => {
    const main = document.querySelector('main')!;
    const g = document.querySelector('core-data-grid')!;
    const goc = g.parentElement!;
    const khongVe = Array.from(goc.children).filter((c) => {
      const cs = getComputedStyle(c);
      return (
        cs.display !== 'none' && cs.display !== 'contents' && c.getBoundingClientRect().height === 0
      );
    });
    return {
      day: main.getBoundingClientRect().bottom - g.getBoundingClientRect().bottom,
      khongVe: khongVe.map((c) => c.tagName.toLowerCase()),
    };
  });
  expect(so.day, 'khung lưới cách đáy vùng nội dung một khe').toBeGreaterThanOrEqual(khe - 1);
  expect(so.khongVe, 'phần tử cao 0 không được là mục flex của cột').toEqual([]);
}

/** Bề rộng (px) của từng nút số trang đang hiện — không tính khoảng lược `…` (nó không phải nút). */
async function rongNutSoTrang(page: Page): Promise<number[]> {
  return page
    .locator('core-pagination .nut.o')
    .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().width));
}

/** Bề rộng và chiều cao (px) của từng nút số trang đang hiện, cùng thứ tự với `rongNutSoTrang`. */
async function kichThuocNutSoTrang(page: Page): Promise<{ rong: number; cao: number }[]> {
  return page.locator('core-pagination .nut.o').evaluateAll((bs) =>
    bs.map((b) => {
      const h = b.getBoundingClientRect();
      return { rong: h.width, cao: h.height };
    }),
  );
}

/**
 * Nút số trang ở danh sách DƯỚI 100 trang — trang mà `url` mở (Pagination.md *Kích thước*; người dùng chốt 2026-11-23,
 * thay lời chốt 2026-11-17 *rộng bằng cỡ control*): mọi nút **tròn**, bề rộng bằng chiều cao `--core-pagination-item-size`
 * (← `--core-size-control-sm`; token tầng component không khai ở `:root` nên đo qua bí danh ngữ nghĩa). Ô *Tới trang*
 * không chật: số bốn chữ số nằm trọn trong ô (không bị cắt).
 */
export async function kiemNutSoTrang(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await expect(page.locator('core-pagination .nut.o').first()).toBeVisible();
  const cao = await docDo(page, 'var(--core-size-control-sm)');
  const rong = await rongNutSoTrang(page);
  expect(rong.length).toBeGreaterThan(0);
  for (const r of rong)
    expect(
      Math.abs(r - cao),
      'nút số trang dưới 100 trang tròn: rộng bằng cao',
    ).toBeLessThanOrEqual(0.5);
  // Tròn = rộng bằng cao CỦA CHÍNH NÚT ĐÓ, đo chiều cao thật (không suy từ token):
  // nút cao hơn rộng là viên thuốc dựng đứng.
  const kichThuoc = await kichThuocNutSoTrang(page);
  expect(kichThuoc.length, 'đo được chiều cao từng nút số trang').toBe(rong.length);
  for (const k of kichThuoc)
    expect(
      Math.abs(k.rong - k.cao),
      `nút số trang dưới 100 trang tròn: rộng ${k.rong} bằng cao ${k.cao} của chính nút`,
    ).toBeLessThanOrEqual(0.5);
  const o = page.locator('core-pagination input[data-key="jump"]');
  await o.evaluate((e: HTMLInputElement) => {
    e.removeAttribute('max');
    e.value = '9999';
  });
  const cat = await o.evaluate((e) => e.scrollWidth - e.clientWidth);
  expect(cat, 'ô Tới trang chứa trọn số bốn chữ số').toBeLessThanOrEqual(0);
}

/**
 * Nút số trang ở danh sách TỪ 100 TRANG (Pagination.md *Kích thước*, 2026-11-23): mọi nút cùng giãn thành viên thuốc —
 * rộng hơn `--core-pagination-item-size`, đủ chứa số có nhiều chữ số nhất (chữ thật của nút dài nhất) cộng đệm ngang
 * `--core-space-inset-xs` mỗi bên, không nút nào bị cắt chữ — và bề rộng ấy KHÔNG đổi khi lật trang: sang trang kế,
 * sang trang cuối, mọi nút vẫn đúng bề rộng cũ (đổi trang không làm thanh xô).
 */
export async function kiemNutSoTrangVienThuoc(
  page: Page,
  url: string,
  soTrang: number,
): Promise<void> {
  await page.goto(url);
  const nutSo = page.locator('core-pagination .nut.o');
  await expect(nutSo.first()).toBeVisible();
  const cao = await docDo(page, 'var(--core-size-control-sm)');
  const dem = await docDo(page, 'var(--core-space-inset-xs)');

  const dauTien = await rongNutSoTrang(page);
  expect(dauTien.length, 'có nút số trang').toBeGreaterThan(0);
  const chuan = dauTien[0]!;
  expect(chuan, 'từ 100 trang nút là viên thuốc, rộng hơn nút tròn').toBeGreaterThan(cao + 0.5);
  for (const r of dauTien)
    expect(Math.abs(r - chuan), 'mọi nút số trang cùng bề rộng').toBeLessThanOrEqual(0.5);

  // Chữ dài nhất đang hiện (trang cuối có đủ chữ số) + đệm hai bên phải nằm gọn trong nút; chữ không bị cắt.
  const chu = await nutSo.evaluateAll((bs) => {
    const dai = bs.reduce((a, b) =>
      b.textContent!.trim().length > a.textContent!.trim().length ? b : a,
    );
    const r = document.createRange();
    r.selectNodeContents(dai);
    return {
      so: dai.textContent!.trim(),
      rong: r.getBoundingClientRect().width,
      cat: bs.map((b) => b.scrollWidth - b.clientWidth),
    };
  });
  expect(chu.so.length, 'nút dài nhất mang đủ chữ số của tổng số trang').toBe(
    String(soTrang).length,
  );
  expect(chuan, 'viên thuốc đủ chứa số dài nhất cộng đệm hai bên').toBeGreaterThanOrEqual(
    chu.rong + 2 * dem - 0.5,
  );
  for (const c of chu.cat) expect(c, 'chữ của nút số trang không bị cắt').toBeLessThanOrEqual(0);

  // Lật trang không đổi bề rộng: trang kế, rồi trang cuối.
  const hienHanh = page.locator('core-pagination .nut[aria-current="page"]');
  await page.locator('core-pagination button[data-key="next"]').click();
  await expect(hienHanh).toHaveText('2');
  for (const r of await rongNutSoTrang(page))
    expect(Math.abs(r - chuan), 'sang trang kế: bề rộng nút không đổi').toBeLessThanOrEqual(0.5);
  await page.locator('core-pagination button[data-key="last"]').click();
  await expect(hienHanh).toHaveText(String(soTrang));
  for (const r of await rongNutSoTrang(page))
    expect(Math.abs(r - chuan), 'sang trang cuối: bề rộng nút không đổi').toBeLessThanOrEqual(0.5);
}

/** Vùng bấm của nút sắp xếp ở tiêu đề cột không dưới 24px (DataGrid.md *Accessibility*: nới bằng đệm; WCAG 2.5.8). */
export async function kiemVungBamNutSapXep(page: Page, url: string): Promise<void> {
  await page.goto(url);
  const nut = page.locator('core-data-grid thead .nut-sap-xep');
  await expect(nut.first()).toBeVisible();
  const cao = await nut.evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().height));
  for (const c of cao) expect(c, 'nút sắp xếp cao tối thiểu 24px').toBeGreaterThanOrEqual(24);
}
