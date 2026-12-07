import { listParams } from './list-params';

describe('listParams — truy vấn danh sách Pha 2 → tham số dây', () => {
  it('bộ lọc thành tham số rời, ô trống bị bỏ, tìm kiếm là searchText', () => {
    const p = listParams({
      page: 3,
      pageSize: 50,
      searchText: 'xuân',
      filters: { productionGroupId: 'g1', seasonId: '' },
    });
    expect(p.get('productionGroupId')).toBe('g1');
    expect(p.has('seasonId')).toBe(false);
    expect(p.get('searchText')).toBe('xuân');
    expect(p.get('page')).toBe('3');
    expect(p.get('pageSize')).toBe('50');
  });

  it('bộ lọc nhiều giá trị tách dấu phẩy thành tham số lặp; bộ lọc thường giữ nguyên chuỗi', () => {
    const p = listParams(
      { page: 1, pageSize: 20, filters: { status: 'CREATED,IN_SEASON,', other: 'a,b' } },
      { multi: ['status'] },
    );
    expect(p.getAll('status')).toEqual(['CREATED', 'IN_SEASON']);
    expect(p.get('other')).toBe('a,b');
  });

  it('chưa chọn cột sắp xếp thì dùng cột mặc định; đã chọn thì không ghi đè', () => {
    const options = { defaultSort: { sortBy: 'startDate', descending: true } } as const;
    const byDefault = listParams({ page: 1, pageSize: 20 }, options);
    expect(byDefault.get('sortBy')).toBe('startDate');
    expect(byDefault.get('sortDescending')).toBe('true');

    const chosen = listParams({ page: 1, pageSize: 20, sortBy: 'name' }, options);
    expect(chosen.get('sortBy')).toBe('name');
    expect(chosen.has('sortDescending')).toBe(false);

    const desc = listParams(
      { page: 1, pageSize: 20, sortBy: 'name', sortDescending: true },
      options,
    );
    expect(desc.get('sortDescending')).toBe('true');
  });

  it('dải tổng: không phân trang, không sắp xếp, vẫn mang từ khoá và bộ lọc', () => {
    const p = listParams(
      { page: 1, pageSize: 1, searchText: 'x', filters: { from: '2027-01-01' } },
      { defaultSort: { sortBy: 'startDate', descending: true } },
      true,
    );
    expect(p.get('searchText')).toBe('x');
    expect(p.get('from')).toBe('2027-01-01');
    expect(p.has('page')).toBe(false);
    expect(p.has('sortBy')).toBe(false);
  });
});
