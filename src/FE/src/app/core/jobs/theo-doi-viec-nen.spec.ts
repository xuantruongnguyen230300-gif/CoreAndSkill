import { HttpClient, HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ApiFailureError, MAN_TU_HIEN_LOI } from '../http/api-result.model';
import {
  KHOANG_HOI_VIEC_NEN_MS,
  hoiViecNen,
  loiTuViecNen,
  theoDoiViecNen,
} from './theo-doi-viec-nen';
import { ViecNenDto } from './viec-nen.dto';
import { sangViecNen } from './viec-nen.mapper';
import { ViecNen } from './viec-nen.model';

interface KqDto {
  readonly n: number;
}

const dungDto = (rieng: Partial<ViecNenDto<KqDto>> & { status: string }): ViecNenDto<KqDto> => ({
  id: 'job-1',
  kind: 'import',
  progress: 0,
  createdAt: '2026-11-17T02:10:04.000Z',
  finishedAt: null,
  result: null,
  resultFileId: null,
  error: null,
  ...rieng,
});

const phanHoi = (dto: ViecNenDto<KqDto>, traceId = 't1') => ({
  success: true,
  data: dto,
  error: null,
  traceId,
});

describe('hỏi việc nền — GET /core/jobs/{id} (jobs.md §1)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    httpMock.verify();
  });

  it('hoiViecNen: mang MAN_TU_HIEN_LOI (form hiện lỗi), đọc ngày thành Date, giữ traceId của lần hỏi', () => {
    let viec: ViecNen<number> | undefined;
    hoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe((v) => (viec = v));

    const req = httpMock.expectOne('/core/jobs/job-1');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      phanHoi(
        dungDto({ status: 'succeeded', progress: 100, result: { n: 7 }, resultFileId: 'f-1' }),
        'tr-9',
      ),
    );

    expect(viec).toMatchObject({
      id: 'job-1',
      status: 'succeeded',
      progress: 100,
      result: 7,
      resultFileId: 'f-1',
      traceId: 'tr-9',
    });
    expect(viec?.createdAt).toEqual(new Date('2026-11-17T02:10:04.000Z'));
    expect(viec?.finishedAt).toBeNull();
  });

  it('id có ký tự đặc biệt được mã hoá trong đường dẫn', () => {
    hoiViecNen<KqDto, number>(http, 'a/b', (k) => k.n).subscribe();
    httpMock.expectOne('/core/jobs/a%2Fb').flush(phanHoi(dungDto({ status: 'queued' })));
  });

  it('theoDoiViecNen: hỏi ngay, nghỉ KHOẢNG giữa hai lần, phát mọi lần đọc và dừng sau trạng thái cuối', () => {
    const da: ViecNen<number>[] = [];
    let xong = false;
    theoDoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe({
      next: (v) => da.push(v),
      complete: () => (xong = true),
    });

    httpMock.expectOne('/core/jobs/job-1').flush(phanHoi(dungDto({ status: 'queued' })));
    expect(da.map((v) => v.status)).toEqual(['queued']);

    // Chưa đủ khoảng nghỉ — chưa có request mới.
    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS - 1);
    httpMock.expectNone('/core/jobs/job-1');

    vi.advanceTimersByTime(1);
    httpMock
      .expectOne('/core/jobs/job-1')
      .flush(phanHoi(dungDto({ status: 'running', progress: 40 })));
    expect(da.map((v) => v.progress)).toEqual([0, 40]);
    expect(xong).toBe(false);

    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS);
    httpMock
      .expectOne('/core/jobs/job-1')
      .flush(phanHoi(dungDto({ status: 'succeeded', progress: 100, result: { n: 3 } })));
    expect(da.map((v) => v.status)).toEqual(['queued', 'running', 'succeeded']);
    expect(da[2].result).toBe(3);
    expect(xong).toBe(true);

    // Đã hoàn tất — không hỏi nữa.
    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 3);
    httpMock.expectNone('/core/jobs/job-1');
  });

  it.each(['failed', 'cancelled'] as const)('trạng thái cuối `%s` cũng dừng hỏi', (status) => {
    let xong = false;
    const da: string[] = [];
    theoDoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe({
      next: (v) => da.push(v.status),
      complete: () => (xong = true),
    });
    httpMock.expectOne('/core/jobs/job-1').flush(phanHoi(dungDto({ status })));
    expect(da).toEqual([status]);
    expect(xong).toBe(true);
    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 2);
    httpMock.expectNone('/core/jobs/job-1');
  });

  it('hủy đăng ký giữa hai lần hỏi thì dừng hỏi — việc không bị huỷ vì không có request nào khác', () => {
    const sub = theoDoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe();
    httpMock.expectOne('/core/jobs/job-1').flush(phanHoi(dungDto({ status: 'running' })));

    sub.unsubscribe();
    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 3);
    httpMock.expectNone('/core/jobs/job-1');
  });

  it('lỗi HTTP của một lần hỏi kết thúc luồng bằng lỗi, không hỏi lại', () => {
    let loi: unknown;
    theoDoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe({ error: (e) => (loi = e) });
    httpMock.expectOne('/core/jobs/job-1').flush(null, { status: 404, statusText: 'Not Found' });
    expect(loi).toBeInstanceOf(HttpErrorResponse);
    vi.advanceTimersByTime(KHOANG_HOI_VIEC_NEN_MS * 2);
    httpMock.expectNone('/core/jobs/job-1');
  });

  it('trạng thái ngoài hợp đồng là lỗi, không đoán `running`', () => {
    let loi: unknown;
    hoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe({ error: (e) => (loi = e) });
    httpMock.expectOne('/core/jobs/job-1').flush(phanHoi(dungDto({ status: 'paused' })));
    expect(loi).toBeInstanceOf(Error);
    expect((loi as Error).message).toContain('paused');
  });

  it('envelope thất bại → ApiFailureError (qua unwrapData)', () => {
    let loi: unknown;
    hoiViecNen<KqDto, number>(http, 'job-1', (k) => k.n).subscribe({ error: (e) => (loi = e) });
    httpMock.expectOne('/core/jobs/job-1').flush({
      success: false,
      data: null,
      error: {
        code: 'CORE.JOB.NOT_FOUND',
        type: 'NotFound',
        message: 'm',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    });
    expect(loi).toBeInstanceOf(ApiFailureError);
    expect((loi as ApiFailureError).message).toBe('CORE.JOB.NOT_FOUND');
  });
});

