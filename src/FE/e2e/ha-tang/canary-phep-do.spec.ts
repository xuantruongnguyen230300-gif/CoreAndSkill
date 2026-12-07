// Canary của chính các phép đo lớp A và bộ lọc ngoại lệ axe (ADR-0117 T3; 06-testing-strategy.md §8: một test phải
// TỪNG ĐỎ). Mỗi phép đo có ít nhất MỘT ca đỏ — dựng lỗi thật bằng cách cắm CSS/DOM lỗi vào trang đang chạy (hoặc
// vào một trang giả tối thiểu) rồi khẳng định phép đo bắt đúng — và MỘT ca xanh đối chứng (đỏ vì lý do chung chung
// thì không phải canary). Không sửa code sản phẩm: lỗi được cắm ở phía trình duyệt, trong test.
// Phép đo không bắt được lỗi cắm vào là cổng xanh giả — báo, không sửa phép đo cho khớp (test-engineer §🛑 mục 5).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { Page } from '@playwright/test';

import type { ApiGia } from './api-gia';
import { apDungNgoaiLe, dinhDangAxe, quetAxe } from './axe';
import type { ViPhamAxe } from './axe';
import { expect, test } from './fixture';
import {
  a1MotH1,
  a2ChuHienThi,
  a3KhongCuon,
  a4HoFont,
  a5ONhap,
  a6KheGiuaVung,
  a6KheTieuDeMoTa,
  a6KheTrongForm,
  a7TuDien,
  a8CoYKhongCo,
  a9AuthCardResponsive,
  a10OMatKhauDemPhai,
  a11HopLoiTraFocus,
  a12FocusOLoiDau,
  KHONG_CO_DANG_NHAP,
} from './lop-a';
import { loiHeThongKhongLuong } from '../du-lieu-gia/chung';
import { danhSachDonViDangNhapMotMuc } from '../du-lieu-gia/don-vi-dang-nhap';
import { cheDoXemChuaLuu } from '../du-lieu-gia/che-do-xem';
import { danhSachNguoiDungLoiTai } from '../du-lieu-gia/nguoi-dung';
import { moManVaoH1 } from '../man/ca-trong-khung';
import { hoSoDayDu } from '../du-lieu-gia/ho-so';
import {
  kichBanChuaDangNhap,
  kichBanQuanTriBatBuocDoiMatKhau,
  kichBanQuanTriDonVi,
} from '../du-lieu-gia/kich-ban';
import { dinhDangViPham, docDo, docToken } from './lop-a/chung';
import { phanTich, tachBong, tachLop } from './lop-a/a5-o-nhap';
import type { NgoaiLeAxe } from './ngoai-le-axe';

// ---------------------------------------------------------------------------------------------------------------
// Trang giả tối thiểu — cùng origin app, dựng bằng `page.route`, không cần phụ thuộc màn nào của sản phẩm.
async function moHtml(page: Page, html: string): Promise<void> {
  await page.route('**/__canary-lop-a', (route) =>
    route.fulfill({ contentType: 'text/html', body: html }),
  );
  await page.goto('/__canary-lop-a');
}

const TRANG = (than: string, dau = '') =>
  `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>canary</title>${dau}</head><body>${than}</body></html>`;

/**
 * Mở màn đăng nhập (một form cho mọi tài khoản, ADR-0162): màn gọi `GET /core/auth/tenants` ngay khi vào nên ca đó nằm
 * trong `kichBanChuaDangNhap`; chờ danh sách về (form hết `aria-busy`, ô Đơn vị dùng được) rồi mới trả — canary cắm lỗi
 * lên trang đã dựng xong, không phải trang còn khoá.
 */
async function moDangNhap(page: Page, apiGia: ApiGia, duongDan = '/dang-nhap'): Promise<void> {
  apiGia.khaiBao(...kichBanChuaDangNhap());
  await page.goto(duongDan);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('main form')).not.toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('main form').getByRole('combobox')).toBeEnabled();
}

/**
 * Như `moDangNhap` nhưng máy đã nhớ đơn vị `SO-GD` (khoá `core.last-tenant-code`): ô Đơn vị chọn sẵn, nên form chỉ còn
 * thiếu tên đăng nhập và mật khẩu — ca nào gõ rồi gửi (A11) hay cần ô lỗi ĐẦU TIÊN là ô tên đăng nhập (A12) dựng trên đây.
 */
async function moDangNhapDaNhoDonVi(page: Page, apiGia: ApiGia): Promise<void> {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('core.last-tenant-code', 'SO-GD');
    } catch {
      // Trang about:blank không có localStorage — không phải lỗi.
    }
  });
  await moDangNhap(page, apiGia);
}

/** Màn đổi mật khẩu bắt buộc — màn xác thực DUY NHẤT có mô tả dưới tiêu đề (A6c). */
async function moDoiMatKhauBatBuoc(page: Page, apiGia: ApiGia): Promise<void> {
  apiGia.khaiBao(...kichBanQuanTriBatBuocDoiMatKhau());
  await page.goto('/doi-mat-khau-bat-buoc');
  await expect(page.locator('h1')).toBeVisible();
}

const cam = (page: Page, css: string) => page.addStyleTag({ content: css });
const nutGui = (page: Page) => page.locator('main form button[type=submit]');

function chua(viPham: readonly string[], ...manh: (string | RegExp)[]): void {
  const gop = viPham.join('\n');
  expect(gop, 'phép đo phải ĐỎ').not.toBe('');
  for (const m of manh)
    expect(gop).toMatch(
      m instanceof RegExp ? m : new RegExp(m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    );
}

// ---------------------------------------------------------------------------------------------------------------
test.describe('A1 — một <h1>', () => {
  test('đỏ: trang không có h1 (trang trắng)', async ({ page }) => {
    await moHtml(page, TRANG('<main><p>trống</p></main>'));
    chua((await a1MotH1.do(page)).viPham, '0 thẻ <h1>');
  });
  test('đỏ: hai h1', async ({ page }) => {
    await moHtml(page, TRANG('<main><h1>a</h1><h1>b</h1></main>'));
    chua((await a1MotH1.do(page)).viPham, '2 thẻ <h1>');
  });
  test('đỏ: h1 có trong DOM nhưng ẩn', async ({ page }) => {
    await moHtml(page, TRANG('<main><h1 style="display:none">a</h1></main>'));
    chua((await a1MotH1.do(page)).viPham, 'không hiện');
  });
  test('đỏ: màn xác thực mà h1 ở ngoài <main>', async ({ page }) => {
    await moHtml(page, TRANG('<h1>a</h1><main></main>'));
    chua((await a1MotH1.do(page, { trongMain: true })).viPham, 'không nằm trong <main>');
  });
  test('xanh: một h1 hiện trong main', async ({ page }) => {
    await moHtml(page, TRANG('<main><h1>a</h1></main>'));
    expect((await a1MotH1.do(page, { trongMain: true })).viPham).toEqual([]);
  });
});

test.describe('A2 — chữ hiển thị', () => {
  const GOC = ['xacThuc', 'loi', 'chung'];
  test('đỏ: placeholder "null" (lỗi thật 05/10 của ô xác thực cũ)', async ({ page }) => {
    await moHtml(page, TRANG('<main><input placeholder="null"></main>'));
    chua((await a2ChuHienThi.do(page, GOC)).viPham, /thuộc tính placeholder.*"null"/);
  });
  test('đỏ: chữ undefined, NaN, [object Object] trong nội dung', async ({ page }) => {
    await moHtml(
      page,
      TRANG('<main><p>undefined</p><p>Tổng NaN đồng</p><p>[object Object]</p></main>'),
    );
    const vp = (await a2ChuHienThi.do(page, GOC)).viPham;
    chua(vp, '"undefined"', 'Tổng NaN đồng', '[object Object]');
  });
  test('đỏ: aria-label, title, alt mang null', async ({ page }) => {
    await moHtml(
      page,
      TRANG(
        '<main><button aria-label="null">x</button><span title="undefined">y</span><img alt="NaN" src="data:,"></main>',
      ),
    );
    chua((await a2ChuHienThi.do(page, GOC)).viPham, 'aria-label', 'title', 'alt');
  });
  test('đỏ: khoá dịch hiện ra thành chữ, trong nội dung và trong thuộc tính', async ({ page }) => {
    await moHtml(
      page,
      TRANG(
        '<main><h1>xacThuc.dangNhap.tieuDe</h1><input placeholder="loi.CORE.AUTH.LOCKED_OUT"></main>',
      ),
    );
    chua(
      (await a2ChuHienThi.do(page, GOC)).viPham,
      'xacThuc.dangNhap.tieuDe',
      'loi.CORE.AUTH.LOCKED_OUT',
    );
  });
  test('đỏ: tiêu đề tab là khoá dịch', async ({ page }) => {
    await moHtml(
      page,
      TRANG('<main></main>').replace(
        '<title>canary</title>',
        '<title>xacThuc.dangNhap.tieuDe</title>',
      ),
    );
    chua((await a2ChuHienThi.do(page, GOC)).viPham, 'document.title');
  });
  test('xanh: chữ thường, tên đăng nhập có dấu chấm, từ chứa "null" trong từ khác, placeholder vắng', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG(
        '<main><h1>Đăng nhập</h1><p>an.nv</p><p>nullable</p><p>Tài khoản an.nv đang dùng mật khẩu tạm.</p><input></main>',
      ),
    );
    expect((await a2ChuHienThi.do(page, GOC)).viPham).toEqual([]);
  });
  test('đỏ: chưa có tệp dịch nào thì phép đo ném lỗi, không xanh rỗng', async () => {
    const { docGocKhoaDich } = await import('./lop-a/a2-chu-hien-thi');
    expect(() => docGocKhoaDich(__dirname)).toThrow(/Không đọc được khoá dịch nào/);
    expect(docGocKhoaDich().length).toBeGreaterThan(3);
  });
});

