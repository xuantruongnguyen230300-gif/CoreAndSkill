import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import type { PagedList } from '../../../../core/http/paged.model';
import type { PlotChoice, PlotChoiceQuery } from '../models/plot-choice.model';
import { PlotPickerStore } from './plot-picker.store';

const plot = (id: string, extra: Partial<PlotChoice> = {}): PlotChoice => ({
  plotId: id,
  plotCode: id,
  plotName: `Vườn ${id}`,
  areaHa: 1,
  address: {
    provinceCode: '80',
    provinceName: 'T',
    wardCode: '1',
    wardName: 'X',
    detail: null,
    inCatalog: true,
  },
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Hộ 1',
  selectable: true,
  reason: null,
  heldBySeasonName: null,
  heldByEndDate: null,
  ...extra,
});

const page = (items: PlotChoice[], total = items.length): PagedList<PlotChoice> => ({
  items,
  page: 1,
  pageSize: 200,
  totalCount: total,
});

describe('PlotPickerStore — hộp chọn nhiều vườn (spec màn 52, C7)', () => {
  let store: PlotPickerStore;
  let queries: PlotChoiceQuery[];
  const picked = vi.fn();

  const loader = (q: PlotChoiceQuery) => {
    queries.push(q);
    return of(
      q.selectable ? page([plot('a'), plot('b')]) : page([plot('c', { selectable: false })], 4),
    );
  };

  beforeEach(() => {
    picked.mockReset();
    queries = [];
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), PlotPickerStore],
    });
    store = TestBed.inject(PlotPickerStore);
  });

  it('mở hộp: tải trang vườn chọn được (200) và đọc số vườn không chọn được của nhóm; đánh dấu sẵn tập đã chọn', () => {
    store.openFor({ loader, initial: [plot('a')], picked });
    expect(store.open()).toBe(true);
    expect(store.items().map((p) => p.plotId)).toEqual(['a', 'b']);
    expect(store.blockedCount()).toBe(4);
    expect(store.selectedKeys()).toEqual(['a']);
    expect(queries[0]).toMatchObject({ selectable: true, search: '', pageSize: 200 });
    expect(queries[1]).toMatchObject({ selectable: false, pageSize: 1 });
  });

  it('[Chọn] vô hiệu khi chọn 0; chọn rồi [Chọn] đưa cả tập về màn gọi và đóng hộp', () => {
    store.openFor({ loader, initial: [], picked });
    expect(store.canSubmit()).toBe(false);
    store.setSelected(['a', 'b']);
    expect(store.canSubmit()).toBe(true);
    store.submit();
    expect(picked).toHaveBeenCalledTimes(1);
    expect((picked.mock.calls[0][0] as PlotChoice[]).map((p) => p.plotId)).toEqual(['a', 'b']);
    expect(store.open()).toBe(false);
  });

  it('lựa chọn sống qua lần tìm: vườn đã chọn mà không còn ở trang đang hiện vẫn giữ', () => {
    store.openFor({ loader, initial: [plot('z')], picked });
    store.setSelected(['z', 'a']);
    expect(store.selectedKeys()).toEqual(['z', 'a']);
    store.setSearch('b');
    expect(store.selectedKeys()).toEqual(['z', 'a']);
    expect(queries.at(-1)).toMatchObject({ search: 'b', selectable: true });
  });

  it('đổi sang "Không chọn được": tải trang vườn bị giữ, không cho đổi lựa chọn ở chế độ chỉ đọc', () => {
    store.openFor({ loader, initial: [plot('a')], picked });
    store.setMode('blocked');
    expect(store.items().map((p) => p.plotId)).toEqual(['c']);
    store.setSelected(['c']);
    expect(store.selectedKeys()).toEqual(['a']);
  });

  it('ô tìm cắt ở 100 ký tự (trần của card)', () => {
    store.openFor({ loader, initial: [], picked });
    store.setSearch('x'.repeat(150));
    expect(store.search()).toHaveLength(100);
  });

  it('nhóm không có vườn nào (cả hai chế độ): groupEmpty; có vườn không chọn được thì không', () => {
    store.openFor({ loader: () => of(page([])), initial: [], picked });
    expect(store.groupEmpty()).toBe(true);
    store.openFor({
      loader: (q) => of(q.selectable ? page([]) : page([plot('c', { selectable: false })], 1)),
      initial: [],
      picked,
    });
    expect(store.groupEmpty()).toBe(false);
  });

  it('lần tải hỏng: loadFailed, không còn dòng; đóng hộp bỏ lượt tải đang chạy', () => {
    store.openFor({ loader: () => throwError(() => new Error('x')), initial: [], picked });
    expect(store.loadFailed()).toBe(true);
    expect(store.items()).toEqual([]);

    const pending = new Subject<PagedList<PlotChoice>>();
    store.openFor({ loader: () => pending, initial: [], picked });
    expect(store.loading()).toBe(true);
    store.close();
    expect(store.loading()).toBe(false);
    expect(store.open()).toBe(false);
  });
});
