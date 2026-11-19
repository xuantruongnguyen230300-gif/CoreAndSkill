import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import {
  type BulkItemError,
  type BulkResult,
  type KetQuaHangLoat,
  TRAN_HANG_LOAT,
  cauLoiMuc,
  docKetQuaHangLoat,
  guiHangLoat,
} from './hang-loat';

const loi = (code: string, messageParams: Record<string, string> | null = null): BulkItemError => ({
  code,
  type: 'BusinessRule',
  message: `msg:${code}`,
  messageParams,
});

/**
 * docs/contracts/users.md §13 — response 200 kể cả khi mọi mục hỏng; FE đọc `failedCount` ở MỘT chỗ dưới `core/`
 * (ADR-0147 quyết định 3). Khoá: phán quyết đi theo `failedCount`, id thành công là mục `error` `null`.
 */
describe('docKetQuaHangLoat() — đọc failedCount, items[].error', () => {
  it('failedCount 0 → `het`; mọi id vào idThanhCong, không mục hỏng', () => {
    const kq = docKetQuaHangLoat(
      {
        succeeded: 2,
        failedCount: 0,
        items: [
          { id: 'a', error: null },
          { id: 'b', error: null },
        ],
      },
      'tr-1',
    );
    expect(kq).toEqual<KetQuaHangLoat>({
      loai: 'het',
      tong: 2,
      soThanhCong: 2,
      soHong: 0,
      idThanhCong: ['a', 'b'],
      hong: [],
      traceId: 'tr-1',
    });
  });

  it('0 < failedCount < số mục → `mot-phan`; mục hỏng giữ đúng thứ tự gửi kèm lỗi', () => {
    const kq = docKetQuaHangLoat(
      {
        succeeded: 1,
        failedCount: 2,
        items: [
          { id: 'a', error: loi('CORE.USER.CANNOT_LOCK_SELF') },
          { id: 'b', error: null },
          { id: 'c', error: loi('CORE.CONCURRENCY.CONFLICT') },
        ],
      },
      't',
    );
    expect(kq.loai).toBe('mot-phan');
    expect(kq.idThanhCong).toEqual(['b']);
    expect(kq.hong.map((m) => [m.id, m.error.code])).toEqual([
      ['a', 'CORE.USER.CANNOT_LOCK_SELF'],
      ['c', 'CORE.CONCURRENCY.CONFLICT'],
    ]);
    expect([kq.tong, kq.soThanhCong, kq.soHong]).toEqual([3, 1, 2]);
  });

  it('failedCount bằng số mục → `khong-muc`; không id nào thành công', () => {
    const kq = docKetQuaHangLoat(
      { succeeded: 0, failedCount: 1, items: [{ id: 'a', error: loi('CORE.USER.NOT_FOUND') }] },
      't',
    );
    expect(kq.loai).toBe('khong-muc');
    expect(kq.idThanhCong).toEqual([]);
  });

  // Đối chứng của ca đầu: cùng `items` không mục nào mang lỗi, chỉ `failedCount` khác 0 — phán quyết KHÔNG được là `het`.
  it('failedCount khác 0 mà không mục nào mang error → vẫn KHÔNG `het` (phán quyết theo failedCount)', () => {
    const kq = docKetQuaHangLoat(
      {
        succeeded: 1,
        failedCount: 1,
        items: [
          { id: 'a', error: null },
          { id: 'b', error: null },
        ],
      },
      't',
    );
    expect(kq.loai).toBe('mot-phan');
    expect(kq.soHong).toBe(1);
  });

  it('trần bằng cỡ trang tối đa — 100', () => {
    expect(TRAN_HANG_LOAT).toBe(100);
  });
});

describe('guiHangLoat() — POST { items }, đọc kết quả kèm traceId', () => {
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
  });

  afterEach(() => httpMock.verify());

  it('thân là { items } đúng thứ tự, mục không version thì không mang khoá version; traceId của envelope vào kết quả', () => {
    let kq: KetQuaHangLoat | undefined;
    guiHangLoat(http, '/core/users/bulk-delete', [{ id: 'a' }, { id: 'b' }]).subscribe(
      (k) => (kq = k),
    );
    const req = httpMock.expectOne('/core/users/bulk-delete');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ items: [{ id: 'a' }, { id: 'b' }] });
    const data: BulkResult = {
      succeeded: 1,
      failedCount: 1,
      items: [
        { id: 'a', error: null },
        { id: 'b', error: loi('CORE.USER.DELETE_FAILED') },
      ],
    };
    req.flush({ success: true, data, error: null, traceId: 'tr-9' });
    expect(kq?.loai).toBe('mot-phan');
    expect(kq?.traceId).toBe('tr-9');
  });
});

describe('cauLoiMuc() — ba bậc của dichLoi', () => {
  const translate = (bang: Record<string, string>): TranslateService =>
    ({
      instant: (khoa: string, tham?: Record<string, string>) =>
        (bang[khoa] ?? khoa).replace(/\{\{(\w+)\}\}/g, (_, k: string) => tham?.[k] ?? ''),
    }) as unknown as TranslateService;

  it('có khoá loi.<mã> → câu đã dịch kèm messageParams', () => {
    const t = translate({ 'loi.CORE.VALIDATION.MAX_ITEMS': 'Tối đa {{MaxItems}}.' });
    expect(cauLoiMuc(t, loi('CORE.VALIDATION.MAX_ITEMS', { MaxItems: '100' }))).toBe('Tối đa 100.');
  });

  it('thiếu khoá → câu BE gửi kèm', () => {
    expect(cauLoiMuc(translate({}), loi('CORE.X.LA'))).toBe('msg:CORE.X.LA');
  });
});
