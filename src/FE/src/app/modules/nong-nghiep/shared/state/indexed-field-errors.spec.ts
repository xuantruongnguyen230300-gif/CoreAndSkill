import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { withIndexedFieldKeys } from './indexed-field-errors';

function failure(fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
  const body: ApiFailure = {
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
  };
  return new ApiFailureError(body, 400);
}

describe('withIndexedFieldKeys — khoá fieldErrors có chỉ số thành khoá phân cấp', () => {
  it('đổi [i] và [id] thành đoạn dấu chấm, giữ mã lỗi và status', () => {
    const e = withIndexedFieldKeys(
      failure({
        'Groups[0].Items[1].QuestionId': [{ code: 'A.B', messageParams: null }],
        'Answers[0193-abc]': [{ code: 'C.D', messageParams: null }],
        Code: [{ code: 'E.F', messageParams: null }],
      }),
    ) as ApiFailureError;
    expect(Object.keys(e.body!.error.fieldErrors!)).toEqual([
      'Groups.0.Items.1.QuestionId',
      'Answers.0193-abc',
      'Code',
    ]);
    expect(e.status).toBe(400);
    expect(e.body!.error.fieldErrors!['Code'][0].code).toBe('E.F');
  });

  it('không có chỉ số, không fieldErrors, hay không phải lỗi API thì trả lại nguyên', () => {
    const khongChiSo = failure({ Code: [{ code: 'E.F', messageParams: null }] });
    expect(withIndexedFieldKeys(khongChiSo)).toBe(khongChiSo);
    const khongCo = failure(null);
    expect(withIndexedFieldKeys(khongCo)).toBe(khongCo);
    const la = new Error('x');
    expect(withIndexedFieldKeys(la)).toBe(la);
  });
});