test.describe('A3 — không cuộn khi đủ chỗ', () => {
  const CSS_COT = (minHeightMain: string) =>
    `body{margin:0}.cot{display:flex;flex-direction:column;min-height:100dvh}main{${minHeightMain};padding:16px;display:flex;align-items:center;justify-content:center}main>div{height:300px}footer{height:40px}`;
  test('đỏ: bản lỗi cũ — vùng bọc main tự khai min-height 100dvh rồi Footer xếp sau (lỗi thật 05/10)', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG(
        '<div class="cot"><main><div></div></main><footer>f</footer></div>',
        `<style>${CSS_COT('min-height:100dvh')}</style>`,
      ),
    );
    chua((await a3KhongCuon.do(page)).viPham, 'trang cuộn dọc');
  });
  test('đỏ: Footer không sát đáy khi còn dư chỗ', async ({ page }) => {
    await moHtml(
      page,
      TRANG(
        '<div class="cot"><main style="flex:none"><div></div></main><footer>f</footer></div>',
        `<style>${CSS_COT('flex:none')}</style>`,
      ),
    );
    chua((await a3KhongCuon.do(page)).viPham, 'Footer không sát đáy');
  });
  test('xanh: cột min-height 100dvh, main chiếm phần còn lại, Footer sát đáy', async ({ page }) => {
    await moHtml(
      page,
      TRANG(
        '<div class="cot"><main style="flex:1 1 auto"><div></div></main><footer>f</footer></div>',
        `<style>${CSS_COT('flex:1 1 auto')}</style>`,
      ),
    );
    expect((await a3KhongCuon.do(page)).viPham).toEqual([]);
  });
  test('xanh có ghi chú: khung nhìn thấp hơn nội dung thì không đo, nói rõ lý do', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG(
        '<div class="cot"><main><div style="height:2000px"></div></main><footer>f</footer></div>',
        `<style>${CSS_COT('flex:1 1 auto')}</style>`,
      ),
    );
    const kq = await a3KhongCuon.do(page);
    expect(kq.viPham).toEqual([]);
    expect(kq.ghiChu).toMatch(/thấp hơn nội dung/);
  });
  test('đỏ trên app thật: cắm lại min-height 100dvh cho vùng bọc khung ở trang đăng nhập', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(
      page,
      '.auth-page__main{min-height:100dvh !important}core-auth-page .auth-page{min-height:0 !important}',
    );
    chua((await a3KhongCuon.do(page)).viPham, 'trang cuộn dọc');
  });
});

test.describe('A4 — họ font', () => {
  test('đỏ trên app thật: nhãn nút chính rơi về Arial (lỗi thật 05/10 của Button)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `main form button{font-family:Arial !important}`);
    chua(
      (await a4HoFont.do(page)).viPham,
      /họ font "Arial", spec đòi "Inter"/,
    );
  });
  test('đỏ trên app thật: ô nhập không kế thừa — font hệ thống', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `input{font-family:monospace !important}`);
    chua((await a4HoFont.do(page)).viPham, /<input.*họ font "monospace"/);
  });
  test('đỏ: font đúng tên nhưng không có @font-face nào — chưa nạp', async ({ page }) => {
    await moHtml(
      page,
      TRANG(
        '<main><p style="font-family:var(--core-font-family-sans)">chữ</p></main>',
        `<style>:root{--core-font-family-sans:'Khong Ton Tai',Arial}</style>`,
      ),
    );
    chua((await a4HoFont.do(page)).viPham, 'không có @font-face');
  });
  test('đỏ: không có token --core-font-family-sans', async ({ page }) => {
    await moHtml(page, TRANG('<main><p>chữ</p></main>'));
    chua((await a4HoFont.do(page)).viPham, '--core-font-family-sans');
  });
  test('xanh: nút chữ, ô nhập dùng --core-font-family-sans; nút chỉ có icon không bị tính là có chữ', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect((await a4HoFont.do(page)).viPham).toEqual([]);
  });
});

// A5 đo khung ô theo `FormField.md` §Trạng thái (mixin `o-khung`). Nền cho mọi ca của khối: app thật. Ô lỗi có focus phải về
// nền focus (spec: lỗi không tô nền; nền focus như mọi ô) — ca đỏ cắm lại lỗi cũ.
// Ca xanh = nền; mỗi ca đỏ = nền + ĐÚNG MỘT lỗi cắm (T12:cap-xanh-do).
const LOI_CU_A5 = `.core-form-field__control[data-status]:focus-within{background-color:rgb(255, 234, 244) !important}`;
const moFormA5 = async (page: Page, apiGia: ApiGia) => {
  await moDangNhap(page, apiGia);
};
const CHON_O = '.core-form-field__control';

