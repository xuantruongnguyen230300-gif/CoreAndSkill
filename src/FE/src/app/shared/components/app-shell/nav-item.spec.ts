import { chuaTuyen, khopTuyen } from './nav-item';

/** AppShell.md hành vi 8 — so khớp tuyến hiện tại; hàng 9 bảng hành vi bản cũ (khớp tiền tố theo ranh giới đoạn). */
describe('khopTuyen', () => {
  it('bằng nhau, bỏ query, fragment và dấu / thừa', () => {
    expect(khopTuyen('/quan-tri/nguoi-dung', '/quan-tri/nguoi-dung?trang=2#bang')).toBe(true);
    expect(khopTuyen('quan-tri/nguoi-dung/', '/quan-tri/nguoi-dung')).toBe(true);
  });

  it('mục lá không exact khớp tiền tố THEO RANH GIỚI ĐOẠN — active khi đang ở tuyến con', () => {
    expect(khopTuyen('/quan-tri/nguoi-dung', '/quan-tri/nguoi-dung/42')).toBe(true);
    expect(khopTuyen('/quan-tri/nguoi', '/quan-tri/nguoi-dung')).toBe(false);
  });

  it('exact chỉ khớp bằng nhau', () => {
    expect(khopTuyen('/tong-quan', '/tong-quan/con', true)).toBe(false);
    expect(khopTuyen('/tong-quan', '/tong-quan', true)).toBe(true);
  });

  it('tuyến gốc "/" không exact không khớp mọi tuyến; không có link thì không khớp', () => {
    expect(khopTuyen('/', '/quan-tri')).toBe(false);
    expect(khopTuyen('/', '/')).toBe(true);
    expect(khopTuyen(undefined, '/quan-tri')).toBe(false);
  });
});

describe('chuaTuyen', () => {
  const nhom = {
    label: 'Quản trị',
    children: [
      { label: 'Người dùng', link: '/quan-tri/nguoi-dung' },
      { label: 'Vai trò', link: '/quan-tri/vai-tro', disabled: true },
    ],
  };

  it('nhóm chứa tuyến hiện tại khi một mục con khớp', () => {
    expect(chuaTuyen(nhom, '/quan-tri/nguoi-dung/7')).toBe(true);
    expect(chuaTuyen(nhom, '/trang-chu')).toBe(false);
  });

  it('mục disabled không bao giờ là tuyến hiện tại', () => {
    expect(chuaTuyen(nhom, '/quan-tri/vai-tro')).toBe(false);
  });

  it('link khai trên nhóm bị bỏ qua — nhóm không điều hướng (hành vi 7)', () => {
    expect(chuaTuyen({ ...nhom, link: '/quan-tri' }, '/quan-tri')).toBe(false);
  });
});
