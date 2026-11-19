import { HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Observable, firstValueFrom } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { PageQuery } from '../../../../core/http/paged.model';
import { readTable } from '../in-memory/student-spreadsheet';
import type { Student, StudentInput } from '../models/student.model';
import { FIRST_LIST_LATENCY_MS, LATENCY_MS, StudentsService } from './students.service';

const NEW_STUDENT: StudentInput = {
  code: ' hs0201 ',
  name: '  Lê   Minh  Châu ',
  birthDate: '2013-06-10',
  gender: 'female',
  className: '7A1',
  status: 'studying',
  phone: '0912345678',
  email: '',
  address: '  ',
  enrollmentDate: '2026-09-05',
  consent: false,
  note: '',
};
/** Dữ liệu ghi của một học sinh đang có — như form Sửa gửi lên. */
const inputOf = (s: Student): StudentInput => ({
  code: s.code,
  name: s.name,
  birthDate: s.birthDate,
  gender: s.gender,
  className: s.className,
  status: s.status,
  phone: s.phone,
  email: s.email,
  address: s.address,
  enrollmentDate: s.enrollmentDate,
  consent: s.consent,
  note: s.note,
});
const q = (extra: Partial<PageQuery> = {}): PageQuery => ({ page: 1, pageSize: 20, ...extra });

describe('StudentsService — dữ liệu trong bộ nhớ sau chữ ký service HTTP (ADR-0155 quyết định 12)', () => {
  let service: StudentsService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService(), StudentsService],
    });
    service = TestBed.inject(StudentsService);
  });

  afterEach(() => vi.useRealTimers());

  /** Đăng ký, chạy hết độ trễ giả, trả giá trị hay lỗi. */
  function run<T>(obs: Observable<T>, ms = LATENCY_MS): { value?: T; error?: unknown } {
    const out: { value?: T; error?: unknown } = {};
    obs.subscribe({ next: (v) => (out.value = v), error: (e: unknown) => (out.error = e) });
    vi.advanceTimersByTime(ms);
    return out;
  }

  it('list: bất đồng bộ — lần đầu trễ hơn khoảng trễ của LW14, các lần sau ngắn; trả PagedList', () => {
    let first: unknown;
    service.list(q()).subscribe((v) => (first = v));
    vi.advanceTimersByTime(FIRST_LIST_LATENCY_MS - 1);
    expect(first).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(first).toEqual(expect.objectContaining({ page: 1, pageSize: 20, totalCount: 200 }));
    expect(FIRST_LIST_LATENCY_MS).toBeGreaterThan(1000);
    expect(run(service.list(q({ filters: { status: 'onHold' } }))).value?.totalCount).toBe(16);
  });

  it('get: học sinh không có → ApiFailureError 404 mang mã NOT_FOUND', () => {
    expect(run(service.get('st-0001')).value?.code).toBe('HS0001');
    const err = run(service.get('khong-co')).error as ApiFailureError;
    expect(err).toBeInstanceOf(ApiFailureError);
    expect(err.status).toBe(404);
    expect(err.body?.error.code).toBe('SAMPLE_CATALOG.STUDENT.NOT_FOUND');
  });

  it('create: chuẩn hoá như máy chủ (BR-02, BR-03), suy khối (AC-08.2, 08.3, 08.7, 08.8)', () => {
    const created = run(service.create(NEW_STUDENT)).value;
    expect(created).toEqual(
      expect.objectContaining({
        code: 'HS0201',
        name: 'Lê Minh Châu',
        grade: 7,
        email: null,
        address: null,
        note: null,
      }),
    );
    expect(run(service.list(q()), FIRST_LIST_LATENCY_MS).value?.totalCount).toBe(201);
    expect(service.existingCodes().has('HS0201')).toBe(true);
  });

  it('create: mã trùng không phân biệt hoa thường → 409 mang fieldErrors.Code (TB-07, AC-08.5)', () => {
    const err = run(service.create({ ...NEW_STUDENT, code: 'hs0001' })).error as ApiFailureError;
    expect(err.status).toBe(409);
    expect(err.body?.error.fieldErrors).toEqual({
      Code: [{ code: 'SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED', messageParams: { code: 'HS0001' } }],
    });
  });

  it('createMany: một lượt, mỗi học sinh qua đường của create; mã trùng của riêng mục đó bị từ chối, mục khác vẫn thêm (BR-32)', () => {
    const outcomes = run(
      service.createMany([
        NEW_STUDENT,
        { ...NEW_STUDENT, code: 'HS0001' },
        { ...NEW_STUDENT, code: 'HS0202' },
        { ...NEW_STUDENT, code: ' hs0202 ' },
      ]),
    ).value;
    expect(outcomes?.map((o) => ('student' in o ? o.student.code : 'lỗi'))).toEqual([
      'HS0201',
      'lỗi',
      'HS0202',
      'lỗi',
    ]);
    const failed = outcomes?.[1];
    expect(failed && 'error' in failed && failed.error.status).toBe(409);
    expect(run(service.list(q()), FIRST_LIST_LATENCY_MS).value?.totalCount).toBe(202);
  });

  it('update: giữ mã, đổi các trường còn lại; đổi lớp thì khối đổi theo; đổi trạng thái là một trường (BR-02, AC-09.3, 09.4)', () => {
    const before = run(service.get('st-0001')).value;
    if (!before) throw new Error('thiếu HS0001');
    const after = run(
      service.update('st-0001', {
        ...inputOf(before),
        code: 'HS9999',
        name: 'Nguyễn Văn Anh',
        className: '7A1',
        status: 'onHold',
      }),
    ).value;
    expect(after).toEqual(
      expect.objectContaining({
        code: 'HS0001',
        name: 'Nguyễn Văn Anh',
        grade: 7,
        status: 'onHold',
      }),
    );
    expect(run(service.get('st-0001')).value?.name).toBe('Nguyễn Văn Anh');
  });

  it('delete, deleteMany: mở lại thì không tìm thấy; mục không còn thì bỏ qua, trả mã các mục đã xoá (BR-22, AC-10.5)', () => {
    run(service.delete('st-0001'));
    expect(run(service.get('st-0001')).error).toBeInstanceOf(ApiFailureError);
    expect(run(service.deleteMany(['st-0002', 'st-0003', 'khong-co'])).value).toEqual([
      'st-0002',
      'st-0003',
    ]);
    expect(run(service.list(q()), FIRST_LIST_LATENCY_MS).value?.totalCount).toBe(197);
    expect(service.existingCodes().has('HS0001')).toBe(false);
  });
});

