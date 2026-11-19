import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import type { ApiGia } from '../ha-tang/api-gia';
import { thatBai } from '../ha-tang/envelope';
import { loiHeThongKhongLuong } from '../du-lieu-gia/chung';
import {
  danhSachDonViDangNhap,
  danhSachDonViDangNhapLoi,
  danhSachDonViDangNhapMotMuc,
  danhSachDonViDangNhapRong,
} from '../du-lieu-gia/don-vi-dang-nhap';
import { kichBanChuaDangNhap, kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { dangNhapThanhCong } from '../du-lieu-gia/phien';
import {
  a1MotH1,
  a2ChuHienThi,
  a3KhongCuon,
  a4HoFont,
  a5ONhap,
  a6KheGiuaVung,
  a6KheTrongForm,
  a7TuDien,
  a8CoYKhongCo,
  a9AuthCardResponsive,
  a10OMatKhauDemPhai,
  a11HopLoiTraFocus,
  a12FocusOLoiDau,
  KHONG_CO_DANG_NHAP,
} from '../ha-tang/lop-a';
import type { PhanTuCoYKhongCo } from '../ha-tang/lop-a/a8-co-y-khong-co';
import { axeTrangThai, lopA, nutGui } from './ca-xac-thuc';
import type { MoTrangThai, PhepDoCuaMan } from './ca-xac-thuc';
import { hopLoi, nutDongHop } from './ca-hop-thong-bao';
import { t } from './dich';

const MAN = '01-dang-nhap';
const O_TEN = '#dang-nhap-ten-dang-nhap';
const O_MAT_KHAU = '#dang-nhap-mat-khau';
/** Khoá `localStorage` nhớ đơn vị đã đăng nhập thành công (ADR-0162 quyết định 5; Screens/01 mục *Nhớ lựa chọn*). */
const KHOA_NHO_DON_VI = 'core.last-tenant-code';

/** Ô chọn Đơn vị — `Combobox` một giá trị; đứng đầu form, không có khi danh sách chỉ một mục. */
const oDonVi = (page: Page): Locator => page.locator('main form').getByRole('combobox');
const khuLoi = (page: Page): Locator => page.locator('main [role="alert"]');

/** Chọn một đơn vị trong ô: mở danh sách rồi bấm mục có tên đó (danh sách nổi ngoài form, nên tìm trên cả trang). */
async function chonDonVi(page: Page, ten: string): Promise<void> {
  await oDonVi(page).click();
  await page.getByRole('option', { name: new RegExp(ten) }).click();
  await expect(oDonVi(page)).toHaveValue(ten);
}

/** Nhớ sẵn một mã đơn vị như thể đã đăng nhập thành công ở lần trước — đặt TRƯỚC khi trang tải. */
async function nhoDonVi(page: Page, ma: string): Promise<void> {
  await page.addInitScript(
    ([khoa, gia]) => {
      try {
        localStorage.setItem(khoa!, gia!);
      } catch {
        // Trang about:blank không có localStorage — không phải lỗi.
      }
    },
    [KHOA_NHO_DON_VI, ma],
  );
}

const docDonViDaNho = (page: Page): Promise<string | null> =>
  page.evaluate((khoa) => localStorage.getItem(khoa), KHOA_NHO_DON_VI);

// Ca khói T1 (ADR-0117): trang đăng nhập tải được, đúng một <h1>. H1 (không lỗi console / ngoại lệ trang)
// và H2 (không request ngoài ca giả) do fixture `apiGia` canh ở cuối test.
test('trang đăng nhập tải được, có đúng một h1', async ({ page, apiGia }) => {
  apiGia.khaiBao(...kichBanChuaDangNhap());

  await page.goto('/dang-nhap');

  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toBeVisible();
});

// --- Dựng trạng thái ---------------------------------------------------------------------------------------

/** Danh sách đã về (từ hai mục, mọi bản cài bình thường): ô Đơn vị hiện và dùng được. */
async function choDanhSachSanSang(page: Page): Promise<void> {
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('main form')).not.toHaveAttribute('aria-busy', 'true');
  await expect(oDonVi(page)).toBeEnabled();
}