test.describe('A5 — ô nhập chữ', () => {
  test('xanh: app hôm nay — khung ô ở mọi trạng thái', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    expect((await a5ONhap.do(page, nutGui(page))).viPham).toEqual([]);
  });
  test('đỏ: ô lỗi có focus giữ nền lỗi (lỗi cũ)', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, LOI_CU_A5);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /lỗi · focus: nền rgb/);
  });
  test('đỏ: ô lỗi tô nền lúc nghỉ — spec: lỗi không tô nền', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(
      page,
      `${CHON_O}[data-status='error']:not(:focus-within){background-color:rgb(255, 234, 244) !important}`,
    );
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /lỗi · nghỉ: nền rgb\(255, 234, 244\)/);
  });
  test('đỏ: viền hiện màu lúc nghỉ (ô không còn viền trong suốt)', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:not(:focus-within,[data-status]){border-color:rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · nghỉ: viền trên màu rgb\(1, 2, 3\)/);
  });
  test('đỏ: mất viền giữ chỗ — viền 0px thay vì 1px trong suốt', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}{border-width:0 !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · nghỉ: viền trên dày 0px, spec đòi 1px/);
  });
  test('đỏ: viền mờ trong lúc nghỉ (khung cũ)', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(
      page,
      `${CHON_O}:not(:hover,:focus-within,[data-status]){box-shadow:inset 0 0 0 1px rgb(1, 2, 3) !important}`,
    );
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · nghỉ: có viền mờ trong/);
  });
  test('đỏ: vòng bóng khi ô không có focus', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:not(:focus-within){box-shadow:0 0 0 3px rgb(1, 2, 3) !important}`);
    chua(
      (await a5ONhap.do(page, nutGui(page))).viPham,
      /hợp lệ · nghỉ: có vòng focus \(3px rgb\(1, 2, 3\)\) khi ô không có focus/,
    );
  });
  test('đỏ: rê chuột không đổi sang nền hover — nền sai màu', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:hover:not(:focus-within){background-color:rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · hover \(không focus\): nền rgb\(1, 2, 3\)/);
  });
  test('đỏ: rê chuột đè viền — ô lỗi mất màu lỗi, ô hợp lệ hiện viền', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:hover:not(:focus-within){border-color:rgb(1, 2, 3) !important}`);
    chua(
      (await a5ONhap.do(page, nutGui(page))).viPham,
      /lỗi · hover.*viền trên màu rgb\(1, 2, 3\)/,
      /hợp lệ · hover.*viền trên màu rgb\(1, 2, 3\)/,
    );
  });
  test('đỏ: focus vẽ bằng outline xanh thay vì bóng — spec: không outline', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within{outline:2px solid rgb(0, 102, 255) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: có outline 2px solid/);
  });
  test('đỏ: focus mất vòng bóng', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within{box-shadow:none !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: không có vòng focus, spec đòi 2px/);
  });
  test('đỏ: vòng focus mảnh 1px', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within{box-shadow:0 0 0 1px var(--core-color-border-input-focus-halo) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: vòng focus dày 1px, spec đòi 2px/);
  });
  test('đỏ: vòng focus sai màu', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within{box-shadow:0 0 0 3px rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: vòng focus màu rgb\(1, 2, 3\)/);
  });
  test('đỏ: bóng focus lệch và nhoè — không phải vòng loang đều', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(
      page,
      `${CHON_O}:focus-within{box-shadow:0 2px 6px 3px var(--core-color-border-input-focus-halo) !important}`,
    );
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: có bóng lệch hay nhoè/);
  });
  test('đỏ: viền focus sai màu', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within:not([data-status]){--_border:rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /hợp lệ · focus: viền trên màu rgb\(1, 2, 3\)/);
  });
  test('đỏ: viền đổi border-width khi focus — chữ lệch và kích thước đổi', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:focus-within{border-width:3px !important}`);
    chua(
      (await a5ONhap.do(page, nutGui(page))).viPham,
      /hợp lệ · focus: viền trên dày 3px/,
      /hợp lệ · focus: (chữ lệch|kích thước)/,
    );
  });
  test('đỏ: ô lỗi nhận focus mất màu lỗi ở viền', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(
      page,
      `${CHON_O}[data-status='error']:focus-within{--_border:var(--core-color-border-input-focus) !important}`,
    );
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /lỗi · focus: viền trên màu/);
  });
  test('đỏ: vô hiệu đổi nền thay vì mờ cả ô', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(
      page,
      `${CHON_O}:has(:disabled){opacity:1 !important;background-color:rgb(234, 236, 238) !important}`,
    );
    chua(
      (await a5ONhap.do(page, nutGui(page))).viPham,
      /vô hiệu · nghỉ: nền rgb\(234, 236, 238\)/,
      /vô hiệu · nghỉ: độ mờ hiệu lực của khung 1,/,
    );
  });
  // Cặp xanh–đỏ (T12): ca xanh là «xanh: app hôm nay» đầu khối — app thật đã đo nhãn ở mọi lần khoá ô và không báo gì.
  test('đỏ: vô hiệu làm mờ cả field (nhãn mờ theo) — spec: nhãn, hướng dẫn, lỗi không mờ', async ({
    page,
    apiGia,
  }) => {
    await moFormA5(page, apiGia);
    await cam(page, `.core-form-field:has(.core-input:disabled){opacity:0.5 !important}`);
    chua(
      (await a5ONhap.do(page, nutGui(page))).viPham,
      /vô hiệu · nghỉ: độ mờ hiệu lực của nhãn 0\.5, spec đòi 1 \(nhãn, hướng dẫn, lỗi không mờ\)/,
    );
  });
  test('đỏ: vô hiệu đổi màu chữ', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `.core-input:disabled{color:rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /vô hiệu · nghỉ: chữ màu rgb\(1, 2, 3\)/);
  });
  test('đỏ: rê chuột lên ô vô hiệu đổi viền', async ({ page, apiGia }) => {
    await moFormA5(page, apiGia);
    await cam(page, `${CHON_O}:has(:disabled):hover{border-color:rgb(1, 2, 3) !important}`);
    chua((await a5ONhap.do(page, nutGui(page))).viPham, /vô hiệu · hover: viền .*rgb\(1, 2, 3\)/);
  });
  test('đỏ: form không chặn ô rỗng nên không dựng được trạng thái lỗi — phép đo nói rõ, không xanh im lặng', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG(
        '<main><form onsubmit="return false"><core-form-field><div class="core-form-field__control"><input id="o1"></div></core-form-field><button type="submit">gui</button></form></main>',
        '<style>:root{--core-border-width-default:1px;--core-focus-ring-width:2px;--core-focus-ring-color:rgba(0,0,255,.8);--core-focus-halo-width:2px;--core-color-border-input-focus-halo:rgba(0,0,255,.3);--core-opacity-disabled:0.45;' +
          '--core-color-border-input-focus:#05d;--core-color-border-danger:#c00;' +
          '--core-color-bg-input:#eee;--core-color-bg-input-hover:#eee;--core-color-bg-input-focus:#fff}</style>',
      ),
    );
    chua((await a5ONhap.do(page, nutGui(page))).viPham, 'không có aria-invalid="true"');
  });
});

// Bộ tách giá trị CSS của A5 — chạy ở Node, không cần trang. Ca đỏ của từng nhánh là chuỗi computed style dựng tay.
test.describe('A5 — bộ tách khung (phanTich)', () => {
  const tho = (them: Partial<Parameters<typeof phanTich>[0]> = {}): Parameters<typeof phanTich>[0] => ({
    vien: ['tren', 'phai', 'day', 'trai'].map((canh) => ({
      canh,
      day: '1px',
      kieu: 'solid',
      mau: 'rgba(0, 0, 0, 0)',
    })),
    bong: 'none',
    outline: { kieu: 'none', day: '3px' },
    doMo: 1,
    mauNen: 'rgb(255, 255, 255)',
    mauChu: 'rgb(0, 0, 0)',
    rong: 100,
    cao: 32,
    lechChu: 8,
    trungFocusVisible: false,
    doMoChu: [],
    ...them,
  });
  test('xanh: khung lúc nghỉ — viền 1px trong suốt bốn cạnh, không bóng, không outline', () => {
    const d = phanTich(tho());
    expect(d).toMatchObject({ bongTrong: null, bongLa: null, vong: null, outline: null });
    expect(d.vien).toHaveLength(4);
    for (const v of d.vien) expect(v).toMatchObject({ day: 1, mau: 'rgba(0, 0, 0, 0)' });
  });
  test('đỏ: kiểu viền none là dày 0 dù độ dày khai 3px', () => {
    const d = phanTich(tho({ vien: tho().vien.map((v) => ({ ...v, kieu: 'none', day: '3px' })) }));
    for (const v of d.vien) expect(v.day).toBe(0);
  });
  test('xanh: bóng ngoài không lệch, không nhoè là vòng focus; lấy loang lớn nhất', () => {
    expect(phanTich(tho({ bong: 'rgba(30, 58, 138, 0.8) 0px 0px 0px 3px' })).vong).toEqual({
      day: 3,
      mau: 'rgba(30, 58, 138, 0.8)',
    });
    const hai = phanTich(tho({ bong: 'rgb(1, 1, 1) 0px 0px 0px 1px, rgb(2, 2, 2) 0px 0px 0px 4px' }));
    expect(hai.vong).toEqual({ day: 4, mau: 'rgb(2, 2, 2)' });
    expect(hai.bongLa).toBeNull();
  });
  test('đỏ: bóng ngoài lệch hay nhoè không phải vòng — vào bongLa', () => {
    const d = phanTich(tho({ bong: 'rgba(0, 0, 0, 0.2) 0px 2px 6px 0px' }));
    expect(d.vong).toBeNull();
    expect(d.bongLa).toMatch(/0px 2px 6px 0px/);
  });
  test('đỏ: bóng trong (inset) là viền mờ trong, không phải vòng focus', () => {
    const d = phanTich(tho({ bong: 'rgb(9, 9, 9) 0px 0px 0px 1px inset' }));
    expect(d.vong).toBeNull();
    expect(d.bongTrong).toMatch(/inset/);
  });
  test('outline: kiểu solid dày > 0 là có; kiểu none bỏ qua độ dày mặc định', () => {
    expect(phanTich(tho({ outline: { kieu: 'solid', day: '2px' } })).outline).toMatch(/2px solid/);
    expect(phanTich(tho({ outline: { kieu: 'solid', day: '0px' } })).outline).toBeNull();
    expect(phanTich(tho()).outline).toBeNull();
  });
  test('tachLop: dấu phẩy trong rgb(), linear-gradient() không tách', () => {
    expect(tachLop('linear-gradient(0deg, rgb(1, 2, 3), rgb(1, 2, 3)), url(a.png)')).toEqual([
      'linear-gradient(0deg, rgb(1, 2, 3), rgb(1, 2, 3))',
      'url(a.png)',
    ]);
    expect(tachBong('rgba(1, 2, 3, 0.5) 0px 0px 0px 1px inset, rgb(0, 0, 0) 0px 2px 8px 0px')).toHaveLength(2);
  });
});

