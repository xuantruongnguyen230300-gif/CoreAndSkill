import {
  FILTER_ALL,
  clearedFilters,
  filterFromUrl,
  filterToUrl,
  withDefaultFilters,
} from './default-filters';

describe('default-filters — bộ lọc bật sẵn (spec màn 74, 77)', () => {
  it('URL vắng khoá → mặc định; `all` → không lọc; giá trị khác giữ nguyên', () => {
    expect(filterFromUrl(undefined, 'true')).toBe('true');
    expect(filterFromUrl('', 'true')).toBe('true');
    expect(filterFromUrl(FILTER_ALL, 'true')).toBe('');
    expect(filterFromUrl('false', 'true')).toBe('false');
  });

  it('bộ lọc không có mặc định: URL đọc và ghi nguyên văn', () => {
    expect(filterFromUrl(undefined, undefined)).toBe('');
    expect(filterFromUrl('x', undefined)).toBe('x');
    expect(filterToUrl('', undefined)).toBe('');
    expect(filterToUrl('x', undefined)).toBe('x');
  });

  it('điều kiện → URL: bằng mặc định thì không lên URL; không lọc thì `all`', () => {
    expect(filterToUrl('true', 'true')).toBe('');
    expect(filterToUrl('', 'true')).toBe(FILTER_ALL);
    expect(filterToUrl('false', 'true')).toBe('false');
  });

  it('xoá tìm kiếm và bộ lọc mang `all` cho mọi khoá có mặc định', () => {
    expect(clearedFilters({ isActive: 'true' })).toEqual({ isActive: FILTER_ALL });
    expect(clearedFilters(undefined)).toEqual({});
  });

  it('truy vấn gửi máy chủ: thêm mặc định khi vắng, bỏ khoá khi `all`, giữ bộ lọc khác', () => {
    const defaults = { isActive: 'true' };
    expect(withDefaultFilters({ page: 1, filters: {} }, defaults).filters).toEqual({
      isActive: 'true',
    });
    expect(withDefaultFilters({ page: 1, filters: { status: 'DRAFT' } }, defaults).filters).toEqual(
      { status: 'DRAFT', isActive: 'true' },
    );
    expect(
      withDefaultFilters({ page: 1, filters: { isActive: FILTER_ALL } }, defaults).filters,
    ).toEqual({});
    expect(
      withDefaultFilters({ page: 1, filters: { isActive: 'false' } }, defaults).filters,
    ).toEqual({ isActive: 'false' });
  });

  it('không mặc định thì trả đúng đối tượng nhận vào', () => {
    const q = { page: 1, filters: { a: 'b' } };
    expect(withDefaultFilters(q, undefined)).toBe(q);
    expect(withDefaultFilters(q, {})).toBe(q);
  });
});