async function moThuong(page: Page, apiGia: ApiGia, nho?: string): Promise<void> {
  apiGia.khaiBao(...kichBanChuaDangNhap());
  if (nho !== undefined) await nhoDonVi(page, nho);
  await page.goto('/dang-nhap');
  await choDanhSachSanSang(page);
}

const moMacDinh: MoTrangThai = (page, apiGia) => moThuong(page, apiGia);

/** Danh sách về đúng một mục (đơn vị hệ thống): ô Đơn vị không có trong DOM, form hai ô. */
const moMotMuc: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanChuaDangNhap(), danhSachDonViDangNhapMotMuc());
  await page.goto('/dang-nhap');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('main form')).not.toHaveAttribute('aria-busy', 'true');
  await expect(page.locator(O_TEN)).toBeEnabled();
};

/** Tải danh sách hỏng: khu lỗi, ô khoá, nút "Thử lại" ở chỗ nút Đăng nhập. Hộp lỗi của lớp xuyên suốt đóng lại để đo. */
const moTaiHong: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanChuaDangNhap(), danhSachDonViDangNhapLoi());
  await page.goto('/dang-nhap');
  await expect(page.locator('h1')).toBeVisible();
  await expect(khuLoi(page)).toContainText(t('xacThuc.dangNhap.loiTaiDonVi'));
  await dongHopLoiNeuCo(page);
};

/** Danh sách về không mục nào: khu lỗi báo chưa có đơn vị, ba ô và nút Đăng nhập khoá, không nút Thử lại. */
const moRong: MoTrangThai = async (page, apiGia) => {
  apiGia.khaiBao(...kichBanChuaDangNhap(), danhSachDonViDangNhapRong());
  await page.goto('/dang-nhap');
  await expect(page.locator('h1')).toBeVisible();
  await expect(khuLoi(page)).toContainText(t('xacThuc.dangNhap.khongCoDonVi'));
};

/**
 * Đang tải danh sách (Screens/01 mục *Trạng thái*, hàng «đang tải danh sách»): `GET /core/auth/tenants` treo — `aria-busy`
 * trên `<form>` ngay từ đầu, ô Đơn vị giữ chỗ và khoá; `BusyIndicator` overlay chỉ hiện khi chờ quá khoảng trễ LW14
 * (1000 ms), nên đợi chính lớp phủ `[data-shown]` hiện (không ngủ chờ) rồi mới đo. Trả hàm giải phóng request treo.
 */
const moDangTaiDanhSach: MoTrangThai = async (page, apiGia) => {
  let giaiPhong!: () => void;
  const cho = new Promise<void>((xong) => (giaiPhong = xong));
  apiGia.khaiBao(...kichBanChuaDangNhap(), { ...danhSachDonViDangNhap(), cho });
  await page.goto('/dang-nhap');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('main form')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('main form core-busy-indicator[data-shown]')).toBeVisible({
    timeout: 5_000,
  });
  return giaiPhong;
};

/** Hộp thông báo lỗi của lớp xuyên suốt (5xx) hiện cùng khu lỗi; đóng để các phép đo thấy form, không thấy nền chặn. */
async function dongHopLoiNeuCo(page: Page): Promise<void> {
  const hop = hopLoi(page);
  await expect(hop).toBeVisible();
  await nutDongHop(hop).click();
  await expect(hop).toHaveCount(0);
}

/** Kiểm tra dữ liệu: bấm gửi khi mọi ô còn trống (chưa chọn đơn vị) — FE chặn, không gọi API; lỗi hiện dưới từng ô. */
const moKiemTraDuLieu: MoTrangThai = async (page, apiGia) => {
  await moThuong(page, apiGia);
  await nutGui(page).click();
  await expect(page.locator('main form input[aria-invalid="true"]').first()).toBeVisible();
};

const loiSaiThongTin = () =>
  ({
    phuongThuc: 'POST',
    duongDan: '/core/auth/login',
    phanHoi: thatBai('CORE.AUTH.INVALID_CREDENTIALS', { type: 'BusinessRule', status: 422 }),
    loiCoChuY: true,
  }) as const;