test.describe('A6 — khe liền kề', () => {
  test('đỏ: khe trong form về 0 — nút dính ô mật khẩu, nhãn dính ô (lỗi thật 05/10 của AuthCard)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `main form{gap:0 !important}`);
    chua(
      (await a6KheTrongForm.do(page)).viPham,
      /→ nút chính: khe 0\.0px, spec đòi \d+px \(--core-auth-card-form-gap\)/,
      /→ nhãn trường.*khe 0\.0px/,
    );
  });
  test('đỏ: khe nhãn → ô sai bậc', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.core-form-field__label{padding-block-end:0 !important}`);
    chua(
      (await a6KheTrongForm.do(page)).viPham,
      /nhãn → ô.*khe 0\.0px, spec đòi \d+px \(--core-space-gap-md\)/,
    );
  });
  test('đỏ: khe ô → dòng chân về 0 — spec đòi --core-space-gap-xs', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.core-form-field__footer{padding-block-start:0 !important}`);
    chua(
      (await a6KheTrongForm.do(page)).viPham,
      /ô #.* → <div\.core-form-field__footer>: khe 0\.0px, spec đòi \d+px \(--core-space-gap-xs\)/,
    );
  });
  // Hai phía của khu lỗi là khe trong form (AuthCard.md:73): khe cột về 0 thì chỉ còn lề âm của khu lỗi (-2px) — ĐỎ ở bậc
  // `--core-auth-card-form-gap`, không phải bậc khe giữa vùng.
  test('đỏ: khe hai phía khu lỗi sai bậc (cột về 0) — spec đòi --core-auth-card-form-gap', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.auth-card{gap:0 !important}`);
    chua(
      (await a6KheGiuaVung.do(page)).viPham,
      /auth-card__dau> → <div\.auth-card__cho-loi>: khe -2\.0px, spec đòi \d+px \(--core-auth-card-form-gap\)/,
      /auth-card__cho-loi> → <form[^>]*>: khe -2\.0px, spec đòi \d+px \(--core-auth-card-form-gap\)/,
    );
  });
  test('đỏ: khu lỗi mang khe giữa vùng (lề âm bị bỏ) — khe 8px, spec đòi 6px (--core-auth-card-form-gap)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.auth-card__cho-loi{margin-block:0 !important}`);
    chua(
      (await a6KheGiuaVung.do(page)).viPham,
      /auth-card__dau> → <div\.auth-card__cho-loi>: khe 8\.0px, spec đòi 6px \(--core-auth-card-form-gap\)/,
      /auth-card__cho-loi> → <form[^>]*>: khe 8\.0px, spec đòi 6px \(--core-auth-card-form-gap\)/,
    );
  });
  test('đỏ: khe giữa hai vùng thường (form → liên kết phụ) sai bậc — spec đòi --core-auth-card-gap', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    // Màn đăng nhập không có vùng thường nào sau form: cắm một vùng liên kết phụ rồi bỏ khe cột.
    await page.evaluate(() => {
      const lienKet = document.createElement('p');
      lienKet.className = 'canary-lien-ket-phu';
      lienKet.textContent = 'liên kết phụ';
      document.querySelector('main .auth-card')!.appendChild(lienKet);
    });
    // Cùng vùng cắm vào mà KHÔNG bỏ khe cột → xanh: phép đo không đỏ oan khe giữa vùng thường.
    expect((await a6KheGiuaVung.do(page)).viPham).toEqual([]);
    await cam(page, `.auth-card{gap:0 !important}`);
    chua(
      (await a6KheGiuaVung.do(page)).viPham,
      /<form[^>]*> → <p\.canary-lien-ket-phu>: khe 0\.0px, spec đòi 8px \(--core-auth-card-gap\)/,
    );
  });
  test('đỏ trên màn đổi mật khẩu bắt buộc: khe tiêu đề → mô tả bị kéo giãn (lề thừa trên mô tả) → khe 12px, spec đòi 2px', async ({
    page,
    apiGia,
  }) => {
    await moDoiMatKhauBatBuoc(page, apiGia);
    await cam(page, `.auth-card__mo-ta{margin-top:10px !important}`);
    chua(
      (await a6KheTieuDeMoTa.do(page)).viPham,
      /tiêu đề <h1> → mô tả: khe 12\.0px, spec đòi 2px \(--core-auth-card-head-gap\)/,
    );
  });
  test('xanh trên màn đổi mật khẩu bắt buộc: khe tiêu đề → mô tả đúng --core-auth-card-head-gap', async ({
    page,
    apiGia,
  }) => {
    await moDoiMatKhauBatBuoc(page, apiGia);
    expect((await a6KheTieuDeMoTa.do(page)).viPham).toEqual([]);
  });
  test('đỏ: màn không có mô tả mà người gọi đòi A6c', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    chua((await a6KheTieuDeMoTa.do(page)).viPham, 'phải có mô tả');
  });
  test('xanh: khe trong form và giữa vùng đúng bậc, kể cả khi dòng lỗi đang hiện', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect((await a6KheTrongForm.do(page)).viPham).toEqual([]);
    expect((await a6KheGiuaVung.do(page)).viPham).toEqual([]);
    await nutGui(page).click();
    await expect(page.locator('main form input[aria-invalid="true"]').first()).toBeVisible();
    expect((await a6KheTrongForm.do(page)).viPham).toEqual([]);
  });
});

// A7 so ô tự điền với CHÍNH ô đó khi không tự điền. Nền cho mọi ca của khối: app thật — mã có quy tắc `:autofill` (NL-461:
// nền chỉ vẽ dưới nét chữ, chữ đặt qua `-webkit-text-fill-color`; DESIGN.md §2.6 dòng Trình duyệt tự điền). Ca xanh = nền;
// mỗi ca đỏ = nền + ĐÚNG MỘT lỗi cắm (T12:cap-xanh-do). Lỗi "trình duyệt tự do" = bỏ quy tắc của app: nền xanh nhạt và chữ
// `FieldText` của trình duyệt lộ ra.
const TU_DO_A7 = `.core-input:autofill{background-clip:border-box !important;-webkit-text-fill-color:FieldText !important}`;

test.describe('A7 — ô tự điền', () => {
  test('đỏ: không có quy tắc tự điền — nền xanh nhạt và chữ FieldText của trình duyệt lộ ra', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, TU_DO_A7);
    chua(
      (await a7TuDien.do(page)).viPham,
      /tự điền: nền thật rgb\(232, 240, 254\), khi không tự điền rgb\(\d+, \d+, \d+\)/,
      /tự điền: chữ rgb\(0, 0, 0\)/,
    );
  });
  test('đỏ: nền tự điền xanh nhạt của Chrome lộ ra (lỗi thật 05/10)', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.core-input:autofill{background-clip:border-box !important}`);
    chua(
      (await a7TuDien.do(page)).viPham,
      /· tự điền: nền thật rgb\(232, 240, 254\), khi không tự điền rgb\(\d+, \d+, \d+\)/,
    );
  });
  test('đỏ: chữ tự điền đổi màu', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.core-input:autofill{-webkit-text-fill-color:rgb(255,0,0) !important}`);
    chua((await a7TuDien.do(page)).viPham, /· tự điền: chữ rgb\(255, 0, 0\)/);
  });
  test('đỏ: ô tự điền rồi bị khoá mang chữ khác ô khoá không tự điền', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, `.core-input:disabled:autofill{-webkit-text-fill-color:rgb(255,0,0) !important}`);
    chua((await a7TuDien.do(page)).viPham, /tự điền \+ vô hiệu: chữ rgb\(255, 0, 0\)/);
  });
  test('xanh: app hôm nay giữ nền và chữ khi tự điền, cả khi khoá, kể cả theme tối', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect((await a7TuDien.do(page)).viPham).toEqual([]);
    await page.evaluate(() => document.documentElement.setAttribute('data-core-color', 'dark'));
    expect((await a7TuDien.do(page)).viPham).toEqual([]);
  });
});

