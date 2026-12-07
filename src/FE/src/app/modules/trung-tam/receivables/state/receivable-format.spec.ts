import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { moneyText, parseMoney, withReadableParams } from './receivable-format';

const FORMAT: FormatDefaults = { locale: 'vi-VN', currency: 'VND' };

function failure(params: Record<string, string> | null): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: 'TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR',
      type: 'BusinessRule',
      message: 'msg',
      messageParams: params,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

describe('receivable-format', () => {
  it('parseMoney(): chỉ chữ số mới là số; trống, chữ, âm, lẻ là null', () => {
    expect(parseMoney('800000')).toBe(800000);
    expect(parseMoney(' 0 ')).toBe(0);
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('abc')).toBeNull();
    expect(parseMoney('-5')).toBeNull();
    expect(parseMoney('1.5')).toBeNull();
    expect(parseMoney(null)).toBeNull();
  });

  it('moneyText(): số đồng có phân cách hàng nghìn và ký hiệu tiền', () => {
    expect(moneyText(800000, FORMAT)).toMatch(/^800\.000\s?₫$/);
  });

  it('withReadableParams(): MaxMonth thành MM/yyyy, Paid và Remaining thành tiền; khoá khác giữ nguyên', () => {
    const out = withReadableParams(
      failure({ MaxMonth: '2026-12-01', Paid: '500000', Remaining: '0', PaymentCount: '2' }),
      FORMAT,
    );
    const params = out.body?.error.messageParams;
    expect(params?.['MaxMonth']).toBe('12/2026');
    expect(params?.['Paid']).toMatch(/^500\.000\s?₫$/);
    expect(params?.['Remaining']).toMatch(/^0\s?₫$/);
    expect(params?.['PaymentCount']).toBe('2');
    expect(out.status).toBe(422);
    expect(out.body?.error.code).toBe('TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR');
  });

  it('withReadableParams(): lỗi không mang tham số trả lại chính nó; không sửa lỗi gốc', () => {
    const none = failure(null);
    expect(withReadableParams(none, FORMAT)).toBe(none);
    const original = failure({ Paid: '500000' });
    withReadableParams(original, FORMAT);
    expect(original.body?.error.messageParams?.['Paid']).toBe('500000');
  });
});