/** Chọn đơn vị rồi gõ tên đăng nhập, mật khẩu — chưa bấm gửi. */
async function dienForm(page: Page, ten = 'Sở Giáo dục và Đào tạo'): Promise<void> {
  await chonDonVi(page, ten);
  await page.locator(O_TEN).fill('nguoi-dung');
  await page.locator(O_MAT_KHAU).fill('mat-khau-sai');
}

/** Lỗi: máy chủ trả `INVALID_CREDENTIALS` — hiện ở khu lỗi của khung, không tô đỏ ô nào. */
const moLoi: MoTrangThai = async (page, apiGia) => {
  await moThuong(page, apiGia);
  apiGia.khaiBao(loiSaiThongTin());
  await dienForm(page);
  await nutGui(page).click();
  await expect(khuLoi(page)).toBeVisible();
};

/** Đang gửi: request đăng nhập treo — khung `aria-busy`, mọi ô `disabled`, giữ giá trị đã nhập. */
const moDangTai: MoTrangThai = async (page, apiGia) => {
  await moThuong(page, apiGia);
  let giaiPhong!: () => void;
  const cho = new Promise<void>((xong) => (giaiPhong = xong));
  apiGia.khaiBao({ ...loiSaiThongTin(), cho });
  await dienForm(page);
  await nutGui(page).click();
  await expect(page.locator('main form[aria-busy="true"]')).toBeVisible();
  return giaiPhong;
};

// --- Danh sách phép đo --------------------------------------------------------------------------------------

const a8 = (danhSach: readonly PhanTuCoYKhongCo[]): PhepDoCuaMan => ({
  ten: 'A8 cố ý không có',
  chay: (page) => a8CoYKhongCo.kiem(page, danhSach),
});

const phepDoChung = (): PhepDoCuaMan[] => [
  { ten: 'A1 một h1 trong main', chay: (page) => a1MotH1.kiem(page, { trongMain: true }) },
  { ten: 'A2 không null/NaN/khoá dịch', chay: (page) => a2ChuHienThi.kiem(page) },
  { ten: 'A3 không cuộn khi đủ chỗ', chay: (page) => a3KhongCuon.kiem(page) },
  { ten: 'A4 họ font --core-font-family-sans', chay: (page) => a4HoFont.kiem(page) },
  { ten: 'A6a khe trong form', chay: (page) => a6KheTrongForm.kiem(page) },
  { ten: 'A6b khe giữa các vùng', chay: (page) => a6KheGiuaVung.kiem(page) },
  a8(KHONG_CO_DANG_NHAP),
];
// Không có phép đo A6c (khe tiêu đề → mô tả): màn Đăng nhập không có mô tả dưới tiêu đề (Screens/01 bảng *Quyết định của
// màn so với mẫu NXT*, hàng 7) — phép đo A6c có ở màn đổi mật khẩu bắt buộc.

// --- Mặc định: mọi khung nhìn × theme theo QC3 --------------------------------------------------------------
lopA(MAN, 'mặc định (danh sách từ hai mục)', '@mac-dinh-a', moMacDinh, [
  ...phepDoChung(),
  { ten: 'A10 ô mật khẩu chừa chỗ nút hiện/ẩn', chay: (page) => a10OMatKhauDemPhai.kiem(page) },
]);
axeTrangThai(MAN, 'mặc định (danh sách từ hai mục)', '@mac-dinh-axe', moMacDinh);

// --- Trạng thái khác ----------------------------------------------------------------------------------------
lopA(MAN, 'danh sách một mục (ô Đơn vị ẩn)', '@khac-a', moMotMuc, phepDoChung());
axeTrangThai(MAN, 'danh sách một mục (ô Đơn vị ẩn)', '@khac-axe', moMotMuc);

lopA(MAN, 'tải danh sách hỏng (nút Thử lại)', '@khac-a', moTaiHong, phepDoChung());
axeTrangThai(MAN, 'tải danh sách hỏng (nút Thử lại)', '@khac-axe', moTaiHong);

lopA(MAN, 'danh sách rỗng', '@khac-a', moRong, phepDoChung());
axeTrangThai(MAN, 'danh sách rỗng', '@khac-axe', moRong);

