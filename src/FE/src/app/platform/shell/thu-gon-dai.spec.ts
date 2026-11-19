import { docThuGon, ghiThuGon } from './thu-gon-dai';

/** Design/Components/AppShell.md hành vi 6, 27; wiki-core/fe/14-security.md §6.3: bọc try/catch, giá trị lạ về mặc định. */
describe('thu-gon-dai — ghi nhớ lựa chọn thu gọn dải điều hướng theo máy', () => {
  const KHOA = 'sidenav.collapsed';

  beforeEach(() => localStorage.removeItem(KHOA));
  afterEach(() => localStorage.removeItem(KHOA));

  it('chưa lưu gì → dải đầy đủ (false)', () => {
    expect(docThuGon()).toBe(false);
  });

  it('ghi rồi đọc lại đúng giá trị, cả hai chiều', () => {
    ghiThuGon(true);
    expect(docThuGon()).toBe(true);

    ghiThuGon(false);
    expect(docThuGon()).toBe(false);
  });

  it('giá trị lạ người dùng sửa tay → về mặc định, không ném lỗi', () => {
    localStorage.setItem(KHOA, '<script>');
    expect(docThuGon()).toBe(false);

    localStorage.setItem(KHOA, '1');
    expect(docThuGon()).toBe(false);
  });

  it('lưu trữ bị chặn (chế độ riêng tư): đọc về false, ghi không ném lỗi', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('chặn', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('đầy', 'QuotaExceededError');
    });

    expect(docThuGon()).toBe(false);
    expect(() => ghiThuGon(true)).not.toThrow();
  });
});
