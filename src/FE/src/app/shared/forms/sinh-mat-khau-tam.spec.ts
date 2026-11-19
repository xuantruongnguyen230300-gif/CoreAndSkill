import {
  CHU_HOA_MAT_KHAU_TAM,
  CHU_SO_MAT_KHAU_TAM,
  CHU_THUONG_MAT_KHAU_TAM,
  DO_DAI_MAT_KHAU_TAM,
  KY_TU_DAC_BIET_MAT_KHAU_TAM,
  sinhMatKhauTam,
  soNguyenNgauNhien,
} from './sinh-mat-khau-tam';

const SO_LAN = 500;

describe('sinhMatKhauTam', () => {
  it('đúng 16 ký tự', () => {
    expect(DO_DAI_MAT_KHAU_TAM).toBe(16);
    for (let i = 0; i < SO_LAN; i++) {
      expect(sinhMatKhauTam()).toHaveLength(16);
    }
  });

  it('luôn có ít nhất một chữ hoa, một chữ thường, một chữ số, một ký tự đặc biệt', () => {
    for (let i = 0; i < SO_LAN; i++) {
      const mk = sinhMatKhauTam();
      expect(mk).toMatch(/[A-Z]/);
      expect(mk).toMatch(/[a-z]/);
      expect(mk).toMatch(/[0-9]/);
      expect(mk).toMatch(/[@#$%&*?!]/);
    }
  });

  it('không có ký tự dễ nhầm 0 O o 1 l I, chỉ gồm bộ ký tự cho phép', () => {
    const duocPhep = new Set(
      CHU_HOA_MAT_KHAU_TAM +
        CHU_THUONG_MAT_KHAU_TAM +
        CHU_SO_MAT_KHAU_TAM +
        KY_TU_DAC_BIET_MAT_KHAU_TAM,
    );
    for (let i = 0; i < SO_LAN; i++) {
      const mk = sinhMatKhauTam();
      expect(mk).not.toMatch(/[0Oo1lI]/);
      for (const ky of mk) {
        expect(duocPhep.has(ky)).toBe(true);
      }
    }
  });

  it('bộ ký tự đặc biệt gọn đúng @#$%&*?!', () => {
    expect(KY_TU_DAC_BIET_MAT_KHAU_TAM).toBe('@#$%&*?!');
  });

  it('hai lần sinh liên tiếp cho hai giá trị khác nhau', () => {
    const tapGiaTri = new Set(Array.from({ length: 50 }, () => sinhMatKhauTam()));
    expect(tapGiaTri.size).toBe(50);
  });

  it('lấy ngẫu nhiên từ crypto.getRandomValues, không từ Math.random', () => {
    const toanHoc = vi.spyOn(Math, 'random');
    const mat = vi.spyOn(crypto, 'getRandomValues');
    try {
      sinhMatKhauTam();
      expect(mat).toHaveBeenCalled();
      expect(toanHoc).not.toHaveBeenCalled();
    } finally {
      toanHoc.mockRestore();
      mat.mockRestore();
    }
  });

  it('thoả mọi lớp dù nguồn ngẫu nhiên trả hằng (bốn ký tự bắt buộc không phụ thuộc phần điền tiếp)', () => {
    for (const hang of [0, 1, 0x7fff_ffff, 0xffff_0000]) {
      const mk = sinhMatKhauTam(() => hang);
      expect(mk).toHaveLength(16);
      expect(mk).toMatch(/[A-Z]/);
      expect(mk).toMatch(/[a-z]/);
      expect(mk).toMatch(/[0-9]/);
      expect(mk).toMatch(/[@#$%&*?!]/);
    }
  });

  it('xáo trộn: bốn ký tự bắt buộc không luôn đứng ở bốn vị trí đầu', () => {
    let khacBonDau = 0;
    for (let i = 0; i < SO_LAN; i++) {
      const dau = sinhMatKhauTam().slice(0, 4);
      const du = [/[A-Z]/, /[a-z]/, /[0-9]/, /[@#$%&*?!]/].every((m) => m.test(dau));
      if (!du) khacBonDau++;
    }
    // Không xáo thì bốn ký tự đầu luôn đủ bốn lớp (khacBonDau = 0); xáo thì phần lớn lần không còn đủ.
    expect(khacBonDau).toBeGreaterThan(SO_LAN / 2);
  });
});

describe('soNguyenNgauNhien — lấy mẫu loại bỏ', () => {
  it('bỏ giá trị thuộc phần dư không chia hết rồi lấy giá trị kế, không `% n` lệch', () => {
    // 2^32 % 10 = 6 → ngưỡng 4294967290; 0xFFFFFFFF vượt ngưỡng nên bị bỏ.
    const nguon = vi.fn().mockReturnValueOnce(0xffff_ffff).mockReturnValueOnce(7);
    expect(soNguyenNgauNhien(10, nguon)).toBe(7);
    expect(nguon).toHaveBeenCalledTimes(2);
  });

  it('giá trị sát dưới ngưỡng vẫn nhận', () => {
    const nguon = vi.fn().mockReturnValue(4_294_967_289); // 4294967289 % 10 = 9
    expect(soNguyenNgauNhien(10, nguon)).toBe(9);
    expect(nguon).toHaveBeenCalledTimes(1);
  });

  it('giá trị đúng bằng ngưỡng bị bỏ', () => {
    const nguon = vi.fn().mockReturnValueOnce(4_294_967_290).mockReturnValueOnce(3);
    expect(soNguyenNgauNhien(10, nguon)).toBe(3);
    expect(nguon).toHaveBeenCalledTimes(2);
  });

  it('giới hạn là luỹ thừa của 2 thì không bao giờ bỏ', () => {
    const nguon = vi.fn().mockReturnValue(0xffff_ffff);
    expect(soNguyenNgauNhien(8, nguon)).toBe(7);
    expect(nguon).toHaveBeenCalledTimes(1);
  });

  it('kết quả luôn trong [0, giới hạn)', () => {
    for (let i = 0; i < 2000; i++) {
      const v = soNguyenNgauNhien(24);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(24);
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('phân bố đều trên mọi giá trị khi nguồn quét hết chu kỳ nhỏ', () => {
    // Nguồn tuần tự 0..2^k-1 qua giới hạn 3: mỗi giá trị 0,1,2 xuất hiện số lần chênh nhau không quá một.
    let n = 0;
    const dem = [0, 0, 0];
    for (let i = 0; i < 300; i++) {
      dem[soNguyenNgauNhien(3, () => n++)]++;
    }
    expect(Math.max(...dem) - Math.min(...dem)).toBeLessThanOrEqual(1);
  });

  it('giới hạn không hợp lệ thì ném', () => {
    expect(() => soNguyenNgauNhien(0)).toThrow(RangeError);
    expect(() => soNguyenNgauNhien(-3)).toThrow(RangeError);
    expect(() => soNguyenNgauNhien(1.5)).toThrow(RangeError);
  });
});
