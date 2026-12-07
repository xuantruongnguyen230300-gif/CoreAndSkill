import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { normalizeSeasonFailure } from './season-failure';

function failure(fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      error: {
        code: 'CORE.VALIDATION.FAILED',
        type: 'Validation',
        message: 'x',
        messageParams: null,
        fieldErrors,
      },
      traceId: 't',
    },
    400,
  );
}

describe('normalizeSeasonFailure — lỗi ghi mùa vụ trước khi đưa vào form', () => {
  it('khoá PlotIds[i] gộp về PlotIds (một chỗ dưới khối vườn); ngày trong tham số đổi sang dd/MM/yyyy', () => {
    const err = normalizeSeasonFailure(
      failure({
        'PlotIds[0]': [
          {
            code: 'NONGNGHIEP.SEASON.PLOT_HELD',
            messageParams: { PlotName: 'A', SeasonName: 'B', EndDate: '2027-02-28' },
          },
        ],
        'PlotIds[2]': [
          {
            code: 'NONGNGHIEP.SEASON.PLOT_HELD',
            messageParams: { PlotName: 'C', SeasonName: 'D', EndDate: '2027-03-31' },
          },
        ],
        Name: [{ code: 'NONGNGHIEP.SEASON.NAME_TAKEN', messageParams: { Name: 'X' } }],
      }),
    ) as ApiFailureError;
    const fe = err.body?.error.fieldErrors ?? {};
    expect(Object.keys(fe).sort()).toEqual(['Name', 'PlotIds']);
    expect(fe['PlotIds']).toHaveLength(2);
    expect(fe['PlotIds'][0].messageParams).toEqual({
      PlotName: 'A',
      SeasonName: 'B',
      EndDate: '28/02/2027',
    });
    expect(fe['Name'][0].messageParams).toEqual({ Name: 'X' });
    expect(err.status).toBe(400);
  });

  it('khoảng ngày hợp lệ của HARVEST_OUT_OF_RANGE (From, To) đổi sang dd/MM/yyyy', () => {
    const err = normalizeSeasonFailure(
      failure({
        HarvestFrom: [
          {
            code: 'NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE',
            messageParams: { From: '2027-03-01', To: '2027-06-30' },
          },
        ],
      }),
    ) as ApiFailureError;
    expect(err.body?.error.fieldErrors?.['HarvestFrom'][0].messageParams).toEqual({
      From: '01/03/2027',
      To: '30/06/2027',
    });
  });

  it('lỗi không phải ApiFailureError hay không có fieldErrors: trả lại đúng lỗi nhận được', () => {
    const plain = new Error('x');
    expect(normalizeSeasonFailure(plain)).toBe(plain);
    const noFields = failure(null);
    expect(normalizeSeasonFailure(noFields)).toBe(noFields);
  });
});