describe('loiTuViecNen() — việc failed thành lỗi có mã', () => {
  const viec = (error: ViecNen<unknown>['error']): ViecNen<unknown> =>
    sangViecNen<unknown, unknown>(
      {
        id: 'job-1',
        kind: 'import',
        status: 'failed',
        progress: 30,
        createdAt: null,
        finishedAt: null,
        result: null,
        resultFileId: null,
        error,
      },
      'tr-5',
      (k) => k,
    );

  it('mang mã, tham số và traceId của lần hỏi; status 0 (không phải phản hồi HTTP lỗi)', () => {
    const loi = loiTuViecNen(
      viec({ code: 'CORE.JOB.NO_EXECUTOR', message: 'm', messageParams: { JobType: 'import-x' } }),
    );
    expect(loi.status).toBe(0);
    expect(loi.body?.traceId).toBe('tr-5');
    expect(loi.body?.error).toMatchObject({
      code: 'CORE.JOB.NO_EXECUTOR',
      messageParams: { JobType: 'import-x' },
      fieldErrors: null,
    });
  });

  it('failed mà không có `error` → mã phía client INVALID_RESPONSE, không tự chế mã CORE.JOB', () => {
    const loi = loiTuViecNen(viec(null));
    expect(loi.body).toBeNull();
    expect(loi.message).toBe('CORE.CLIENT.INVALID_RESPONSE');
  });
});
