import { thoiGianHienMs } from './toast-thoi-gian';

/** Design/Components/Toast.md mục *Thời gian tự tắt*. */
describe('thời gian hiện của toast', () => {
  it('thành công, thông tin: 4000 ms', () => {
    expect(thoiGianHienMs('thanhCong', false)).toBe(4000);
    expect(thoiGianHienMs('thongTin', false)).toBe(4000);
  });

  it('cảnh báo, lỗi: 8000 ms', () => {
    expect(thoiGianHienMs('canhBao', false)).toBe(8000);
    expect(thoiGianHienMs('loi', false)).toBe(8000);
  });

  it('có nút hành động: 10000 ms, mọi tone', () => {
    for (const tone of ['thanhCong', 'thongTin', 'canhBao', 'loi'] as const) {
      expect(thoiGianHienMs(tone, true)).toBe(10000);
    }
  });
});
