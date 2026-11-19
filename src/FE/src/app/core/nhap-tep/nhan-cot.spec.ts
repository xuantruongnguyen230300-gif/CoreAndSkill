import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../http/api-result.model';
import { nhanHoaLoiLechCot, nhanHoaThamSoLechCot } from './nhan-cot';
import { type KhaiBaoTruong } from './nhap-tep.model';

const TRUONG: readonly KhaiBaoTruong[] = [
  { key: 'code', labelKey: 'hs.code', type: 'text', required: true },
  { key: 'name', labelKey: 'hs.name', type: 'text', required: true },
  { key: 'note', labelKey: 'hs.note.chuaDich', type: 'text', required: false },
];

/** `instant` trả lại chính khoá khi thiếu bản dịch — đúng hành vi của ngx-translate. */
const translate = {
  instant: (khoa: string) => ({ 'hs.code': 'Mã học sinh', 'hs.name': 'Họ tên' })[khoa] ?? khoa,
} as unknown as TranslateService;

describe('nhanHoaThamSoLechCot() — COLUMNS_MISMATCH nêu nhãn cột, không khoá kỹ thuật', () => {
  it('MissingColumns và DuplicateColumns: khoá thành nhãn, nối bằng ", "', () => {
    expect(
      nhanHoaThamSoLechCot(
        { MissingColumns: 'code,name', DuplicateColumns: 'Name' },
        TRUONG,
        translate,
      ),
    ).toEqual({ MissingColumns: 'Mã học sinh, Họ tên', DuplicateColumns: 'Họ tên' });
  });

  it('khoá không có trong khai báo trường, hay nhãn chưa dịch: giữ NGUYÊN khoá; không khoá thì giữ vắng', () => {
    expect(nhanHoaThamSoLechCot({ MissingColumns: 'code,khac,note' }, TRUONG, translate)).toEqual({
      MissingColumns: 'Mã học sinh, khac, note',
    });
  });

  it('tham số khác không đụng tới; null giữ null', () => {
    expect(nhanHoaThamSoLechCot({ X: 'name' }, TRUONG, translate)).toEqual({ X: 'name' });
    expect(nhanHoaThamSoLechCot(null, TRUONG, translate)).toBeNull();
  });
});

describe('nhanHoaLoiLechCot()', () => {
  const loi = (
    code: string,
    params: Record<string, string> | null,
    status = 400,
  ): ApiFailureError =>
    new ApiFailureError(
      {
        success: false,
        data: null,
        traceId: 'tr',
        error: { code, type: 'Validation', message: 'm', messageParams: params, fieldErrors: null },
      },
      status,
    );

  it('COLUMNS_MISMATCH: lỗi mới mang nhãn, giữ status, type, traceId', () => {
    const moi = nhanHoaLoiLechCot(
      loi('CORE.IMPORT.COLUMNS_MISMATCH', { MissingColumns: 'name' }),
      TRUONG,
      translate,
    );
    expect(moi).toBeInstanceOf(ApiFailureError);
    const e = moi as ApiFailureError;
    expect(e.body?.error.messageParams).toEqual({ MissingColumns: 'Họ tên' });
    expect(e.status).toBe(400);
    expect(e.body?.error.type).toBe('Validation');
    expect(e.body?.traceId).toBe('tr');
  });

  it('mã khác, hay lỗi không phải ApiFailureError: trả nguyên', () => {
    const khac = loi('CORE.FILE.TOO_LARGE', { MaxBytes: '9' });
    expect(nhanHoaLoiLechCot(khac, TRUONG, translate)).toBe(khac);
    const timeout = new Error('x');
    expect(nhanHoaLoiLechCot(timeout, TRUONG, translate)).toBe(timeout);
  });
});
