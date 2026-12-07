import { signal } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';

import type { ListStateStore } from '../../../../core/list/list-state.store';
import { type ListFilterDef, ListFilterState } from './list-filter.state';

/** Kho danh sách giả: chỉ `query()` và hai lệnh mà `ListFilterState` gọi. */
function fakeList(filters: Record<string, string>) {
  const query = signal({
    page: 1,
    pageSize: 20,
    filters,
    searchText: undefined as string | undefined,
  });
  const setFilters = vi.fn();
  const applyQuery = vi.fn();
  return {
    list: { query, setFilters, applyQuery } as unknown as ListStateStore<unknown>,
    setFilters,
    applyQuery,
  };
}

const translate = {
  instant: (key: string, p?: Record<string, string>) =>
    p ? `${key}|${Object.values(p).join('~')}` : key,
} as unknown as TranslateService;

const DEFS = [
  { key: 'productionGroupId', labelKey: 'l.group' },
  { key: 'period', labelKey: 'l.period', kind: 'dateRange' },
  { key: 'status', labelKey: 'l.status', kind: 'multi' },
] as const;

const OPTIONS = (key: string) =>
  key === 'status'
    ? [
        { key: 'CREATED', label: 'Khởi tạo' },
        { key: 'IN_SEASON', label: 'Trong mùa vụ' },
      ]
    : [];

describe('ListFilterState — ô khoảng ngày và nhóm ô đánh dấu (spec màn 52, C4)', () => {
  it('ô khoảng ngày mang hai tham số dây `from`, `to` nhưng chỉ tính MỘT tiêu chí trên nút Bộ lọc', () => {
    const { list } = fakeList({ from: '2027-06-01', to: '2027-08-31' });
    const f = new ListFilterState(list, DEFS, translate, 'search', OPTIONS);
    expect(f.activeCount()).toBe(1);
    expect(f.filters.applied()['from']).toBe('2027-06-01');
  });

  it('chip khoảng ngày: "Từ … đến …" khi đủ hai đầu, "Từ …" hay "Đến …" khi chỉ một đầu', () => {
    const both = new ListFilterState(
      fakeList({ from: '2027-06-01', to: '2027-08-31' }).list,
      DEFS,
      translate,
      'search',
      OPTIONS,
    );
    expect(both.chips()[0]).toMatchObject({
      key: 'period',
      label: 'l.period',
      value: 'nongNghiep.chung.khoangNgay.tuDen|01/06/2027~31/08/2027',
    });
    const onlyFrom = new ListFilterState(
      fakeList({ from: '2027-06-01' }).list,
      DEFS,
      translate,
      'search',
      OPTIONS,
    );
    expect(onlyFrom.chips()[0].value).toBe('nongNghiep.chung.khoangNgay.tu|01/06/2027');
    const onlyTo = new ListFilterState(
      fakeList({ to: '2027-08-31' }).list,
      DEFS,
      translate,
      'search',
      OPTIONS,
    );
    expect(onlyTo.chips()[0].value).toBe('nongNghiep.chung.khoangNgay.den|31/08/2027');
  });

  it('chip nhóm ô đánh dấu nêu nhãn các giá trị, cách nhau dấu phẩy', () => {
    const f = new ListFilterState(
      fakeList({ status: 'CREATED,IN_SEASON' }).list,
      DEFS,
      translate,
      'search',
      OPTIONS,
    );
    expect(f.chips()[0]).toMatchObject({ key: 'status', value: 'Khởi tạo, Trong mùa vụ' });
  });

  it('gỡ chip khoảng ngày xoá CẢ HAI đầu trong một lần ghi, giữ tiêu chí khác', () => {
    const { list, setFilters } = fakeList({
      from: '2027-06-01',
      to: '2027-08-31',
      productionGroupId: 'g1',
    });
    const f = new ListFilterState(list, DEFS, translate, 'search', OPTIONS);
    f.removeChip('period');
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters).toHaveBeenCalledWith({
      from: '',
      to: '',
      productionGroupId: 'g1',
      status: '',
    });
  });

  it('setRange đặt cả hai đầu ở bản nháp; áp dụng ghi một lần; chưa áp thì chưa tính là đang áp', () => {
    const { list, setFilters } = fakeList({});
    const f = new ListFilterState(list, DEFS, translate, 'search', OPTIONS);
    f.open();
    f.setRange('2027-01-01', '2027-01-31');
    expect(f.filters.draft()['from']).toBe('2027-01-01');
    expect(f.filters.draft()['to']).toBe('2027-01-31');
    expect(f.activeCount()).toBe(0);
    f.filters.apply();
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters.mock.calls[0][0]).toMatchObject({ from: '2027-01-01', to: '2027-01-31' });
    f.setRange(null, null);
    expect(f.filters.draft()['from']).toBe('');
  });

  it('hai ô khoảng ngày khai tên tham số riêng: mỗi ô ghi đúng hai khoá của mình, chip và gỡ chip theo khoá đó', () => {
    const defs: readonly ListFilterDef[] = [
      {
        key: 'planned',
        labelKey: 'l.planned',
        kind: 'dateRange',
        rangeKeys: ['plannedFrom', 'plannedTo'],
      },
      { key: 'done', labelKey: 'l.done', kind: 'dateRange', rangeKeys: ['doneFrom', 'doneTo'] },
    ];
    const { list, setFilters } = fakeList({ doneFrom: '2027-02-01', doneTo: '2027-02-28' });
    const f = new ListFilterState(list, defs, translate, 'search', OPTIONS);
    f.open();
    f.setRange('2027-01-01', '2027-01-31', 'planned');
    expect(f.filters.draft()['plannedFrom']).toBe('2027-01-01');
    expect(f.filters.draft()['plannedTo']).toBe('2027-01-31');
    expect(f.filters.draft()['doneFrom']).toBe('2027-02-01');
    expect(f.chips().map((c) => c.key)).toEqual(['done']);
    f.removeChip('done');
    expect(setFilters).toHaveBeenCalledWith(expect.objectContaining({ doneFrom: '', doneTo: '' }));
  });
});

