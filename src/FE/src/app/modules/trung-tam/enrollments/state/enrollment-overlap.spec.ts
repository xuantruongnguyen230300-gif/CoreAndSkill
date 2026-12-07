import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { ENROLLMENT_ERROR } from '../models/enrollment.model';
import { overlapControl, withOverlapParams } from './enrollment-overlap';

const FORMAT: FormatDefaults = { locale: 'vi-VN' };

function failure(
  params: Record<string, string> | null,
  code: string = ENROLLMENT_ERROR.startDateOverlap,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: 'msg', messageParams: params, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

describe('withOverlapParams', () => {
  it('ghi danh kia đứng trước (ra không sau ngày vào đang nhập): chỉ giữ ngày ra, dạng dd/MM/yyyy', () => {
    const out = withOverlapParams(
      failure({ OtherStartDate: '2026-09-15', OtherEndDate: '2026-12-31' }),
      '2026-12-31',
      FORMAT,
    );
    expect(out.body?.error.messageParams).toStrictEqual({ OtherEndDate: '31/12/2026' });
    expect(out.status).toBe(422);
  });

  it('ghi danh kia ra sau ngày vào đang nhập: chỉ giữ ngày vào của nó', () => {
    const out = withOverlapParams(
      failure({ OtherStartDate: '2027-03-01', OtherEndDate: '2027-06-30' }),
      '2026-12-01',
      FORMAT,
    );
    expect(out.body?.error.messageParams).toStrictEqual({ OtherStartDate: '01/03/2027' });
  });

  it('ghi danh kia đang mở (OtherEndDate rỗng): nêu ngày vào của nó', () => {
    const out = withOverlapParams(
      failure({ OtherStartDate: '2027-03-01', OtherEndDate: '' }),
      '2026-09-15',
      FORMAT,
    );
    expect(out.body?.error.messageParams).toStrictEqual({ OtherStartDate: '01/03/2027' });
  });

  it('mã khác, hay không có tham số: trả lại đúng lỗi đó', () => {
    const other = failure({ A: '1' }, ENROLLMENT_ERROR.duplicateOpen);
    expect(withOverlapParams(other, '2026-09-15', FORMAT)).toBe(other);
    const bare = failure(null);
    expect(withOverlapParams(bare, '2026-09-15', FORMAT)).toBe(bare);
  });
});

describe('overlapControl', () => {
  const editing = { startDate: '2026-09-15', endDate: '2026-12-31' };

  it('Ghi danh mới: ô Ngày vào', () => {
    expect(overlapControl(null, { startDate: '2026-09-15', endDate: null })).toBe('startDate');
  });

  it('mở lại hay dời Ngày ra, Ngày vào không đổi: ô Ngày ra', () => {
    expect(overlapControl(editing, { startDate: '2026-09-15', endDate: null })).toBe('endDate');
    expect(overlapControl(editing, { startDate: '2026-09-15', endDate: '2027-03-01' })).toBe(
      'endDate',
    );
  });

  it('sửa Ngày vào (kể cả sửa cả hai ngày): ô Ngày vào', () => {
    expect(overlapControl(editing, { startDate: '2026-09-01', endDate: '2026-12-31' })).toBe(
      'startDate',
    );
    expect(overlapControl(editing, { startDate: '2026-09-01', endDate: null })).toBe('startDate');
  });

  it('không ngày nào đổi: ô Ngày vào', () => {
    expect(overlapControl(editing, { startDate: '2026-09-15', endDate: '2026-12-31' })).toBe(
      'startDate',
    );
  });
});
