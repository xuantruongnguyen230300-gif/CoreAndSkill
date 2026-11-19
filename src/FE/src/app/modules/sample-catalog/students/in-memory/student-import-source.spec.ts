import type { HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom, toArray } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { KHOA_NHAN_COT_LOI } from '../../../../core/nhap-tep/phan-trinh-bay';
import type {
  KetQuaNhap,
  NguonNhapTep,
  SuKienNhap,
} from '../../../../core/nhap-tep/nhap-tep.model';
import { StudentsService } from '../services/students.service';
import { IMPORT_ERROR, IMPORT_LIMITS, TEMPLATE_FILE_NAME } from './student-import';
import { createStudentImportSource } from './student-import-source';
import { readTable } from './student-spreadsheet';

/** Khoá cột làm tiêu đề: nguồn nhận khoá hay nhãn (AC-14.6a); bản dịch giả trả lại khoá nên nhãn cũng là khoá. */
const HEADER = 'code,name,birthDate,gender,className,phone';
const ok = (code: string): string => `${code},Trần B,10/06/2013,Nam,7A1,0901234567`;
const csv = (...lines: string[]): File =>
  new File([[HEADER, ...lines].join('\r\n')], 'hoc-sinh.csv');

describe('createStudentImportSource — nguồn nhập trong bộ nhớ (ADR-0158 quyết định 26, 43)', () => {
  let service: StudentsService;
  let source: NguonNhapTep;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService(), StudentsService],
    });
    service = TestBed.inject(StudentsService);
    // Giá trị `choice` khớp MÃ hoặc NHÃN đã dịch (BR-30): các dòng mẫu ghi "Nam" nên bản dịch giả phải có nhãn giới tính.
    // Khoá khác không có trong bản dịch → trả lại khoá, như các ca kiểm bên dưới giả định.
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('vi', {
      sampleCatalog: { students: { gender: { male: 'Nam', female: 'Nữ' } } },
    });
    translate.use('vi');
    source = createStudentImportSource({
      service,
      translate,
      today: () => '2026-11-17',
      now: () => new Date(Date.UTC(2026, 10, 17, 8, 30, 0)),
    });
  });

  const run = (file: File): Promise<SuKienNhap[]> =>
    firstValueFrom(source.execute(file).pipe(toArray()));
  const resultOf = (events: SuKienNhap[]): KetQuaNhap => {
    const last = events.at(-1);
    if (last?.type !== 'result') throw new Error('sự kiện cuối không phải kết quả');
    return last.result;
  };
  const total = async (): Promise<number> =>
    (await firstValueFrom(service.list({ page: 1, pageSize: 20 }))).totalCount;

  it('cấp giới hạn 20 MB, 50.000 dòng để chặn sớm; có hàm tải tệp mẫu và tệp dòng lỗi', () => {
    expect(source.limits).toEqual({ maxFileBytes: 20 * 1024 * 1024, maxRows: 50_000 });
    expect(source.limits).toBe(IMPORT_LIMITS);
    expect(source.downloadResultFile).toBeDefined();
  });

  it('tệp mẫu: tên hoc-sinh-mau-nhap.xlsx trong Content-Disposition, một dòng tiêu đề 12 cột (BR-33)', async () => {
    const res = await firstValueFrom(source.downloadTemplate());
    expect(res.headers.get('Content-Disposition')).toBe(
      `attachment; filename="${TEMPLATE_FILE_NAME}"`,
    );
    const table = await readTable(await (res.body as Blob).arrayBuffer());
    expect(table.headers.length).toBe(12);
    expect(table.rows).toEqual([]);
  });

  it('phát vài progress rồi ĐÚNG MỘT result; dòng đúng được thêm qua đường tạo (AC-14.24, 14.25)', async () => {
    const before = await total();
    const events = await run(csv(ok('HS0201'), ok('HS0202')));
    expect(events.slice(0, -1).every((e) => e.type === 'progress')).toBe(true);
    expect(events.filter((e) => e.type === 'result')).toHaveLength(1);
    expect(events.filter((e) => e.type === 'progress').length).toBeGreaterThanOrEqual(2);
    expect(resultOf(events)).toEqual({
      totalRows: 2,
      succeeded: 2,
      failedCount: 0,
      ignoredColumns: [],
      resultFileId: null,
    });
    expect(await total()).toBe(before + 2);
    expect(service.existingCodes().has('HS0202')).toBe(true);
  });

  it('có dòng lỗi và dòng trùng: kết quả đếm đủ, dòng đúng vẫn thêm, tệp dòng lỗi giữ theo id (AC-14.32, 14.34, 14.39)', async () => {
    const before = await total();
    const events = await run(
      csv(
        ok('HS0201'),
        'HS0202,Lê Văn 3,10/06/2013,Nam,7A1,0901234567',
        ok('HS0001'),
        ok('HS0203'),
      ),
    );
    const result = resultOf(events);
    expect(result).toEqual(expect.objectContaining({ totalRows: 4, succeeded: 2, failedCount: 2 }));
    expect(result.resultFileId).not.toBeNull();
    expect(await total()).toBe(before + 2);
  });

  it('tệp dòng lỗi: .xlsx, đúng 12 cột tệp mẫu cộng cột lỗi, mọi dòng lỗi theo thứ tự tệp gốc, không cột số dòng (exports.md §2.2)', async () => {
    const events = await run(
      csv('HS0202,Lê Văn 3,10/06/2013,Nam,7A1,12', ok('HS0001'), ok('HS0203'), 'HS0204,,,,,'),
    );
    const id = resultOf(events).resultFileId ?? '';
    const res = (await firstValueFrom(
      source.downloadResultFile?.(id) as ReturnType<
        NonNullable<NguonNhapTep['downloadResultFile']>
      >,
    )) as HttpResponse<Blob>;
    expect(res.headers.get('Content-Disposition')).toBe(
      'attachment; filename="hoc-sinh-dong-loi-20261117T083000Z.xlsx"',
    );
    const table = await readTable(await (res.body as Blob).arrayBuffer());
    expect(table.headers.length).toBe(13);
    // Bản dịch giả trả lại khoá, nên tiêu đề cột lỗi là khoá của nhãn `errorColumn`.
    expect(table.headers.at(-1)).toBe(KHOA_NHAN_COT_LOI);
    expect(table.rows.map((r) => r.cells[0])).toEqual(['HS0202', 'HS0001', 'HS0204']);
    const errors = table.rows.map((r) => r.cells.at(-1) ?? '');
    expect(errors[0]).toContain('; ');
    expect(errors[0]).toContain('sampleCatalog.students.form.field.name: ');
    expect(errors[1]).toContain('CORE.IMPORT.DUPLICATE_ROW');
  });

  it('nhập lại tệp dòng lỗi: cột lỗi bỏ qua im lặng — không vào ignoredColumns (AC-14.50)', async () => {
    const first = await run(csv('HS0202,Lê Văn 3,10/06/2013,Nam,7A1,0901234567'));
    const res = (await firstValueFrom(
      source.downloadResultFile?.(resultOf(first).resultFileId ?? '') as ReturnType<
        NonNullable<NguonNhapTep['downloadResultFile']>
      >,
    )) as HttpResponse<Blob>;
    const again = await run(new File([res.body as Blob], 'dong-loi.xlsx'));
    expect(resultOf(again).ignoredColumns).toEqual([]);
    expect(resultOf(again).failedCount).toBe(1);
  });

  it('cột bị bỏ qua nêu ở kết quả, kể cả khi không dòng lỗi (AC-14.8)', async () => {
    const file = new File([`${HEADER},Khối\r\n${ok('HS0201')},7\r\n`], 'a.csv');
    expect(resultOf(await run(file))).toEqual(
      expect.objectContaining({ succeeded: 1, ignoredColumns: ['Khối'], resultFileId: null }),
    );
  });

  it('lỗi cả tệp đi kênh lỗi bằng ApiFailureError, TRƯỚC khi ghi dòng nào (AC-14.2, 14.7)', async () => {
    const before = await total();
    const bad = new File(['code,name\r\nHS0201,A\r\n'], 'a.csv');
    const err = await run(bad).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiFailureError);
    expect((err as ApiFailureError).body?.error.code).toBe(IMPORT_ERROR.columnsMismatch);
    // `status` 0: lỗi dựng tay không qua HTTP, nên `NhapTepService` hiện nó (không có interceptor nào đã hiện).
    expect((err as ApiFailureError).status).toBe(0);
    const empty = await run(new File([], 'a.xlsx')).catch((e: unknown) => e);
    expect((empty as ApiFailureError).body?.error.code).toBe(IMPORT_ERROR.unreadable);
    expect(await total()).toBe(before);
  });

  it('tệp tải theo id không có: lỗi', async () => {
    await expect(
      firstValueFrom(
        source.downloadResultFile?.('khong-co') as ReturnType<
          NonNullable<NguonNhapTep['downloadResultFile']>
        >,
      ),
    ).rejects.toThrow();
  });
});