describe('ListFilterState — bộ lọc bật sẵn (spec màn 77, THT-AC-04.1)', () => {
  const FILTER_DEFS = [
    { key: 'status', labelKey: 'l.status' },
    { key: 'isActive', labelKey: 'l.active' },
  ] as const;
  const options = (key: string) =>
    key === 'isActive'
      ? [
          { key: 'true', label: 'Hoạt động' },
          { key: 'false', label: 'Ngừng hoạt động' },
        ]
      : [];
  const make = (filters: Record<string, string>) => {
    const fake = fakeList(filters);
    const f = new ListFilterState(fake.list, FILTER_DEFS, translate, 'search', options, {
      isActive: 'true',
    });
    return { f, ...fake };
  };

  it('URL không mang bộ lọc thì chip Hoạt động hiện sẵn, có đếm vào nút Bộ lọc', () => {
    const { f } = make({});
    expect(f.activeCount()).toBe(1);
    expect(f.chips()).toEqual([{ key: 'isActive', label: 'l.active', value: 'Hoạt động' }]);
  });

  it('URL mang `all` thì chip gỡ; mang `false` thì lọc Ngừng hoạt động', () => {
    expect(make({ isActive: 'all' }).f.chips()).toEqual([]);
    expect(make({ isActive: 'false' }).f.chips()[0].value).toBe('Ngừng hoạt động');
  });

  it('gỡ chip mặc định ghi `all`; chọn lại đúng mặc định thì không lên URL', () => {
    const { f, setFilters } = make({});
    f.removeChip('isActive');
    expect(setFilters).toHaveBeenLastCalledWith({ status: '', isActive: 'all' });
    f.open();
    f.filters.apply();
    expect(setFilters).toHaveBeenLastCalledWith({ status: '', isActive: '' });
  });

  it('"Xoá hết" ở panel và "Xoá tìm kiếm và bộ lọc" xoá luôn chip mặc định', () => {
    const { f, setFilters, applyQuery } = make({});
    f.clearPanel();
    expect(setFilters).toHaveBeenLastCalledWith({ status: '', isActive: 'all' });
    f.clearAll();
    expect(applyQuery).toHaveBeenLastCalledWith({ searchText: '', filters: { isActive: 'all' } });
  });
});
