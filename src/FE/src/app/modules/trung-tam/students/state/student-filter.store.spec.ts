import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import { StudentFilterStore } from './student-filter.store';

describe('StudentFilterStore', () => {
  const query = signal<GridQuery>({ page: 1, pageSize: 20, filters: {} });
  let setFilters: ReturnType<typeof vi.fn>;
  let applyQuery: ReturnType<typeof vi.fn>;
  let store: StudentFilterStore;

  beforeEach(() => {
    query.set({ page: 1, pageSize: 20, filters: {} });
    setFilters = vi.fn();
    applyQuery = vi.fn();
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StudentFilterStore,
        { provide: ListStateStore, useValue: { query, setFilters, applyQuery } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(StudentFilterStore);
  });

  it('đọc điều kiện từ URL, bỏ giá trị ngoài ba trạng thái', () => {
    query.set({ page: 1, pageSize: 20, filters: { status: 'on_hold,bậy,left' } });
    expect(store.filters.applied().status).toEqual(['on_hold', 'left']);
    expect(store.activeCount()).toBe(1);
  });

  it('Áp dụng: bản nháp ghi ra tham số `status` nối dấu phẩy, đúng một lần', () => {
    store.open();
    store.toggle('studying', true);
    store.toggle('on_hold', true);
    store.filters.apply();
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters).toHaveBeenCalledWith({ status: 'studying,on_hold' });
  });

  it('chip: một chip cho từ khoá và một cho mỗi trạng thái đang áp; không đếm từ khoá vào số trên nút Bộ lọc', () => {
    query.set({
      page: 1,
      pageSize: 20,
      searchText: 'an',
      filters: { status: 'studying,left' },
    });
    expect(store.removableChips().map((c) => c.key)).toEqual([
      'searchText',
      'status:studying',
      'status:left',
    ]);
    expect(store.activeCount()).toBe(1);
  });

  it('gỡ chip trạng thái chỉ bỏ trạng thái đó; gỡ chip từ khoá đi qua applyQuery', () => {
    query.set({ page: 1, pageSize: 20, filters: { status: 'studying,left' } });
    store.removeChip('status:studying');
    expect(setFilters).toHaveBeenCalledWith({ status: 'left' });

    store.removeChip('searchText');
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '' });
  });

  it('clearAll(): một lần ghi URL bỏ cả từ khoá lẫn bộ lọc', () => {
    store.clearAll();
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '', filters: {} });
  });
});
