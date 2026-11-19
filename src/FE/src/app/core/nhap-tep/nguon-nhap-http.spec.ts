import {
  HttpClient,
  HttpErrorResponse,
  HttpResponse,
  provideHttpClient,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError, CO_TAC_DUNG_PHU, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import { KHOANG_HOI_VIEC_NEN_MS, ViecNenBiHuyError } from '../jobs/theo-doi-viec-nen';
import { dungNguonNhapHttp } from './nguon-nhap-http';
import { type KhaiBaoTruong, type NguonNhapTep, type SuKienNhap } from './nhap-tep.model';

const GOC = '/sample/students';

/** Khai báo trường mẫu: hai khoá có nhãn dịch được, một khoá `choice` có nhãn mã, một khoá thiếu bản dịch. */
const TRUONG: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: 'hs.code', type: 'text', required: true },
  {
    key: 'gender',
    labelKey: 'hs.gender',
    type: 'choice',
    required: false,
    options: [
      { code: 'male', labelKey: 'hs.gender.male' },
      { code: 'female', labelKey: 'hs.gender.female' },
    ],
  },
  { key: 'note', labelKey: 'hs.note.chuaDich', type: 'text', required: false },
];

const BAN_DICH: Record<string, string> = {
  'hs.code': 'Mã học sinh',
  'hs.gender': 'Giới tính',
  'hs.gender.male': 'Nam',
  'hs.gender.female': 'Nữ',
  'chung.nhapTep.cotLoi': 'Lỗi',
};

/** `instant` trả lại chính khoá khi thiếu bản dịch — đúng hành vi của ngx-translate. */
const TRANSLATE_GIA = {
  instant: (khoa: string) => BAN_DICH[khoa] ?? khoa,
} as unknown as TranslateService;

const PHAN_TRINH_BAY = {
  labels: { code: 'Mã học sinh', gender: 'Giới tính' },
  options: { gender: { male: 'Nam', female: 'Nữ' } },
  dateFormat: 'dd/MM/yyyy',
  errorColumn: 'Lỗi',
};

/** Đọc phần `presentation` của một body multipart. */
function phanTrinhBayCuaForm(body: unknown): unknown {
  const v = (body as FormData).get('presentation');
  return typeof v === 'string' ? JSON.parse(v) : null;
}

const ok = <T>(data: T, traceId = 't') => ({ success: true, data, error: null, traceId });

const viecDto = (rieng: Record<string, unknown>) => ({
  id: 'job-1',
  kind: 'import',
  status: 'running',
  progress: 0,
  createdAt: null,
  finishedAt: null,
  result: null,
  resultFileId: null,
  error: null,
  ...rieng,
});

const tepGia = (): File => new File(['code,name\nHS1,An'], 'hoc-sinh.csv', { type: 'text/csv' });

