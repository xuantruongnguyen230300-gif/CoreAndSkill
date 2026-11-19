/**
 * Sinh mật khẩu tạm ngẫu nhiên cho người quản trị gửi cho người dùng (ô `core-temp-password-field`).
 *
 * Hàm thuần: chỉ đọc nguồn ngẫu nhiên, không gọi máy chủ, không ghi log, không giữ giá trị nào sau lời gọi.
 * Chính sách mật khẩu của BE cấu hình được, FE không biết cấu hình thật, nên mật khẩu sinh ra thoả mọi công tắc:
 * đủ 16 ký tự, có chữ hoa, chữ thường, chữ số và ký tự đặc biệt. Bỏ ký tự dễ nhầm khi đọc hay gõ lại: `0 O o 1 l I`.
 */

/** Độ dài mật khẩu tạm. */
export const DO_DAI_MAT_KHAU_TAM = 16;

export const CHU_HOA_MAT_KHAU_TAM = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // không I, O
export const CHU_THUONG_MAT_KHAU_TAM = 'abcdefghijkmnpqrstuvwxyz'; // không l, o
export const CHU_SO_MAT_KHAU_TAM = '23456789'; // không 0, 1
export const KY_TU_DAC_BIET_MAT_KHAU_TAM = '@#$%&*?!';

const MOI_LOP = [
  CHU_HOA_MAT_KHAU_TAM,
  CHU_THUONG_MAT_KHAU_TAM,
  CHU_SO_MAT_KHAU_TAM,
  KY_TU_DAC_BIET_MAT_KHAU_TAM,
] as const;
const TAT_CA = MOI_LOP.join('');

/** Một số nguyên không dấu 32 bit ngẫu nhiên. Tách ra để test thay được. */
export type NguonUint32 = () => number;

const NGUON_MAC_DINH: NguonUint32 = () => {
  const bo = new Uint32Array(1);
  crypto.getRandomValues(bo);
  return bo[0];
};

const KHONG_GIAN_UINT32 = 0x1_0000_0000;

/**
 * Số nguyên đều trong `[0, gioiHan)` bằng lấy mẫu loại bỏ: bỏ các giá trị thuộc phần dư không chia hết,
 * nên không dùng `% n` thẳng trên cả không gian 32 bit (sẽ lệch về các giá trị nhỏ).
 */
export function soNguyenNgauNhien(gioiHan: number, nguon: NguonUint32 = NGUON_MAC_DINH): number {
  if (!Number.isInteger(gioiHan) || gioiHan < 1 || gioiHan > KHONG_GIAN_UINT32) {
    throw new RangeError(`soNguyenNgauNhien: giới hạn không hợp lệ (${gioiHan})`);
  }
  const nguong = KHONG_GIAN_UINT32 - (KHONG_GIAN_UINT32 % gioiHan);
  let v = nguon();
  while (v >= nguong) {
    v = nguon();
  }
  return v % gioiHan;
}

function chonMot(chuoi: string, nguon: NguonUint32): string {
  return chuoi[soNguyenNgauNhien(chuoi.length, nguon)];
}

/** Xáo trộn Fisher–Yates tại chỗ, cùng nguồn ngẫu nhiên. */
function xaoTron(mang: string[], nguon: NguonUint32): void {
  for (let i = mang.length - 1; i > 0; i--) {
    const j = soNguyenNgauNhien(i + 1, nguon);
    [mang[i], mang[j]] = [mang[j], mang[i]];
  }
}

/** Mật khẩu tạm ngẫu nhiên, `DO_DAI_MAT_KHAU_TAM` ký tự, đủ bốn lớp ký tự. */
export function sinhMatKhauTam(nguon: NguonUint32 = NGUON_MAC_DINH): string {
  const ky: string[] = MOI_LOP.map((lop) => chonMot(lop, nguon));
  while (ky.length < DO_DAI_MAT_KHAU_TAM) {
    ky.push(chonMot(TAT_CA, nguon));
  }
  xaoTron(ky, nguon);
  return ky.join('');
}
