import { KHOA_DON_VI_DA_NHO, docDonViDaNho, ghiDonViDaNho, xoaDonViDaNho } from './don-vi-da-nho';

describe('don-vi-da-nho — mã đơn vị nhớ theo máy', () => {
  beforeEach(() => localStorage.removeItem(KHOA_DON_VI_DA_NHO));
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(KHOA_DON_VI_DA_NHO);
  });

  it('chưa ghi thì đọc ra null', () => {
    expect(docDonViDaNho()).toBeNull();
  });

  it('ghi rồi đọc lại đúng mã — mọi đơn vị, kể cả đơn vị hệ thống', () => {
    ghiDonViDaNho('HE-THONG');
    expect(docDonViDaNho()).toBe('HE-THONG');
    expect(localStorage.getItem(KHOA_DON_VI_DA_NHO)).toBe('HE-THONG');
  });

  it('xoá bỏ khoá', () => {
    ghiDonViDaNho('DV');
    xoaDonViDaNho();
    expect(docDonViDaNho()).toBeNull();
  });

  it('chuỗi rỗng đã lưu coi như vắng', () => {
    localStorage.setItem(KHOA_DON_VI_DA_NHO, '');
    expect(docDonViDaNho()).toBeNull();
  });

  it('localStorage ném lỗi (chế độ riêng tư, bị chặn) thì đọc, ghi, xoá đều im lặng — coi như vắng', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bị chặn');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bị chặn');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bị chặn');
    });

    expect(docDonViDaNho()).toBeNull();
    expect(() => ghiDonViDaNho('DV')).not.toThrow();
    expect(() => xoaDonViDaNho()).not.toThrow();
  });
});
