import { SO_KY_TU_TOI_THIEU_TIM_VAI_TRO, duNguongTimVaiTro } from './nguong-tim-vai-tro';

/**
 * Ngưỡng ký tự của ô chọn vai trò = 0 (Design/Screens/10-nguoi-dung.md, bảng *Ô chọn vai trò*, minChars 0): mở ô với
 * chuỗi rỗng cũng gọi máy chủ để danh sách hiện ngay.
 */
describe('duNguongTimVaiTro — ngưỡng 0, mọi chuỗi đều đủ', () => {
  it('ngưỡng chốt là 0 ký tự', () => {
    expect(SO_KY_TU_TOI_THIEU_TIM_VAI_TRO).toBe(0);
  });

  it('chuỗi rỗng (mở ô, chưa gõ) → đủ ngưỡng', () => {
    expect(duNguongTimVaiTro('')).toBe(true);
  });

  it('1 ký tự → đủ ngưỡng', () => {
    expect(duNguongTimVaiTro('k')).toBe(true);
  });

  it('chỉ toàn khoảng trắng → đủ ngưỡng (đếm đúng chuỗi người dùng gõ, không cắt)', () => {
    expect(duNguongTimVaiTro('   ')).toBe(true);
  });
});