lopA(MAN, 'đang tải danh sách (BusyIndicator phủ form)', '@khac-a', moDangTaiDanhSach, phepDoChung());
axeTrangThai(MAN, 'đang tải danh sách (BusyIndicator phủ form)', '@khac-axe', moDangTaiDanhSach);

lopA(MAN, 'kiểm tra dữ liệu', '@khac-a', moKiemTraDuLieu, [
  ...phepDoChung(),
  { ten: 'A12 focus về ô lỗi đầu tiên', chay: (page) => a12FocusOLoiDau.kiem(page) },
]);
axeTrangThai(MAN, 'kiểm tra dữ liệu', '@khac-axe', moKiemTraDuLieu);

lopA(MAN, 'lỗi đăng nhập', '@khac-a', moLoi, phepDoChung());
axeTrangThai(MAN, 'lỗi đăng nhập', '@khac-axe', moLoi);

lopA(MAN, 'đang tải (đang gửi)', '@khac-a', moDangTai, phepDoChung());
axeTrangThai(MAN, 'đang tải (đang gửi)', '@khac-axe', moDangTai);

// --- Khung xác thực theo bề rộng (A9) — tự đặt khung nhìn, một lần ở rong-sang -----------------------------------
lopA(MAN, 'khung theo bề rộng', '@mot-khung', moMacDinh, [
  { ten: 'A9 AuthCard responsive', chay: (page) => a9AuthCardResponsive.kiem(page) },
]);

// --- Lỗi hệ thống 500: hộp lỗi giữ focus, đóng hộp trả focus về ô đang gõ (A11) ----------------------------------
/** Gõ dở rồi Enter: máy chủ trả 500 `CORE.SYSTEM.UNEXPECTED` — lớp lỗi xuyên suốt luôn hiện hộp lỗi kèm traceId. */
const moLoiHeThong: MoTrangThai = async (page, apiGia) => {
  await moThuong(page, apiGia, 'SO-GD');
  apiGia.khaiBao({
    phuongThuc: 'POST',
    duongDan: '/core/auth/login',
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  });
  await page.locator(O_TEN).fill('nguoi-dung');
  await page.locator(O_MAT_KHAU).fill('mat-khau-dang-go');
};
lopA(MAN, 'lỗi hệ thống 500 (hộp lỗi)', '@khac-a', moLoiHeThong, [
  {
    ten: 'A11 hộp lỗi giữ focus, đóng hộp trả focus về ô đang gõ',
    chay: (page) => a11HopLoiTraFocus.kiem(page, () => page.locator(O_MAT_KHAU).press('Enter')),
  },
]);

// --- Tương tác của ô nhập chữ — một lần, trên màn đầu tiên dùng ba biến thể (ba ô: Đơn vị, tên, mật khẩu) ----------
lopA(MAN, 'tương tác ô nhập', '@tuong-tac', moMacDinh, [
  { ten: 'A5 một đường biên hai trục', chay: (page) => a5ONhap.kiem(page, nutGui(page)) },
  { ten: 'A7 ô tự điền giữ nền', chay: (page) => a7TuDien.kiem(page) },
]);

