import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import type { EnrollmentOption } from '../models/enrollment-form.model';
import type { Enrollment } from '../models/enrollment.model';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';
import { EnrollmentClassOptionsStore } from './enrollment-class-options.store';
import { EnrollmentFilterStore } from './enrollment-filter.store';

const CLASS_ID = '3f2b8c1e-9d4a-4e6b-8a1c-0b7d5e2f4a10';
const STUDENT_ID = '7a9c2e44-1b3d-4f58-9c06-2d8e1a5b6c70';

describe('EnrollmentFilterStore', () => {
  const query = signal<GridQuery>({ page: 1, pageSize: 20, filters: {} });
  const rows = signal<readonly Enrollment[]>([]);
  const classOptions = signal<readonly EnrollmentOption[]>([]);
  let setFilters: ReturnType<typeof vi.fn>;
  let applyQuery: ReturnType<typeof vi.fn>;
  let ensureLoaded: ReturnType<typeof vi.fn>;
  let students: ReturnType<typeof vi.fn>;
  let store: EnrollmentFilterStore;

  beforeEach(() => {
    query.set({ page: 1, pageSize: 20, filters: {} });
    rows.set([]);
    classOptions.set([{ key: CLASS_ID, label: 'Toán 9A', description: 'Toán' }]);
    setFilters = vi.fn();
    applyQuery = vi.fn();
    ensureLoaded = vi.fn();
    students = vi.fn().mockReturnValue(of([]));
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        EnrollmentFilterStore,
        { provide: ListStateStore, useValue: { query, rows, setFilters, applyQuery } },
        {
          provide: EnrollmentClassOptionsStore,
          useValue: { options: classOptions, loading: signal(false), ensureLoaded },
        },
        { provide: EnrollmentOptionsService, useValue: { allStudents: students } },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(EnrollmentFilterStore);
  });

  it('đọc lớp và học sinh từ URL — đúng tên tham số `classId`, `studentId` của liên kết từ chi tiết lớp', () => {
    query.set({
      page: 1,
      pageSize: 20,
      filters: { classId: CLASS_ID, studentId: STUDENT_ID },
    });
    expect(store.filters.applied()).toEqual({ classId: CLASS_ID, studentId: STUDENT_ID });
    expect(store.activeCount()).toBe(2);
  });

  it('mã không phải uuid trên URL bị bỏ — không gửi lên máy chủ để nhận 400', () => {
    query.set({ page: 1, pageSize: 20, filters: { classId: 'bậy', studentId: '123' } });
    expect(store.filters.applied()).toEqual({ classId: '', studentId: '' });
    expect(store.activeCount()).toBe(0);
  });

  it('init(): liên kết đã mang lớp thì nạp danh mục lớp; không mang thì không nạp', () => {
    store.init();
    expect(ensureLoaded).not.toHaveBeenCalled();

    query.set({ page: 1, pageSize: 20, filters: { classId: CLASS_ID } });
    store.init();
    expect(ensureLoaded).toHaveBeenCalledTimes(1);
  });

  it('Áp dụng: bản nháp ghi ra hai tham số, đúng một lần; tiêu chí trống gỡ khỏi URL', () => {
    store.open();
    store.chooseClass(CLASS_ID);
    store.filters.apply();
    expect(setFilters).toHaveBeenCalledTimes(1);
    expect(setFilters).toHaveBeenCalledWith({ classId: CLASS_ID, studentId: '' });
  });

  it('chip: từ khoá, lớp (có tên lớp), học sinh (tên lấy từ dòng đã tải); không đếm từ khoá vào nút Bộ lọc', () => {
    query.set({
      page: 1,
      pageSize: 20,
      searchText: 'an',
      filters: { classId: CLASS_ID, studentId: STUDENT_ID },
    });
    rows.set([
      {
        id: 'e1',
        studentId: STUDENT_ID,
        studentName: 'Nguyễn Văn An',
        classId: CLASS_ID,
        className: 'Toán 9A',
        startDate: '2026-09-15',
        endDate: null,
        note: null,
        status: 'open',
        version: 'v',
      },
    ]);
    expect(store.removableChips()).toEqual([
      { key: 'searchText', label: '[trungTam.enrollments.search.label]: an' },
      { key: 'classId', label: '[trungTam.enrollments.filter.class]: Toán 9A' },
      { key: 'studentId', label: '[trungTam.enrollments.filter.student]: Nguyễn Văn An' },
    ]);
    expect(store.activeCount()).toBe(2);
  });

  it('chưa biết tên lớp hay học sinh thì chip chỉ nêu tên tiêu chí', () => {
    classOptions.set([]);
    query.set({ page: 1, pageSize: 20, filters: { classId: CLASS_ID, studentId: STUDENT_ID } });
    expect(store.removableChips().map((c) => c.label)).toEqual([
      '[trungTam.enrollments.filter.class]',
      '[trungTam.enrollments.filter.student]',
    ]);
  });

  it('gỡ chip lớp hay học sinh ghi lại cả hai tham số; gỡ chip từ khoá đi qua applyQuery', () => {
    query.set({ page: 1, pageSize: 20, filters: { classId: CLASS_ID, studentId: STUDENT_ID } });
    store.removeChip('classId');
    expect(setFilters).toHaveBeenCalledWith({ classId: '', studentId: STUDENT_ID });

    store.removeChip('studentId');
    expect(setFilters).toHaveBeenLastCalledWith({ classId: CLASS_ID, studentId: '' });

    store.removeChip('searchText');
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '' });
  });

  it('chọn học sinh ở panel nhớ tên của nó cho chip sau khi áp', () => {
    students.mockReturnValue(
      of([{ id: STUDENT_ID, fullName: 'Lê Thị Bình', birthDate: null, schoolClass: null }]),
    );
    store.open();
    store.students.search('bình');
    store.chooseStudent(STUDENT_ID);
    query.set({ page: 1, pageSize: 20, filters: { studentId: STUDENT_ID } });
    expect(store.removableChips().map((c) => c.label)).toEqual([
      '[trungTam.enrollments.filter.student]: Lê Thị Bình',
    ]);
  });

  it('clearAll(): một lần ghi URL bỏ cả từ khoá lẫn bộ lọc', () => {
    store.clearAll();
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '', filters: {} });
  });
});