test.describe('A8 — cố ý không có', () => {
  test('xanh: form chung (ô Đơn vị chọn từ danh sách) không có phần tử nào bị cấm', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect((await a8CoYKhongCo.do(page, KHONG_CO_DANG_NHAP)).viPham).toEqual([]);
  });
  test('xanh: danh sách một mục (ô Đơn vị ẩn) cũng không có phần tử nào bị cấm', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanChuaDangNhap(), danhSachDonViDangNhapMotMuc());
    await page.goto('/dang-nhap');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('main form')).not.toHaveAttribute('aria-busy', 'true');
    expect((await a8CoYKhongCo.do(page, KHONG_CO_DANG_NHAP)).viPham).toEqual([]);
  });
  const cacCaDo: [string, string, RegExp][] = [
    ['ô gõ mã đơn vị', `<input autocomplete="organization">`, /ô gõ mã đơn vị.*:131/],
    ['ảnh logo', `<img alt="" src="data:,">`, /ảnh logo trong khung.*:135/],
    ['ô ghi nhớ đăng nhập', `<input type="checkbox">`, /ô ghi nhớ đăng nhập.*:136/],
    ['liên kết quên mật khẩu', `<a href="/quen-mat-khau">x</a>`, /liên kết trong khung.*:131, 137/],
    [
      'liên kết "Quản trị hệ thống" đã gỡ (ADR-0162)',
      `<a href="/dang-nhap?cheDo=van-hanh">Quản trị hệ thống</a>`,
      /liên kết trong khung.*:131, 137/,
    ],
    [
      'LanguageSwitcher',
      `<app-language-switcher></app-language-switcher>`,
      /LanguageSwitcher.*:139/,
    ],
  ];
  for (const [ten, html, mong] of cacCaDo) {
    test(`đỏ: cắm ${ten} vào khung đăng nhập`, async ({ page, apiGia }) => {
      await moDangNhap(page, apiGia);
      await page.evaluate(
        (h) => document.querySelector('main')!.insertAdjacentHTML('beforeend', h),
        html,
      );
      chua((await a8CoYKhongCo.do(page, KHONG_CO_DANG_NHAP)).viPham, mong);
    });
  }
  test('đỏ: ô gõ mã đơn vị hiện sau khi bấm gửi vẫn bị bắt (mọi trạng thái)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await nutGui(page).click();
    await page.evaluate(() =>
      document
        .querySelector('main form')!
        .insertAdjacentHTML('afterbegin', '<input autocomplete="organization">'),
    );
    chua((await a8CoYKhongCo.do(page, KHONG_CO_DANG_NHAP)).viPham, 'ô gõ mã đơn vị');
  });
});

test.describe('axe — quét WCAG A/AA và ngoại lệ có tên', () => {
  const vp = (id: string, ...target: string[]): ViPhamAxe => ({
    id,
    impact: 'serious',
    help: 'h',
    helpUrl: 'u',
    nodes: target.map((t) => ({ target: [t], html: `<x id="${t}">` })),
  });
  const ngoaiLe = (
    quyTac: string,
    boChon: string,
    extra: Partial<NgoaiLeAxe> = {},
  ): NgoaiLeAxe => ({
    quyTac,
    boChon,
    man: 'man-x',
    lyDo: 'lý do',
    ngay: '2026-10-06',
    canCu: 'canary',
    ...extra,
  });

  test('đỏ trên app thật: ảnh thiếu alt bị axe bắt (image-alt)', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await page.evaluate(() =>
      document
        .querySelector('main')!
        .insertAdjacentHTML(
          'beforeend',
          '<img id="anh-xau" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">',
        ),
    );
    await expect(quetAxe(page, 'man-canary', 'rong-sang')).rejects.toThrow(
      /image-alt[\s\S]*#anh-xau/,
    );
  });
  test('đỏ trên app thật: chữ tương phản thấp bị axe bắt (color-contrast)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    // KHÔNG đặt `background` riêng cho phần tử cắm: axe đòi hộp của phần tử có nền đục phải bao trọn vùng chữ, mà
    // line-height gốc (≈1.26em) thấp hơn vùng nội dung của font nên chữ lấn ~1px lên trên hộp → axe không đo
    // được nền và trả `incomplete` (elmPartiallyObscured) thay vì vi phạm — canary xanh giả 12/11. Để chữ nằm trên
    // nền thật của app thì axe đo đúng, và đúng với cách vi phạm thật xuất hiện.
    // Màu chữ cắm phải KHÁC nền trang rõ rệt nhưng vẫn dưới 4.5:1 (#999 trên nền trang ngả sắc ≈ 2.2:1). Màu cắm gần BẰNG nền
    // (như #ddd khi nền trang là #d9deeb, ADR-0165) thì axe trả kết quả "incomplete" lý do equalRatio — coi là chữ ẩn — chứ không báo
    // vi phạm, và canary xanh giả.
    await page.evaluate(() =>
      document
        .querySelector('main')!
        .insertAdjacentHTML('beforeend', '<p id="chu-nhat" style="color:#999">chữ nhạt</p>'),
    );
    await expect(quetAxe(page, 'man-canary', 'rong-sang')).rejects.toThrow(
      /color-contrast[\s\S]*#chu-nhat/,
    );
  });
  test('xanh: trang đăng nhập sạch axe, không ngoại lệ nào', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await quetAxe(page, 'man-canary', 'rong-sang');
  });
  test('lọc: ngoại lệ khớp cả quy tắc lẫn phần tử thì gỡ vi phạm đó, không gỡ vi phạm khác', () => {
    const kq = apDungNgoaiLe(
      [vp('color-contrast', '#a', '#b'), vp('image-alt', '#a')],
      'man-x',
      'rong-sang',
      [ngoaiLe('color-contrast', '#a')],
    );
    expect(kq.moCoi).toEqual([]);
    expect(kq.conLai.map((v) => [v.id, v.nodes.map((n) => n.target[0])])).toEqual([
      ['color-contrast', ['#b']],
      ['image-alt', ['#a']],
    ]);
  });
  test('đỏ: ngoại lệ mồ côi — không khớp vi phạm nào — bị nêu tên', () => {
    const kq = apDungNgoaiLe([], 'man-x', 'rong-sang', [ngoaiLe('color-contrast', '#a')]);
    expect(kq.moCoi).toHaveLength(1);
    expect(dinhDangAxe(kq.conLai, kq.moCoi)).toMatch(/ngoại lệ mồ côi: color-contrast × #a/);
  });
  test('đỏ: cùng phần tử nhưng khác quy tắc thì ngoại lệ không che, và mồ côi', () => {
    const kq = apDungNgoaiLe([vp('image-alt', '#a')], 'man-x', 'rong-sang', [
      ngoaiLe('color-contrast', '#a'),
    ]);
    expect(kq.conLai).toHaveLength(1);
    expect(kq.moCoi).toHaveLength(1);
  });
  test('ngoại lệ của màn hay project khác không áp, không bị tính mồ côi', () => {
    const kq = apDungNgoaiLe([], 'man-x', 'rong-sang', [
      ngoaiLe('a', '#a', { man: 'man-khac' }),
      ngoaiLe('a', '#a', { project: ['hep-sang'] }),
    ]);
    expect(kq.moCoi).toEqual([]);
    expect(kq.conLai).toEqual([]);
  });
});

const TAT_CA_PHEP_DO = [
  a1MotH1,
  a2ChuHienThi,
  a3KhongCuon,
  a4HoFont,
  a5ONhap,
  a6KheTrongForm,
  a6KheGiuaVung,
  a6KheTieuDeMoTa,
  a7TuDien,
  a8CoYKhongCo,
  a9AuthCardResponsive,
  a10OMatKhauDemPhai,
  a11HopLoiTraFocus,
  a12FocusOLoiDau,
];