// --- Ô Đơn vị theo danh sách (Screens/01 bảng *Ô Đơn vị theo danh sách*) ----------------------------------------
test.describe('đăng nhập — ô Đơn vị', () => {
  test('từ hai mục: ô hiện, trống, dùng được; ba ô và nút Đăng nhập', async ({ page, apiGia }) => {
    await moThuong(page, apiGia);

    await expect(oDonVi(page)).toHaveValue('');
    await expect(page.locator('main form input:not([type=hidden])')).toHaveCount(3);
    await expect(nutGui(page)).toHaveText(t('xacThuc.dangNhap.nutGui'));
    await expect(nutGui(page)).toBeEnabled();
  });

  test('danh sách: đơn vị nghiệp vụ trước (theo thứ tự máy chủ), đơn vị hệ thống cuối trong nhóm có tiêu đề', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);

    await oDonVi(page).click();

    const muc = page.getByRole('option');
    await expect(muc).toHaveCount(3);
    await expect(muc).toContainText(['Sở Giáo dục và Đào tạo', 'Sở Y tế', 'Đơn vị hệ thống']);
    const nhom = page.getByRole('group', { name: t('xacThuc.dangNhap.nhomDonViHeThong') });
    await expect(nhom.getByRole('option')).toHaveCount(1);
    await expect(nhom.getByRole('option')).toContainText('Đơn vị hệ thống');
  });

  test('mỗi mục hiện tên kèm mã, và gõ mã cũng tìm ra mục đó', async ({ page, apiGia }) => {
    await moThuong(page, apiGia);

    await oDonVi(page).click();
    await expect(page.getByRole('option').first()).toContainText('SO-GD');
    await oDonVi(page).pressSequentially('so-yt');

    await expect(page.getByRole('option')).toHaveCount(1);
    await expect(page.getByRole('option')).toContainText('Sở Y tế');
  });

  test('chọn đơn vị hệ thống trong cùng ô: gửi mang mã của nó — không còn lối "Quản trị hệ thống" riêng', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);
    apiGia.khaiBao(loiSaiThongTin());
    await page.locator(O_TEN).fill('van.hanh');
    await page.locator(O_MAT_KHAU).fill('mat-khau-sai');
    await chonDonVi(page, 'Đơn vị hệ thống');

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/core/auth/login')),
      nutGui(page).click(),
    ]);

    expect(yeuCau.postDataJSON()).toMatchObject({ tenantCode: 'HE-THONG', userName: 'van.hanh' });
  });

  test('URL cũ mang ?cheDo=van-hanh: tham số bị bỏ qua, vẫn là form chung với ô Đơn vị', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanChuaDangNhap());

    await page.goto('/dang-nhap?cheDo=van-hanh');
    await choDanhSachSanSang(page);

    await expect(oDonVi(page)).toBeVisible();
    await expect(page.locator('main a')).toHaveCount(0);
  });

  test('chưa chọn đơn vị mà bấm gửi: không gọi API, lỗi bắt buộc hiện dưới ô Đơn vị, focus về ô đó', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);
    await page.locator(O_TEN).fill('nguoi-dung');
    await page.locator(O_MAT_KHAU).fill('mat-khau-sai');

    // POST login không khai báo: nếu FE gọi, lưới H2 đỏ nêu request đó.
    await nutGui(page).click();

    await expect(page.locator('main form')).toContainText(t('loi.CORE.CLIENT.VALIDATION_REQUIRED'));
    await expect(oDonVi(page)).toBeFocused();
  });

  test('đang gửi: mọi ô khoá và giữ giá trị đã nhập, kể cả ô Đơn vị', async ({ page, apiGia }) => {
    const giaiPhong = await moDangTai(page, apiGia);
    try {
      await expect(oDonVi(page)).toBeDisabled();
      await expect(oDonVi(page)).toHaveValue('Sở Giáo dục và Đào tạo');
      await expect(page.locator(O_TEN)).toBeDisabled();
      await expect(page.locator(O_TEN)).toHaveValue('nguoi-dung');
      await expect(page.locator(O_MAT_KHAU)).toBeDisabled();
    } finally {
      if (giaiPhong) giaiPhong();
    }
  });

  test('INVALID_CREDENTIALS kèm fieldErrors trỏ vào TenantCode: một câu ở khu lỗi, KHÔNG ô nào bị tô đỏ', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);
    apiGia.khaiBao({
      phuongThuc: 'POST',
      duongDan: '/core/auth/login',
      phanHoi: thatBai('CORE.AUTH.INVALID_CREDENTIALS', {
        type: 'BusinessRule',
        status: 422,
        fieldErrors: { TenantCode: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }] },
      }),
      loiCoChuY: true,
    });
    await dienForm(page);

    await nutGui(page).click();

    await expect(khuLoi(page)).toContainText(t('loi.CORE.AUTH.INVALID_CREDENTIALS'));
    await expect(page.locator('main form [aria-invalid="true"]')).toHaveCount(0);
  });
});

