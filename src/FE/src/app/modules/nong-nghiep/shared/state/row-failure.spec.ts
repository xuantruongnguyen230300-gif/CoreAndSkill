import { ApiFailureError } from '../../../../core/http/api-result.model';
import { normalizeRowFailure } from './row-failure';

function failure(
  fieldErrors: Record<string, { code: string; messageParams: Record<string, string> | null }[]>,
) {
  return new ApiFailureError(
    {
      success: false,
      error: { code: 'CORE.VALIDATION.FAILED', fieldErrors, messageParams: null },
    } as never,
    400,
  );
}

describe('normalizeRowFailure', () => {
  it('đổi khoá dòng lặp sang đường dẫn của form và ngày trong tham số sang dd/MM/yyyy', () => {
    const out = normalizeRowFailure(
      failure({
        'Periods[1].StartDate': [
          {
            code: 'NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_OUT_OF_PLAN',
            messageParams: { Name: 'Đợt 2', From: '2027-04-01', To: '2027-06-30' },
          },
        ],
        Note: [{ code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: null }],
      }),
    ) as ApiFailureError;
    const fe = out.body?.error.fieldErrors ?? {};
    expect(Object.keys(fe)).toEqual(['Periods.1.StartDate', 'Note']);
    expect(fe['Periods.1.StartDate']?.[0]?.messageParams).toEqual({
      Name: 'Đợt 2',
      From: '01/04/2027',
      To: '30/06/2027',
    });
    expect(out.status).toBe(400);
  });

  it('lỗi không phải ApiFailureError trả nguyên', () => {
    const e = new Error('x');
    expect(normalizeRowFailure(e)).toBe(e);
  });
});
