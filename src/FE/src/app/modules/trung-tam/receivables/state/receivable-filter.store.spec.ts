import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import type { ReceivableOption } from '../models/receivable-form.model';
import type { Receivable } from '../models/receivable.model';
import { ReceivableOptionsService } from '../services/receivable-options.service';
import { ReceivableClassOptionsStore } from './receivable-class-options.store';
import { ReceivableFilterStore } from './receivable-filter.store';
import { RECEIVABLE } from './receivable.testing';

const CLASS_ID = '3f2b8c1e-9d4a-4e6b-8a1c-0b7d5e2f4a10';
const STUDENT_ID = '7a9c2e44-1b3d-4f58-9c06-2d8e1a5b6c70';

describe('ReceivableFilterStore', () => {
  const query = signal<GridQuery>({ page: 1, pageSize: 20, filters: {} });
  const rows = signal<readonly Receivable[]>([]);
  const classOptions = signal<readonly ReceivableOption[]>([]);
  let setFilters: ReturnType<typeof vi.fn>;
  let applyQuery: ReturnType<typeof vi.fn>;
  let ensureLoaded: ReturnType<typeof vi.fn>;
  let store: ReceivableFilterStore;

  beforeEach(() => {
    query.set({ page: 1, pageSize: 20, filters: {} });
    rows.set([]);
    classOptions.set([{ key: CLASS_ID, label: 'Toán 9A', description: 'Toán' }]);
    setFilters = vi.fn();
    applyQuery = vi.fn();
    ensureLoaded = vi.fn();
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableFilterStore,
        { provide: ListStateStore, useValue: { query, rows, setFilters, applyQuery } },
        {
          provide: ReceivableClassOptionsStore,
          useValue: { options: classOptions, loading: signal(false), ensureLoaded },
        },
        {
          provide: ReceivableOptionsService,
          useValue: { students: vi.fn().mockReturnValue(of([])) },
        },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableFilterStore);
  });

  it('đọc bốn tiêu chí từ URL; tháng là một ngày bất kỳ của tháng thì chuẩn về ngày đầu tháng (liên kết từ Báo cáo)', () => {
    query.set({
      page: 1,
      pageSize: 20,
      filters: {
        month: '2026-09-17',
        classId: CLASS_ID,
        studentId: STUDENT_ID,
        status: 'unpaid,partial',
      },
    });
    expect(store.filters.applied()).toEqual({
      month: '2026-09-01',
      classId: CLASS_ID,
      studentId: STUDENT_ID,
      status: ['unpaid', 'partial'],
    });
    expect(store.activeCount()).toBe(4);
  });

  it('giá trị lạ trên URL bị bỏ: mã không phải uuid, tháng không đọc được, trạng thái ngoài ba mã', () => {
    query.set({
      page: 1,
      pageSize: 20,
      filters: { month: 'bậy', classId: '123', studentId: 'x', status: 'overdue,paid' },
    });
    expect(store.filters.applied()).toEqual({
      month: '',
      classId: '',
      studentId: '',
      status: ['paid'],
    });
  });

  it('init(): liên kết đã mang lớp thì nạp danh mục lớp để chip có tên; không mang thì không nạp', () => {
    store.init();
    expect(ensureLoaded).not.toHaveBeenCalled();
    query.set({ page: 1, pageSize: 20, filters: { classId: CLASS_ID } });
    store.init();
    expect(ensureLoaded).toHaveBeenCalledTimes(1);
  });

  it('Áp dụng: bản nháp ghi ra bốn tham số, đúng một lần; tiêu chí trống thành chuỗi rỗng để gỡ khỏi URL', () => {
    store.open();
    store.chooseMonth('2026-09-20');
    store.chooseClass(CLASS_ID);
    store.toggleStatus('unpaid', true);
    store.toggleStatus('partial', true);
    store.filters.apply();
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters).toHaveBeenCalledWith({
      month: '2026-09-01',
      classId: CLASS_ID,
      studentId: '',
      status: 'unpaid,partial',
    });
  });

  it('isDebtOnly(): đúng khi Trạng thái là Chưa đóng cộng Đóng một phần, mọi thứ tự; thiếu một hay thêm một thì không', () => {
    expect(store.isDebtOnly()).toBe(false);
    query.set({ page: 1, pageSize: 20, filters: { status: 'partial,unpaid' } });
    expect(store.isDebtOnly()).toBe(true);
    query.set({ page: 1, pageSize: 20, filters: { status: 'unpaid' } });
    expect(store.isDebtOnly()).toBe(false);
    query.set({ page: 1, pageSize: 20, filters: { status: 'unpaid,partial,paid' } });
    expect(store.isDebtOnly()).toBe(false);
  });

  it('chip: từ khoá, tháng, lớp, học sinh và từng trạng thái — mỗi giá trị một chip', () => {
    rows.set([{ ...RECEIVABLE, studentId: STUDENT_ID }]);
    query.set({
      page: 1,
      pageSize: 20,
      searchText: 'an',
      filters: {
        month: '2026-09-01',
        classId: CLASS_ID,
        studentId: STUDENT_ID,
        status: 'unpaid,partial',
      },
    });
    expect(store.removableChips().map((c) => c.key)).toStrictEqual([
      'searchText',
      'month',
      'classId',
      'studentId',
      'status:unpaid',
      'status:partial',
    ]);
    const month = store.removableChips().find((c) => c.key === 'month');
    expect(month?.label).toBe('[trungTam.receivables.filter.month]: 09/2026');
    const cls = store.removableChips().find((c) => c.key === 'classId');
    expect(cls?.label).toBe('[trungTam.receivables.filter.class]: Toán 9A');
    const student = store.removableChips().find((c) => c.key === 'studentId');
    expect(student?.label).toContain('Nguyễn Văn An');
  });

  it('gỡ chip: từ khoá qua applyQuery, một trạng thái áp lại tập còn lại, tháng gỡ qua FilterState', () => {
    query.set({
      page: 1,
      pageSize: 20,
      filters: { month: '2026-09-01', status: 'unpaid,partial' },
    });
    store.removeChip('searchText');
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '' });
    store.removeChip('status:unpaid');
    expect(setFilters).toHaveBeenLastCalledWith({ status: 'partial' });
    store.removeChip('month');
    expect(setFilters).toHaveBeenLastCalledWith({
      month: '',
      classId: '',
      studentId: '',
      status: 'unpaid,partial',
    });
  });

  it('clearAll(): một lần ghi URL xoá cả từ khoá lẫn bộ lọc', () => {
    store.clearAll();
    expect(applyQuery).toHaveBeenCalledTimes(1);
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '', filters: {} });
  });

  it('dải tháng của ô: có tháng kế tiếp ở đầu và giữ tháng đang lọc dù ngoài dải', () => {
    query.set({ page: 1, pageSize: 20, filters: { month: '2020-03-01' } });
    const values = store.months().map((m) => m.value);
    expect(values.at(-1)).toBe('2020-03-01');
    expect(values[0] > values[1]).toBe(true);
  });
});