// --- Nhớ lựa chọn (ADR-0162 quyết định 5) --------------------------------------------------------------------
test.describe('đăng nhập — nhớ đơn vị', () => {
  test('mã đã nhớ còn trong danh sách: ô chọn sẵn mục đó, focus vào Tên đăng nhập', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia, 'SO-YT');

    await expect(oDonVi(page)).toHaveValue('Sở Y tế');
    await expect(page.locator(O_TEN)).toBeFocused();
  });

  test('chưa nhớ gì: ô Đơn vị trống và nhận focus; không chọn sẵn mục đầu', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);

    await expect(oDonVi(page)).toHaveValue('');
    await expect(oDonVi(page)).toBeFocused();
  });

  test('mã đã nhớ không còn trong danh sách (đơn vị đã ngưng): ô trống, khoá nhớ bị bỏ', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia, 'DV-DA-NGUNG');

    await expect(oDonVi(page)).toHaveValue('');
    expect(await docDonViDaNho(page)).toBeNull();
  });

  test('đăng nhập thành công: gửi mang mã đang chọn, ghi mã đó để nhớ, vào trang chủ', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);
    // Sau khi đăng nhập thành công màn đi tới trang chủ: ca của quản trị đơn vị đã đăng nhập (menu, `me`...) khai kèm.
    apiGia.khaiBao(...kichBanQuanTriDonVi(), dangNhapThanhCong());
    await dienForm(page, 'Sở Y tế');

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/core/auth/login')),
      nutGui(page).click(),
    ]);

    expect(yeuCau.postDataJSON()).toMatchObject({
      tenantCode: 'SO-YT',
      userName: 'nguoi-dung',
      password: 'mat-khau-sai',
    });
    await expect(page).toHaveURL(/\/trang-chu$/);
    expect(await docDonViDaNho(page)).toBe('SO-YT');
  });

  test('đăng nhập trượt: KHÔNG ghi — chọn nhầm đơn vị rồi trượt thì lần sau không bị nhớ lại', async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia);
    apiGia.khaiBao(loiSaiThongTin());
    await dienForm(page, 'Sở Y tế');

    await nutGui(page).click();
    await expect(khuLoi(page)).toBeVisible();

    expect(await docDonViDaNho(page)).toBeNull();
  });
});

// --- Danh sách đúng một mục -----------------------------------------------------------------------------------
test.describe('đăng nhập — danh sách đúng một mục', () => {
  test('ô Đơn vị không có trong DOM, form hai ô, focus vào Tên đăng nhập', async ({
    page,
    apiGia,
  }) => {
    await moMotMuc(page, apiGia);

    await expect(page.locator('main form').getByRole('combobox')).toHaveCount(0);
    await expect(page.locator('main form input:not([type=hidden])')).toHaveCount(2);
    await expect(page.locator(O_TEN)).toBeFocused();
  });

  test('gửi mang mã của mục duy nhất, dù người dùng không chọn gì', async ({ page, apiGia }) => {
    await moMotMuc(page, apiGia);
    apiGia.khaiBao(loiSaiThongTin());
    await page.locator(O_TEN).fill('van.hanh');
    await page.locator(O_MAT_KHAU).fill('mat-khau-sai');

    const [yeuCau] = await Promise.all([
      page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/core/auth/login')),
      nutGui(page).click(),
    ]);

    expect(yeuCau.postDataJSON()).toMatchObject({ tenantCode: 'HE-THONG' });
  });
});

// --- Tải danh sách hỏng và rỗng --------------------------------------------------------------------------------
test.describe('đăng nhập — tải danh sách hỏng', () => {
  test('5xx: khu lỗi nêu câu chung của danh sách, hộp lỗi của lớp xuyên suốt hiện riêng; nút Thử lại thay nút Đăng nhập', async ({
    page,
    apiGia,
  }) => {
    await moTaiHong(page, apiGia);

    await expect(khuLoi(page)).toContainText(t('xacThuc.dangNhap.loiTaiDonVi'));
    await expect(nutGui(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: t('chung.thuLai'), exact: true })).toBeVisible();
    await expect(oDonVi(page)).toBeDisabled();
  });

  test('bấm "Thử lại" khi máy chủ đã khoẻ: form dùng được, khu lỗi rời đi, nút Đăng nhập trở lại', async ({
    page,
    apiGia,
  }) => {
    await moTaiHong(page, apiGia);
    apiGia.khaiBao(danhSachDonViDangNhap());

    await page.getByRole('button', { name: t('chung.thuLai'), exact: true }).click();

    await expect(oDonVi(page)).toBeEnabled();
    // Vùng đọc-lên của khu lỗi luôn có trong DOM (AuthCard.md, bảng dịch hàng 3: "không có khu lỗi" là không có `core-alert`, vùng đọc-lên rỗng ở lại).
    await expect(khuLoi(page)).toBeEmpty();
    await expect(nutGui(page)).toBeVisible();
    await expect(page.getByRole('button', { name: t('chung.thuLai'), exact: true })).toHaveCount(0);
  });
});