describe('dungNguonNhapHttp() — hai bước của exports.md §2', () => {
  let nguon: NguonNhapTep;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    nguon = dungNguonNhapHttp(TestBed.inject(HttpClient), GOC, TRUONG, {
      translate: TRANSLATE_GIA,
    });
    httpMock = TestBed.inject(HttpTestingController);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    httpMock.verify();
  });

  it('không có bước kiểm trước, không cấp limits (FE không giữ bản sao khoá BE)', () => {
    expect('preview' in nguon).toBe(false);
    expect(nguon.limits).toBeUndefined();
  });

  describe('downloadTemplate — §2.1', () => {
    it('POST JSON { presentation } thành blob; mang MAN_TU_HIEN_LOI (form hiện lỗi), không cần CO_TAC_DUNG_PHU', () => {
      let res: HttpResponse<Blob> | undefined;
      nguon.downloadTemplate().subscribe((r) => (res = r));

      const req = httpMock.expectOne(`${GOC}/import/template`);
      expect(req.request.method).toBe('POST');
      expect(req.request.responseType).toBe('blob');
      expect(req.request.body).toEqual({ presentation: PHAN_TRINH_BAY });
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
      expect(req.request.context.get(CO_TAC_DUNG_PHU)).toBe(false);
      req.flush(new Blob(['x']), {
        headers: { 'Content-Disposition': 'attachment; filename="mau.xlsx"' },
      });

      expect(res?.headers.get('Content-Disposition')).toContain('mau.xlsx');
      expect(res?.body).toBeInstanceOf(Blob);
    });
  });

  describe('execute — §2.2 và jobs.md §1', () => {
    const ketQuaDto = { totalRows: 4, succeeded: 2, failedCount: 2, ignoredColumns: ['Khối'] };

    it('POST multipart kèm phần trình bày, rồi hỏi việc: tiến độ mỗi lần đọc, ĐÚNG MỘT `result` ghép resultFileId', () => {
      const da: SuKienNhap[] = [];
      let xong = false;
      nguon.execute(tepGia()).subscribe({ next: (s) => da.push(s), complete: () => (xong = true) });

      const post = httpMock.expectOne(`${GOC}/import`);
      expect(post.request.method).toBe('POST');
      expect(post.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
      expect(post.request.body).toBeInstanceOf(FormData);
      const file = (post.request.body as FormData).get('file');
      expect((file as File).name).toBe('hoc-sinh.csv');
      expect(phanTrinhBayCuaForm(post.request.body)).toEqual(PHAN_TRINH_BAY);
      post.flush(ok({ jobId: 'job-1' }));

      httpMock.expectOne('/core/jobs/job-1').flush(ok(viecDto({ status: 'queued' })));
      vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS);
      httpMock
        .expectOne('/core/jobs/job-1')
        .flush(ok(viecDto({ status: 'running', progress: 55 })));
      vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS);
      httpMock.expectOne('/core/jobs/job-1').flush(
        ok(
          viecDto({
            status: 'succeeded',
            progress: 100,
            result: ketQuaDto,
            resultFileId: 'f-9',
          }),
        ),
      );

      expect(da).toEqual<SuKienNhap[]>([
        { type: 'progress', status: 'queued', percent: 0 },
        { type: 'progress', status: 'running', percent: 55 },
        {
          type: 'result',
          result: {
            totalRows: 4,
            succeeded: 2,
            failedCount: 2,
            ignoredColumns: ['Khối'],
            resultFileId: 'f-9',
          },
        },
      ]);
      expect(xong).toBe(true);
      vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 2);
      httpMock.expectNone('/core/jobs/job-1');
    });

    it('không dòng lỗi: resultFileId null, ignoredColumns rỗng', () => {
      const da: SuKienNhap[] = [];
      nguon.execute(tepGia()).subscribe((s) => da.push(s));
      httpMock.expectOne(`${GOC}/import`).flush(ok({ jobId: 'job-1' }));
      httpMock.expectOne('/core/jobs/job-1').flush(
        ok(
          viecDto({
            status: 'succeeded',
            progress: 100,
            result: { totalRows: 3, succeeded: 3, failedCount: 0, ignoredColumns: [] },
          }),
        ),
      );
      expect(da).toEqual<SuKienNhap[]>([
        {
          type: 'result',
          result: {
            totalRows: 3,
            succeeded: 3,
            failedCount: 0,
            ignoredColumns: [],
            resultFileId: null,
          },
        },
      ]);
    });

    it('việc `failed` → lỗi ApiFailureError mang mã CORE.JOB.*, không phát `result`', () => {
      const da: SuKienNhap[] = [];
      let loi: unknown;
      nguon.execute(tepGia()).subscribe({ next: (s) => da.push(s), error: (e) => (loi = e) });
      httpMock.expectOne(`${GOC}/import`).flush(ok({ jobId: 'job-1' }));
      httpMock.expectOne('/core/jobs/job-1').flush(
        ok(
          viecDto({
            status: 'failed',
            error: { code: 'CORE.JOB.INTERRUPTED', message: 'm', messageParams: null },
          }),
        ),
      );

      expect(da).toEqual([]);
      expect(loi).toBeInstanceOf(ApiFailureError);
      expect((loi as ApiFailureError).body?.error.code).toBe('CORE.JOB.INTERRUPTED');
    });

    it('việc `cancelled` → ViecNenBiHuyError, không phải ApiFailureError', () => {
      let loi: unknown;
      nguon.execute(tepGia()).subscribe({ error: (e) => (loi = e) });
      httpMock.expectOne(`${GOC}/import`).flush(ok({ jobId: 'job-1' }));
      httpMock.expectOne('/core/jobs/job-1').flush(ok(viecDto({ status: 'cancelled' })));
      expect(loi).toBeInstanceOf(ViecNenBiHuyError);
      expect(loi).not.toBeInstanceOf(ApiFailureError);
    });

    it('`succeeded` mà không có `result` → phản hồi sai hợp đồng, không phát `result` rỗng', () => {
      let loi: unknown;
      nguon.execute(tepGia()).subscribe({ error: (e) => (loi = e) });
      httpMock.expectOne(`${GOC}/import`).flush(ok({ jobId: 'job-1' }));
      httpMock.expectOne('/core/jobs/job-1').flush(ok(viecDto({ status: 'succeeded' })));
      expect((loi as ApiFailureError).message).toBe('CORE.CLIENT.INVALID_RESPONSE');
    });

    it('POST lỗi → không hỏi việc nào', () => {
      let loi: unknown;
      nguon.execute(tepGia()).subscribe({ error: (e) => (loi = e) });
      httpMock.expectOne(`${GOC}/import`).flush(null, { status: 422, statusText: 'Unprocessable' });
      expect(loi).toBeInstanceOf(HttpErrorResponse);
      httpMock.expectNone('/core/jobs/job-1');
    });

    it('hủy đăng ký lúc đang chạy (rời màn) → không gửi request nào nữa', () => {
      const sub = nguon.execute(tepGia()).subscribe();
      httpMock.expectOne(`${GOC}/import`).flush(ok({ jobId: 'job-1' }));
      httpMock.expectOne('/core/jobs/job-1').flush(ok(viecDto({ status: 'running' })));

      sub.unsubscribe();
      vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 3);
      httpMock.expectNone('/core/jobs/job-1');
      httpMock.expectNone(`${GOC}/import`);
    });
  });

  describe('downloadResultFile — files.md §2', () => {
    it('GET blob theo resultFileId; không MAN_TU_HIEN_LOI, không CO_TAC_DUNG_PHU', () => {
      nguon.downloadResultFile?.('f 9').subscribe();
      const req = httpMock.expectOne('/core/files/f%209');
      expect(req.request.responseType).toBe('blob');
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
      expect(req.request.context.get(CO_TAC_DUNG_PHU)).toBe(false);
      req.flush(new Blob(['x']));
    });
  });
});
