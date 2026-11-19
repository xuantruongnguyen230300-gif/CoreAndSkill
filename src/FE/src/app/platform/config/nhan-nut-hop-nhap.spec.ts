/**
 * Button.md hàng 8-9, Menu.md hàng 10 (người dùng chốt 2026-11-16): nhãn có chữ của nút hay mục menu mở hộp NHẬP, CHỌN
 * kết thúc bằng `…` ngay trong giá trị khoá dịch; nhãn mở hộp XÁC NHẬN thì không. Đọc ĐÚNG `public/i18n/vi.json`.
 * Trừ nút chính — xem `NUT_CHINH`.
 */
const MO_HOP_NHAP = [
  'nguoiDung.hanhDong.sua',
  'nguoiDung.hanhDong.datLaiMatKhau',
  // ADR-0159 quyết định 12: "Gán vai trò" bỏ (vai trò sửa trong hộp Sửa); quyết định 11: "Đổi tên" thành "Sửa…".
  'vaiTro.menu.sua',
  'vaiTro.hanhDong.sua',
  'donVi.menu.khoiPhuc',
  'donVi.menu.taoQuanTri',
] as const;

/**
 * Ngoại lệ có tên của bảng dịch hàng 42 (người dùng chốt 2026-11-17): nút chính của thanh công cụ danh sách là
 * "Thêm mới" — không `…` — ở mọi màn, dù nó mở hộp thoại nhập.
 */
const NUT_CHINH = [
  'nguoiDung.hanhDong.them',
  'vaiTro.hanhDong.them',
  'donVi.hanhDong.tao',
] as const;

const MO_HOP_XAC_NHAN = [
  'nguoiDung.hanhDong.khoa',
  'nguoiDung.hanhDong.moKhoa',
  'vaiTro.menu.xoa',
  'donVi.menu.ngung',
  'donVi.menu.batLai',
] as const;

interface Cay {
  [k: string]: string | Cay;
}

describe('nhãn nút, mục menu mở hộp — dấu "…"', () => {
  let vi: Cay;

  beforeAll(async () => {
    vi = (await (await fetch('/i18n/vi.json')).json()) as Cay;
  });

  const doc = (khoa: string): string => {
    let nut: string | Cay = vi;
    for (const phan of khoa.split('.')) nut = (nut as Cay)[phan];
    return nut as string;
  };

  it.each(MO_HOP_NHAP)('%s mở hộp nhập hay chọn → kết thúc bằng "…" (U+2026)', (khoa) => {
    expect(doc(khoa).endsWith('…')).toBe(true);
    expect(doc(khoa).endsWith('...')).toBe(false);
  });

  it.each(NUT_CHINH)('%s: nút chính của ba màn là "Thêm mới", không "…"', (khoa) => {
    expect(doc(khoa)).toBe('Thêm mới');
  });

  it.each(MO_HOP_XAC_NHAN)('%s mở hộp xác nhận → không "…"', (khoa) => {
    expect(doc(khoa)).not.toMatch(/(…|\.\.\.)$/);
  });
});