test.describe('khuôn thông điệp đỏ', () => {
  test('thông điệp đỏ nêu mã, tên và từng dòng spec nguồn tệp:dòng', async ({ page }) => {
    await moHtml(page, TRANG('<main></main>'));
    await expect(a1MotH1.kiem(page)).rejects.toThrow(
      /\[A1\][\s\S]*PageHeader\.md:158[\s\S]*AuthCard\.md:138/,
    );
  });
  test('mỗi phép đo mang ít nhất một nguồn dạng docs/Design/...:dòng', () => {
    for (const p of TAT_CA_PHEP_DO) {
      expect(p.thongTin.nguon.length, p.thongTin.ma).toBeGreaterThan(0);
      for (const n of p.thongTin.nguon) expect(n, p.thongTin.ma).toMatch(/^docs\/Design\/\S+:\d+/);
    }
    expect(dinhDangViPham(a1MotH1.thongTin, ['x'])).toContain('docs/Design/');
  });
  // Neo trôi (spec đổi, số dòng lệch) thì phép đo vẫn xanh mà dẫn người đọc tới dòng khác — hai ca dưới đọc dòng được neo
  // từ tệp spec thật và đòi nó khớp phần ghi trong ngoặc: mọi token `--…` trong ngoặc có mặt ở dòng; `hàng X` → dòng là
  // hàng mang `X` (hoặc số thứ tự `| N |`); `Cần chốt N` → dòng mở bằng `| N |`; còn lại dòng phải tồn tại và có chữ.
  const lechNeo = (cac: readonly (typeof TAT_CA_PHEP_DO)[number][]): string[] => {
    const goc = resolve(__dirname, '../../../..');
    const tepDoc = new Map<string, string[]>();
    const dongCua = (tep: string): string[] => {
      let d = tepDoc.get(tep);
      if (!d) tepDoc.set(tep, (d = readFileSync(resolve(goc, tep), 'utf8').split(/\r?\n/)));
      return d;
    };
    const lech: string[] = [];
    for (const p of cac)
      for (const n of p.thongTin.nguon) {
        const m = /^(docs\/Design\/\S+?\.md):(\d+)(?:\s+\((.*)\))?\s*$/.exec(n);
        if (!m) {
          lech.push(`${p.thongTin.ma}: neo không đúng khuôn tệp:dòng (ghi chú): ${n}`);
          continue;
        }
        const [, tep, so, ghiChu = ''] = m;
        const dong = dongCua(tep!)[Number(so) - 1];
        if (dong === undefined || dong.trim() === '') {
          lech.push(`${p.thongTin.ma}: ${tep}:${so} không có dòng hoặc dòng rỗng`);
          continue;
        }
        for (const t of ghiChu.match(/--[a-z0-9-]+/g) ?? [])
          if (!dong.includes(t)) lech.push(`${p.thongTin.ma}: ${tep}:${so} không chứa token ${t} — neo trôi?`);
        const hang = /hàng (\S+)/.exec(ghiChu)?.[1];
        if (hang) {
          const ok = /^\d+$/.test(hang) ? dong.startsWith(`| ${hang} |`) : dong.includes(`\`${hang}\``);
          if (!ok) lech.push(`${p.thongTin.ma}: ${tep}:${so} không phải hàng ${hang} — neo trôi?`);
        }
        const chot = /Cần chốt (\d+)/.exec(ghiChu)?.[1];
        if (chot && !dong.startsWith(`| ${chot} |`))
          lech.push(`${p.thongTin.ma}: ${tep}:${so} không phải hàng Cần chốt ${chot} — neo trôi?`);
      }
    return lech;
  };
  // Phép đo có neo đã biết trôi (phát hiện 2026-11-19 khi thêm ca này; chưa sửa — việc của người giữ phép đo đó). Ca thứ hai
  // mang `test.fail`: sửa hết neo thì nó xanh ngoài dự kiến và Playwright báo đỏ → gỡ phép đo khỏi tập này, ca đầu canh nó.
  const NEO_DA_BIET_TROI = new Set(['A2', 'A3', 'A4', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12']);
  test('mỗi neo nguồn trỏ đúng dòng spec: dòng tồn tại, không rỗng, khớp token và hàng ghi trong ngoặc', () => {
    expect(lechNeo(TAT_CA_PHEP_DO.filter((p) => !NEO_DA_BIET_TROI.has(p.thongTin.ma)))).toEqual([]);
  });
  test('neo đã biết trôi (A2–A4, A7–A12) vẫn bị bắt — ca này tự hết hạn khi neo được sửa hết', () => {
    test.fail(true, 'neo của A2, A3, A4, A7, A8, A9, A10, A11, A12 trỏ lệch dòng spec — đã báo, chưa sửa');
    expect(lechNeo(TAT_CA_PHEP_DO.filter((p) => NEO_DA_BIET_TROI.has(p.thongTin.ma)))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Bốn phép đo từ lượt soát trình duyệt 2026-10-06 (A9–A12). Mỗi phép đo: ít nhất một ca ĐỎ tiêm lại lỗi cũ ở phía
// trình duyệt (CSS hay script cắm vào trang đang chạy, không đụng code sản phẩm) và một ca XANH trên app thật.
test.describe('A9 — AuthCard theo bề rộng', () => {
  test('xanh trên app thật: khối form là thẻ nổi, rộng bằng min(--core-auth-card-width, cột form), căn giữa ngang và dọc, đệm cột đúng token', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect((await a9AuthCardResponsive.do(page)).viPham).toEqual([]);
  });
  test('trả khung nhìn về cỡ cũ sau khi đo — kể cả khi phép đo đỏ', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{border:2px solid red !important}');
    const truoc = page.viewportSize();
    expect((await a9AuthCardResponsive.do(page)).viPham.length).toBeGreaterThan(0);
    expect(page.viewportSize()).toEqual(truoc);
  });
  test('đỏ: thẻ có viền — spec: thẻ không viền', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{border:2px solid red !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /còn viền trên dày 2px, spec đòi không viền/);
  });
  test('đỏ: thẻ mất bo góc — spec đòi --core-radius-container', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{border-radius:0 !important}');
    chua(
      (await a9AuthCardResponsive.do(page)).viPham,
      /<div\.auth-card> bo góc 0px \(góc thứ 1\), spec đòi \d+px \(--core-radius-container\)/,
    );
  });
  test('đỏ: thẻ mất bóng — spec đòi --core-elevation-card', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{box-shadow:none !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /bóng "none", spec đòi ".+" \(--core-elevation-card\)/);
  });
  test('đỏ: thẻ mang bóng sai', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{box-shadow:0 4px 12px rgba(0,0,0,.3) !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /<div\.auth-card> bóng "rgba\(0, 0, 0, 0\.3\) 0px 4px 12px 0px"/);
  });
  test('đỏ: thẻ sai nền', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-card{background-color:rgb(1, 2, 3) !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /<div\.auth-card> nền rgb\(1, 2, 3\), spec đòi/);
  });
  test('đỏ: host core-auth-card mang bóng — host không mang hình thức', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, 'core-auth-card{box-shadow:0 4px 12px rgba(0,0,0,.3) !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /<core-auth-card> bóng "rgba\(0, 0, 0, 0\.3\) 0px 4px 12px 0px", spec đòi "none"/);
  });
  test('đỏ: khối form hẹp hơn bề rộng spec đòi dưới $bp-xs', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, 'core-auth-card{max-inline-size:300px !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /390px: khối form rộng 300\.0px, spec đòi/);
  });
  test('đỏ: đệm cột form sai bậc dưới $bp-xs (24px thay vì token)', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-page{padding:24px !important}');
    chua(
      (await a9AuthCardResponsive.do(page)).viPham,
      /390px: đệm trên của cột form 24px, spec đòi \d+px \(--core-auth-page-panel-padding-block\)/,
    );
  });
  test('đỏ: căn trên thay vì căn giữa dọc', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-page__main{justify-content:flex-start !important}');
    chua(
      (await a9AuthCardResponsive.do(page)).viPham,
      /không căn giữa dọc; spec đòi căn giữa dọc/,
    );
  });
  test('đỏ: đệm cột form sai bậc ở giữa $bp-xs và $bp-md', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '@media (min-width: 480px){.auth-page{padding:24px !important}}');
    chua(
      (await a9AuthCardResponsive.do(page)).viPham,
      /700px: đệm trên của cột form 24px, spec đòi \d+px \(--core-auth-page-panel-padding-block\)/,
    );
  });
  test('đỏ: khối form lệch trái ở giữa $bp-xs và $bp-md — không căn giữa ngang', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, '.auth-page__main{align-items:flex-start !important}');
    chua((await a9AuthCardResponsive.do(page)).viPham, /700px: khối form không căn giữa ngang/);
  });
  test('đỏ: không có khung xác thực (trang trống) — phép đo nói rõ, không xanh rỗng', async ({
    page,
  }) => {
    // A9 đọc token ngữ nghĩa trước khi tìm khung; `docDo` từ chối token không có giá trị khai (ADR-0138), nên trang trống
    // khai đúng các token phép đo đọc — không thì đỏ vì token chứ không vì "không có khung".
    await moHtml(
      page,
      TRANG(
        '<div>không có main</div>',
        '<style>:root{--core-size-dialog-sm:400px;--core-space-section-md:12px;--core-space-inset-lg:12px;--core-space-gap-lg:12px;--core-radius-container:14px;--core-elevation-card:0 1px 2px rgba(0,0,0,.1);--core-color-bg-surface:#fff}</style>',
      ),
    );
    chua((await a9AuthCardResponsive.do(page)).viPham, /không tìm thấy <main> có khung xác thực/);
  });
});