test.describe('đăng nhập — danh sách rỗng', () => {
  test('khu lỗi báo chưa có đơn vị; ô và nút Đăng nhập khoá; không nút Thử lại', async ({
    page,
    apiGia,
  }) => {
    await moRong(page, apiGia);

    await expect(oDonVi(page)).toBeDisabled();
    await expect(page.locator(O_TEN)).toBeDisabled();
    await expect(nutGui(page)).toBeDisabled();
    await expect(page.getByRole('button', { name: t('chung.thuLai'), exact: true })).toHaveCount(0);
  });
});

// --- Focus sau khi gửi hỏng (AuthCard.md §Accessibility) ----------------------------------------------------------
// Khoá form lúc gửi làm ô đang focus mất focus; sau lỗi máy chủ, focus phải về đúng ô người dùng vừa bấm Enter.
for (const [ten, oGui] of [
  ['ô mật khẩu', O_MAT_KHAU],
  ['ô tên đăng nhập', O_TEN],
] as const) {
  test(`lỗi máy chủ khi Enter ở ${ten} → focus về đúng ô đó, không ở body`, async ({
    page,
    apiGia,
  }) => {
    await moThuong(page, apiGia, 'SO-GD');
    apiGia.khaiBao(loiSaiThongTin());
    await page.locator(O_TEN).fill('nguoi-dung');
    await page.locator(O_MAT_KHAU).fill('mat-khau-sai');
    await page.locator(oGui).press('Enter');
    await expect(khuLoi(page)).toBeVisible();
    await expect(page.locator('main form[aria-busy="true"]')).toHaveCount(0);
    await expect(page.locator(oGui)).toBeFocused();
  });
}

// --- Ô tự nhận focus lúc mở (fe-ui-conventions.md §6.5; FormField.md, *Danh sách hành vi của bản cũ* hàng 2) ---------------------------
// Vào màn, ô đầu còn trống tự nhận focus; Tab rời ô khi chưa gõ gì thì không có dòng lỗi và `aria-invalid` không bật.
test('ô Đơn vị tự nhận focus (chưa nhớ đơn vị): Tab rời ô khi chưa chọn gì → không dòng lỗi, không aria-invalid', async ({
  page,
  apiGia,
}) => {
  await moThuong(page, apiGia);
  await expect(oDonVi(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(oDonVi(page)).not.toBeFocused();
  await expect(oDonVi(page)).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('main form')).not.toContainText(
    t('loi.CORE.CLIENT.VALIDATION_REQUIRED'),
  );
});

test('ô tên đăng nhập tự nhận focus (đã nhớ đơn vị): Tab rời ô khi chưa gõ → không dòng lỗi, không aria-invalid', async ({
  page,
  apiGia,
}) => {
  await moThuong(page, apiGia, 'SO-GD');
  await expect(page.locator(O_TEN)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator(O_TEN)).not.toBeFocused();
  await expect(page.locator(O_TEN)).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator(`${O_TEN}-error`)).toHaveCount(0);
});

test('ô tên đăng nhập: gõ rồi xoá hết rồi Tab rời ô → báo lỗi', async ({ page, apiGia }) => {
  await moThuong(page, apiGia, 'SO-GD');
  await expect(page.locator(O_TEN)).toBeFocused();
  await page.keyboard.type('a');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Tab');
  await expect(page.locator(O_TEN)).toHaveAttribute('aria-invalid', 'true');
});