describe('StudentsService.export — ba định dạng (BR-24, ADR-0158 quyết định 34)', () => {
  let service: StudentsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService(), StudentsService],
    });
    service = TestBed.inject(StudentsService);
  });

  const nameOf = (res: HttpResponse<Blob>): string | null => res.headers.get('Content-Disposition');

  it('csv: BOM, một dòng tiêu đề + dòng theo thứ tự sắp xếp; tên hoc-sinh-<yyyyMMdd>.csv', async () => {
    const res = await firstValueFrom(
      service.export(q({ sortBy: 'code', sortDescending: true }), ['st-0003', 'st-0001'], 'csv'),
    );
    expect(nameOf(res)).toMatch(/^attachment; filename="hoc-sinh-\d{8}\.csv"$/);
    const rows = (await (res.body as Blob).text()).split('\r\n');
    expect(rows[1].startsWith('HS0003,')).toBe(true);
    expect(rows[2].startsWith('HS0001,')).toBe(true);
    expect(rows.length).toBe(4);
    const byFilter = await firstValueFrom(service.export(q({ searchText: 'HS005' })));
    expect((await (byFilter.body as Blob).text()).split('\r\n').length).toBe(12);
  });

  it.each(['xlsx', 'xls'] as const)(
    '%s: cùng bảng với csv — mười hai cột, không Khối; đọc lại được; tên tệp đúng đuôi',
    async (format) => {
      const res = await firstValueFrom(
        service.export(q({ searchText: 'HS005' }), undefined, format),
      );
      expect(nameOf(res)).toMatch(
        new RegExp(`^attachment; filename="hoc-sinh-\\d{8}\\.${format}"$`),
      );
      const table = await readTable(await (res.body as Blob).arrayBuffer());
      expect(table.headers.length).toBe(12);
      expect(table.rows.length).toBe(10);
      expect(table.rows[0].cells[0]).toBe('HS0050');
    },
  );
});