test.describe('A10 — ô mật khẩu chừa chỗ cho nút hiện/ẩn', () => {
  test('xanh trên app thật: ô mật khẩu ở màn đăng nhập', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    expect((await a10OMatKhauDemPhai.do(page)).viPham).toEqual([]);
  });
  test('đỏ: nút hiện/ẩn rời dòng bố cục, nằm chồng lên ô — chữ chạy dưới nút (lỗi thật 06/10)', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(
      page,
      '.core-password-reveal__button{position:absolute !important;inset-inline-end:var(--core-space-inset-xs) !important}',
    );
    chua(
      (await a10OMatKhauDemPhai.do(page)).viPham,
      /vùng chữ kéo tới .* nút <button> bắt đầu ở .* chữ dài chạy xuống dưới nút/,
    );
  });
  test('đỏ: nút chồng lên ô mà đệm phải chỉ đủ một nửa nút', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    await cam(
      page,
      '.core-password-reveal__button{position:absolute !important;inset-inline-end:var(--core-space-inset-xs) !important}.core-input{padding-inline-end:10px !important}',
    );
    chua((await a10OMatKhauDemPhai.do(page)).viPham, /chạy xuống dưới nút/);
  });
  test('đỏ trên ô mật khẩu của màn hồ sơ: nút hiện/ẩn chồng lên ô', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoDayDu());
    await page.goto('/ho-so');
    await expect(page.locator('h1')).toBeVisible();
    await cam(
      page,
      'form.form-mat-khau .core-password-reveal__button{position:absolute !important;inset-inline-end:var(--core-space-inset-xs) !important}',
    );
    chua(
      (await a10OMatKhauDemPhai.do(page, 'form.form-mat-khau')).viPham,
      /ô <input#ho-so-mat-khau-hien-tai>/,
    );
  });
  test('xanh trên app thật: ô mật khẩu ở màn hồ sơ chừa chỗ cho nút', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoDayDu());
    await page.goto('/ho-so');
    await expect(page.locator('h1')).toBeVisible();
    expect((await a10OMatKhauDemPhai.do(page, 'form.form-mat-khau')).viPham).toEqual([]);
  });
  test('đỏ: không có ô nào mang nút hiện/ẩn — phép đo nói rõ, không xanh rỗng', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG('<main><form><input id="o"><button type="submit">gui</button></form></main>'),
    );
    chua((await a10OMatKhauDemPhai.do(page)).viPham, /không có ô nhập nào .* mang nút hiện\/ẩn/);
  });
  test('nút nằm ngoài hộp ô thì không tính là nút của ô — chữ không thể chạy dưới nó', async ({
    page,
  }) => {
    await moHtml(
      page,
      TRANG(
        '<main><div style="display:flex"><input id="o" style="width:200px;padding-right:0"><button type="button">x</button></div></main>',
      ),
    );
    chua((await a10OMatKhauDemPhai.do(page)).viPham, /không có ô nhập nào/);
  });
});

test.describe('A11 — hộp lỗi nhận focus, đóng hộp trả focus về ô đang gõ', () => {
  const batLoi500 = async (page: Page, apiGia: ApiGia) => {
    await moDangNhapDaNhoDonVi(page, apiGia);
    apiGia.khaiBao({
      phuongThuc: 'POST',
      duongDan: '/core/auth/login',
      phanHoi: loiHeThongKhongLuong(),
      loiCoChuY: true,
    });
    await page.locator('#dang-nhap-ten-dang-nhap').fill('nguoi-dung');
    await page.locator('#dang-nhap-mat-khau').fill('mat-khau-dang-go');
  };
  const gay = (page: Page) => () => page.locator('#dang-nhap-mat-khau').press('Enter');
  /**
   * Cắm vào trang một lỗi: ngay sau khi focus vào hộp thông báo (`vao`) hay vài khung hình sau khi hộp bị gỡ (`ra`) —
   * bỏ focus về `<body>`, hay xoá chữ ô mật khẩu.
   */
  const camKhiHop = (page: Page, luc: 'vao' | 'ra', loi: 'bo-focus' | 'xoa-chu') =>
    page.addInitScript(
      ([lucCam, loiCam]) => {
        const lam = (): void => {
          if (loiCam === 'bo-focus') (document.activeElement as HTMLElement | null)?.blur();
          else {
            const o = document.getElementById('dang-nhap-mat-khau') as HTMLInputElement | null;
            if (o) o.value = '';
          }
        };
        if (lucCam === 'vao') {
          // Đợi focus đã thật sự vào hộp rồi mới đánh rơi — không phụ thuộc thời điểm hộp tự đặt focus.
          let daLam = false;
          document.addEventListener(
            'focusin',
            (e) => {
              if (daLam || !(e.target as Element | null)?.closest?.('[role="alertdialog"]')) return;
              daLam = true;
              requestAnimationFrame(lam);
            },
            true,
          );
          return;
        }
        new MutationObserver((ms) => {
          for (const m of ms) {
            m.removedNodes.forEach((n) => {
              if (!(n instanceof Element)) return;
              if (!n.matches('[role="alertdialog"]') && !n.querySelector('[role="alertdialog"]')) return;
              requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(lam)));
            });
          }
        }).observe(document, { childList: true, subtree: true });
      },
      [luc, loi] as const,
    );

  test('xanh trên app thật: lỗi 500 CORE.SYSTEM.UNEXPECTED → hộp giữ focus; Escape → focus về ô mật khẩu, chữ còn nguyên', async ({
    page,
    apiGia,
  }) => {
    await batLoi500(page, apiGia);
    expect((await a11HopLoiTraFocus.do(page, gay(page))).viPham).toEqual([]);
  });
  test('đỏ: tiêm lại lỗi cũ — hộp đóng xong focus rơi về <body>', async ({ page, apiGia }) => {
    await camKhiHop(page, 'ra', 'bo-focus');
    await batLoi500(page, apiGia);
    chua(
      (await a11HopLoiTraFocus.do(page, gay(page))).viPham,
      /đóng hộp xong focus ở <body>, spec đòi về <input#dang-nhap-mat-khau>/,
    );
  });
  test('đỏ: tiêm lỗi — hộp đang mở mà đánh rơi focus về <body>', async ({ page, apiGia }) => {
    await camKhiHop(page, 'vao', 'bo-focus');
    await batLoi500(page, apiGia);
    chua(
      (await a11HopLoiTraFocus.do(page, gay(page))).viPham,
      /hộp đang mở mà focus ở <body> — hộp chặn phải giữ focus/,
    );
  });
  test('đỏ: tiêm lỗi — đóng hộp làm mất nội dung gõ dở', async ({ page, apiGia }) => {
    await camKhiHop(page, 'ra', 'xoa-chu');
    await batLoi500(page, apiGia);
    chua(
      (await a11HopLoiTraFocus.do(page, gay(page))).viPham,
      /<input#dang-nhap-mat-khau> mất nội dung gõ dở/,
    );
  });
  test('đỏ: không có hộp nào hiện — phép đo nói rõ, không xanh rỗng', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    chua(
      (await a11HopLoiTraFocus.do(page, async () => undefined)).viPham,
      /không thấy hộp thông báo nào/,
    );
  });
});

test.describe('A12 — gửi form còn lỗi: focus về ô lỗi đầu tiên', () => {
  const guiRong = async (page: Page) => {
    await nutGui(page).click();
    await expect(page.locator('main form input[aria-invalid="true"]').first()).toBeVisible();
  };
  test('xanh trên app thật: gửi rỗng ở màn đăng nhập (đã nhớ đơn vị), focus ở ô lỗi đầu', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapDaNhoDonVi(page, apiGia);
    await guiRong(page);
    expect((await a12FocusOLoiDau.do(page)).viPham).toEqual([]);
  });
  test('đỏ: tiêm lại lỗi cũ — ứng dụng không chuyển focus, focus ở lại nút gửi', async ({
    page,
    apiGia,
  }) => {
    await page.addInitScript(() => {
      HTMLElement.prototype.focus = () => undefined;
    });
    await moDangNhapDaNhoDonVi(page, apiGia);
    await guiRong(page);
    chua(
      (await a12FocusOLoiDau.do(page)).viPham,
      /focus đang ở <button.*spec đòi ô lỗi đầu tiên <input#dang-nhap-ten-dang-nhap>/,
    );
  });
  test('đỏ: focus nhảy tới ô cuối của form thay vì ô lỗi đầu', async ({ page, apiGia }) => {
    await page.addInitScript(() => {
      const goc = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (
        this: HTMLElement,
        ...doi: Parameters<HTMLElement['focus']>
      ) {
        const cung = this.closest('form')?.querySelectorAll('input:not([type=hidden])');
        return goc.apply(cung && cung.length ? (cung[cung.length - 1] as HTMLElement) : this, doi);
      };
    });
    await moDangNhapDaNhoDonVi(page, apiGia);
    await guiRong(page);
    chua(
      (await a12FocusOLoiDau.do(page)).viPham,
      /focus đang ở <input#dang-nhap-mat-khau>, spec đòi ô lỗi đầu tiên <input#dang-nhap-ten-dang-nhap>/,
    );
  });
  test('đỏ: chưa có ô lỗi nào — phép đo nói rõ, không xanh rỗng', async ({ page, apiGia }) => {
    await moDangNhapDaNhoDonVi(page, apiGia);
    chua((await a12FocusOLoiDau.do(page)).viPham, /không có ô lỗi nào/);
  });
});

// Bộ dựng trạng thái của màn trong khung (`man/ca-trong-khung.ts`): trạng thái phải đúng là trạng thái nó mang tên.
test.describe('moManVaoH1 — trạng thái dựng đúng chỗ', () => {
  test('xanh: màn gọi đúng ca lỗi đã khai, URL giữ nguyên', async ({ page, apiGia }) => {
    await moManVaoH1('/quan-tri/nguoi-dung', [
      ...kichBanQuanTriDonVi(),
      cheDoXemChuaLuu('core.users'),
      danhSachNguoiDungLoiTai(),
    ])(page, apiGia);
  });
  test('đỏ: ca lỗi có chủ ý đã khai mà màn không gọi tới — "trạng thái lỗi" chỉ là màn mặc định', async ({
    page,
    apiGia,
  }) => {
    await expect(
      moManVaoH1('/trang-chu', [...kichBanQuanTriDonVi(), danhSachNguoiDungLoiTai()])(page, apiGia),
    ).rejects.toThrow(/GET \/core\/users chưa được màn gọi/);
  });
  test('đỏ: URL bị chuyển hướng khỏi đường dẫn đã mở', async ({ page, apiGia }) => {
    await expect(moManVaoH1('/', kichBanQuanTriDonVi())(page, apiGia)).rejects.toThrow(
      /chuyển hướng khỏi đường dẫn/,
    );
  });
});

// A5, A7 trên `Input` (màn hồ sơ) — cùng phép đo, chọn ô bằng `vung`/`boChonO`; mỗi ca phải ĐỎ khi tiêm lại lỗi cũ.
// Nền như khối A5, A7 ở trên: app thật (T12:cap-xanh-do).
test.describe('A5, A7 trên ô nhập của màn hồ sơ', () => {
  const moHoSo = async (page: Page, apiGia: ApiGia) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoDayDu());
    await page.goto('/ho-so');
    await expect(page.locator('h1')).toBeVisible();
  };
  // Nút Lưu nằm ở `[coreCardFooter]` ngoài `<form>`, nối với form bằng thuộc tính `form`.
  const nutLuu = (page: Page) => page.locator('button[type=submit][form="ho-so-form-thong-tin"]');
  const oHoTen = 'form.form-thong-tin input[autocomplete="name"]';

  test('xanh: ô văn bản (họ tên) đúng khung ô ở mọi trạng thái', async ({
    page,
    apiGia,
  }) => {
    await moHoSo(page, apiGia);
    expect((await a5ONhap.do(page, nutLuu(page), 'form.form-thong-tin', oHoTen)).viPham).toEqual(
      [],
    );
  });
  test('đỏ trên ô của màn hồ sơ: ô lỗi mất màu lỗi ở viền khi focus', async ({ page, apiGia }) => {
    await moHoSo(page, apiGia);
    await cam(
      page,
      ".core-form-field__control[data-status='error']:focus-within{--_border:var(--core-color-border-input-focus) !important}",
    );
    chua(
      (await a5ONhap.do(page, nutLuu(page), 'form.form-thong-tin', oHoTen)).viPham,
      /ô #ho-so-ho-ten · lỗi · focus: viền trên màu/,
    );
  });
  test('đỏ trên ô của màn hồ sơ: focus vẽ bằng outline xanh thay vì bóng', async ({
    page,
    apiGia,
  }) => {
    await moHoSo(page, apiGia);
    await cam(
      page,
      '.core-form-field__control:focus-within{outline:2px solid rgb(0, 102, 255) !important}',
    );
    chua(
      (await a5ONhap.do(page, nutLuu(page), 'form.form-thong-tin', oHoTen)).viPham,
      /ô #ho-so-ho-ten · hợp lệ · focus: có outline/,
    );
  });
  test('đỏ: boChonO không khớp ô nào — phép đo nói rõ, không xanh rỗng', async ({
    page,
    apiGia,
  }) => {
    await moHoSo(page, apiGia);
    chua(
      (
        await a5ONhap.do(
          page,
          nutLuu(page),
          'form.form-thong-tin',
          'form.form-thong-tin input.khong-co',
        )
      ).viPham,
      /không có ô nhập nào/,
    );
  });
  test('xanh: ô mật khẩu của màn hồ sơ giữ nền và chữ khi tự điền', async ({ page, apiGia }) => {
    await moHoSo(page, apiGia);
    expect((await a7TuDien.do(page, 'form.form-mat-khau')).viPham).toEqual([]);
  });
  test('đỏ trên ô của màn hồ sơ: nền tự điền xanh nhạt của Chrome lộ ra', async ({
    page,
    apiGia,
  }) => {
    await moHoSo(page, apiGia);
    await cam(page, '.core-input:autofill{background-clip:border-box !important}');
    chua(
      (await a7TuDien.do(page, 'form.form-mat-khau')).viPham,
      /tự điền: nền thật rgb\(232, 240, 254\)/,
    );
  });
});

// ---------------------------------------------------------------------------------------------------------------
// docToken, docDo — phép từ chối token không có giá trị khai (ADR-0138 quyết định 9). Token tầng component
// (`--core-<tên component>-…`) không khai ở đâu trong Core: `var()` không giải được, và trình duyệt lặng lẽ trả giá trị
// như khi thuộc tính không đặt. Hàm dò phải ĐỎ ngay, không trả giá trị ấy. Dựng lỗi bằng chính token tầng component
// trên app thật (không cần cắm CSS: lỗi là hiện trạng của mọi phép dò viết theo cách cũ).
test.describe('docToken, docDo — từ chối token không có giá trị khai', () => {
  test('đỏ: docDo đọc token tầng component (--core-table-row-height) — ném lỗi nêu tên token, không trả số', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await expect(docDo(page, 'var(--core-table-row-height)')).rejects.toThrow(
      /không có giá trị khai.*--core-table-row-height/s,
    );
  });
  test('đỏ: docToken màu đọc token tầng component (--core-form-field-control-border) — ném lỗi, không trả màu kế thừa', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await expect(docToken(page, 'color', 'var(--core-form-field-control-border)')).rejects.toThrow(
      /--core-form-field-control-border/,
    );
  });
  test('đỏ: biểu thức trộn token ngữ nghĩa với token tầng component — lỗi chỉ nêu token chưa khai', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    const loi = await docDo(
      page,
      'calc(var(--core-space-gap-lg) + var(--core-auth-card-gap))',
    ).then(
      () => null,
      (e: unknown) => String(e),
    );
    expect(loi, 'phải ném lỗi').not.toBeNull();
    // Danh sách token bị từ chối nằm giữa "phần tử dò: " và " (trong" — chỉ một tên, không có token ngữ nghĩa.
    expect(/phần tử dò: (.*?) \(trong/s.exec(loi ?? '')?.[1]).toBe('--core-auth-card-gap');
  });
  test('đỏ: tên token ngữ nghĩa gõ sai — ném lỗi thay vì trả giá trị mặc định của thuộc tính', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await expect(docDo(page, 'var(--core-space-gap-lgg)')).rejects.toThrow(/--core-space-gap-lgg/);
  });
  test('đỏ: token tầng component nằm trong fallback của var() ngữ nghĩa cũng bị từ chối', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await expect(
      docDo(page, 'var(--core-space-gap-lg, var(--core-auth-card-gap))'),
    ).rejects.toThrow(/--core-auth-card-gap/);
  });
  test('xanh: token ngữ nghĩa có giá trị khai — độ dài ra px, màu ra rgb', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect(await docDo(page, 'var(--core-space-gap-lg)')).toBeGreaterThan(0);
    expect(await docToken(page, 'color', 'var(--core-color-text-strong)')).toMatch(/^rgb/);
  });
  test('xanh: token tầng component mà dự án gán ở :root thì có giá trị khai — qua, đọc đúng giá trị gán', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await cam(page, ':root{--core-table-row-height:50px}');
    expect(await docDo(page, 'var(--core-table-row-height)')).toBe(50);
  });
  test('xanh: biểu thức không dùng var(--core-…) thì không bị từ chối', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect(await docDo(page, '12px')).toBe(12);
  });
  test('đỏ: token bóng ngữ nghĩa gõ sai (--core-elevation-cardd) bị từ chối, không trả "none"', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    await expect(docToken(page, 'box-shadow', 'var(--core-elevation-cardd)')).rejects.toThrow(
      /--core-elevation-cardd/,
    );
  });
  test('xanh: token bóng ngữ nghĩa và độ mờ vô hiệu — resolve ra giá trị đã tính', async ({
    page,
    apiGia,
  }) => {
    await moDangNhap(page, apiGia);
    expect(await docToken(page, 'box-shadow', 'var(--core-elevation-card)')).not.toBe('none');
    expect(parseFloat(await docToken(page, 'opacity', 'var(--core-opacity-disabled)'))).toBeLessThan(1);
  });
  test('phần tử dò được gỡ khỏi trang kể cả khi hàm từ chối', async ({ page, apiGia }) => {
    await moDangNhap(page, apiGia);
    const dem = () => page.evaluate(() => document.body.children.length);
    const truoc = await dem();
    await docDo(page, 'var(--core-table-row-height)').catch(() => undefined);
    expect(await dem()).toBe(truoc);
  });
});
